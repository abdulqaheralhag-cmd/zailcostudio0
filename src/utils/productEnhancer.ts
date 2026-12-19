import { ProductLayerConfig } from '../types/studio';

export const AUTO_POLISH_PRESET: Partial<ProductLayerConfig> = {
  brightness: 106,
  contrast: 112,
  saturate: 118,
  sharpness: 30,
  shadow: true,
  softBackdrop: true,
  groundedShadow: true,
  autoPolished: true,
};

export function resetProductEnhancements(
  current: ProductLayerConfig
): ProductLayerConfig {
  return {
    ...current,
    customUrl: current.originalUrl ?? current.customUrl,
    brightness: 100,
    contrast: 100,
    saturate: 100,
    hueRotate: 0,
    sharpness: 0,
    softBackdrop: false,
    groundedShadow: false,
    autoPolished: false,
    bgRemoved: false,
  };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('تعذر تحميل صورة المنتج للمعالجة'));
    img.src = src;
  });
}

/**
 * إزالة الخلفية المزدحمة أو الموحدة حول المنتج محلياً عبر تتبع الحواف من زوايا الصورة مع تنعيم الحواف
 */
export async function removeProductBackground(
  imageDataUrl: string,
  tolerance = 36
): Promise<string> {
  const img = await loadImageElement(imageDataUrl);
  const maxDim = 960;
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D غير متوفر');

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Sample perimeter/corner pixels to determine background color references
  const sampleCoords: [number, number][] = [
    [0, 0],
    [w - 1, 0],
    [0, h - 1],
    [w - 1, h - 1],
    [Math.floor(w / 2), 0],
    [Math.floor(w / 2), h - 1],
    [0, Math.floor(h / 2)],
    [w - 1, Math.floor(h / 2)],
    [Math.min(4, w - 1), Math.min(4, h - 1)],
    [Math.max(0, w - 5), Math.min(4, h - 1)],
  ];

  const bgPalette: [number, number, number][] = [];
  for (const [sx, sy] of sampleCoords) {
    const idx = (sy * w + sx) * 4;
    if (data[idx + 3] < 20) continue; // Already transparent
    bgPalette.push([data[idx], data[idx + 1], data[idx + 2]]);
  }

  // If image already has transparent perimeter, preserve it cleanly
  if (bgPalette.length === 0) {
    return imageDataUrl;
  }

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const hardDist = Math.max(12, tolerance);
  const softDist = hardDist + 22;

  const minColorDistance = (r: number, g: number, b: number): number => {
    let best = 999;
    for (let i = 0; i < bgPalette.length; i++) {
      const dr = r - bgPalette[i][0];
      const dg = g - bgPalette[i][1];
      const db = b - bgPalette[i][2];
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      if (dist < best) best = dist;
    }
    return best;
  };

  // Seed flood fill from all 4 borders
  const trySeed = (x: number, y: number) => {
    const pos = y * w + x;
    if (visited[pos]) return;
    const idx = pos * 4;
    if (data[idx + 3] < 25) {
      visited[pos] = 1;
      queue[tail++] = pos;
      return;
    }
    const dist = minColorDistance(data[idx], data[idx + 1], data[idx + 2]);
    if (dist <= softDist) {
      visited[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < w; x++) {
    trySeed(x, 0);
    trySeed(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    trySeed(0, y);
    trySeed(w - 1, y);
  }

  // Edge-connected BFS flood fill so interior white/cream parts of the product stay intact!
  while (head < tail) {
    const pos = queue[head++];
    const x = pos % w;
    const y = (pos - x) / w;
    const idx = pos * 4;
    const dist = minColorDistance(data[idx], data[idx + 1], data[idx + 2]);

    if (dist <= hardDist) {
      data[idx + 3] = 0;
    } else if (dist < softDist) {
      const ratio = (dist - hardDist) / (softDist - hardDist);
      const smoothAlpha = Math.round(data[idx + 3] * (ratio * ratio * (3 - 2 * ratio)));
      data[idx + 3] = Math.min(data[idx + 3], smoothAlpha);
    }

    const neighbors = [
      x > 0 ? pos - 1 : -1,
      x < w - 1 ? pos + 1 : -1,
      y > 0 ? pos - w : -1,
      y < h - 1 ? pos + w : -1,
    ];

    for (let n = 0; n < 4; n++) {
      const nPos = neighbors[n];
      if (nPos < 0 || visited[nPos]) continue;
      const nIdx = nPos * 4;
      if (data[nIdx + 3] < 25) {
        visited[nPos] = 1;
        queue[tail++] = nPos;
        continue;
      }
      const nDist = minColorDistance(data[nIdx], data[nIdx + 1], data[nIdx + 2]);
      if (nDist <= softDist) {
        visited[nPos] = 1;
        queue[tail++] = nPos;
      }
    }
  }

  // Light feathering pass on alpha edge pixels to eliminate jagged halos
  const alphaCopy = new Uint8ClampedArray(w * h);
  for (let i = 0; i < w * h; i++) alphaCopy[i] = data[i * 4 + 3];

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const pos = y * w + x;
      const a = alphaCopy[pos];
      if (a > 0 && a < 250) {
        const avg =
          (alphaCopy[pos - 1] +
            alphaCopy[pos + 1] +
            alphaCopy[pos - w] +
            alphaCopy[pos + w] +
            a * 2) /
          6;
        data[pos * 4 + 3] = Math.round(avg);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}
