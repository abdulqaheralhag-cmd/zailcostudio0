import { toCanvas } from 'html-to-image';
import { ASPECT_RATIOS, LayerKey, MotionConfig, PosterDesign } from '../types/studio';
import { getSafeFontEmbedCSS } from './exportFonts';
import { computeBackgroundMotion, computeLayerMotion } from './motionEngine';

export interface VideoCodecSupport {
  supported: boolean;
  mimeType: string;
  extension: 'mp4' | 'webm';
  label: string;
}

export function getSupportedVideoCodec(): VideoCodecSupport {
  if (
    typeof window === 'undefined' ||
    typeof MediaRecorder === 'undefined' ||
    typeof HTMLCanvasElement === 'undefined' ||
    typeof HTMLCanvasElement.prototype.captureStream !== 'function'
  ) {
    return {
      supported: false,
      mimeType: '',
      extension: 'webm',
      label: 'غير مدعوم في هذا المتصفح',
    };
  }

  const candidates: { mime: string; ext: 'mp4' | 'webm'; label: string }[] = [
    { mime: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4', label: 'MP4 (H.264)' },
    { mime: 'video/mp4', ext: 'mp4', label: 'MP4' },
    { mime: 'video/webm;codecs=vp9', ext: 'webm', label: 'WebM (VP9)' },
    { mime: 'video/webm;codecs=vp8', ext: 'webm', label: 'WebM (VP8)' },
    { mime: 'video/webm', ext: 'webm', label: 'WebM' },
  ];

  for (const c of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(c.mime)) {
        return {
          supported: true,
          mimeType: c.mime,
          extension: c.ext,
          label: c.label,
        };
      }
    } catch {
      // Continue probing
    }
  }

  return {
    supported: false,
    mimeType: '',
    extension: 'webm',
    label: 'غير مدعوم في هذا المتصفح',
  };
}

interface CapturedLayer {
  key: 'bg' | LayerKey;
  canvas: HTMLCanvasElement;
  anchorX: number;
  anchorY: number;
}

export async function exportAnimatedPosterVideo(params: {
  artboardNode: HTMLDivElement;
  design: PosterDesign;
  motion: MotionConfig;
  onProgress?: (percent: number) => void;
}): Promise<{ blob: Blob; extension: 'mp4' | 'webm'; mimeType: string }> {
  const { artboardNode, design, motion, onProgress } = params;
  const codec = getSupportedVideoCodec();
  if (!codec.supported) {
    throw new Error(
      'المتصفح الحالي لا يدعم تسجيل الفيديو عبر MediaRecorder. يمكنك استخدام التصدير عالي الدقة PNG أو JPG.'
    );
  }

  const ratio = ASPECT_RATIOS[design.aspectRatio];
  const width = ratio.width;
  const height = ratio.height;

  await document.fonts.ready;
  const fontEmbedCSS = await getSafeFontEmbedCSS();

  const layerElements = Array.from(
    artboardNode.querySelectorAll<HTMLElement>('[data-motion-layer]')
  );

  // Save original visibility and temporarily hide grid/selection/non-target layers
  const origVisibility = layerElements.map((el) => el.style.visibility);
  const origArtboardBg = artboardNode.style.backgroundColor;

  const capturedLayers: CapturedLayer[] = [];

  try {
    for (let i = 0; i < layerElements.length; i++) {
      const target = layerElements[i];
      const key = (target.dataset.motionLayer || 'bg') as 'bg' | LayerKey;

      // Show ONLY the current layer
      for (let j = 0; j < layerElements.length; j++) {
        layerElements[j].style.visibility = i === j ? 'visible' : 'hidden';
      }

      // Only background layer gets base artboard color
      artboardNode.style.backgroundColor =
        key === 'bg' ? design.background.baseColor : 'transparent';

      // Compute anchor center in 1080px coordinate space for smooth scaling
      const left = parseFloat(target.style.left || '0') || 0;
      const top = parseFloat(target.style.top || '0') || 0;
      const elW = target.offsetWidth || width;
      const elH = target.offsetHeight || height;
      const anchorX = key === 'bg' ? width / 2 : left + elW / 2;
      const anchorY = key === 'bg' ? height / 2 : top + elH / 2;

      const captureOptions = {
        width,
        height,
        pixelRatio: 1,
        cacheBust: true,
        skipAutoScale: true,
        fontEmbedCSS,
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
        },
      };

      let layerCanvas: HTMLCanvasElement;
      try {
        layerCanvas = await toCanvas(artboardNode, captureOptions);
      } catch {
        layerCanvas = await toCanvas(artboardNode, {
          ...captureOptions,
          skipFonts: true,
          fontEmbedCSS: '',
        });
      }

      capturedLayers.push({ key, canvas: layerCanvas, anchorX, anchorY });
      onProgress?.(Math.round(((i + 1) / layerElements.length) * 20));
    }
  } finally {
    for (let i = 0; i < layerElements.length; i++) {
      layerElements[i].style.visibility = origVisibility[i];
    }
    artboardNode.style.backgroundColor = origArtboardBg;
  }

  // Record smooth 30fps composited animation frames
  const outCanvas = document.createElement('canvas');
  outCanvas.width = width;
  outCanvas.height = height;
  const ctx = outCanvas.getContext('2d');
  if (!ctx) throw new Error('تعذر تهيئة مسرح الرسم لتسجيل الفيديو');

  const fps = 30;
  const durationMs = motion.durationSec * 1000;
  const stream = outCanvas.captureStream(fps);
  const chunks: BlobPart[] = [];

  const recorder = new MediaRecorder(stream, {
    mimeType: codec.mimeType,
    videoBitsPerSecond: 6_500_000,
  });

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) {
      chunks.push(ev.data);
    }
  };

  const recordingFinished = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: codec.mimeType }));
    };
    recorder.onerror = () => {
      reject(new Error('حدث خطأ أثناء ترميز الفيديو'));
    };
  });

  const drawFrame = (t: number) => {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = design.background.baseColor || '#1B7F3A';
    ctx.fillRect(0, 0, width, height);

    for (const layer of capturedLayers) {
      if (layer.key === 'bg') {
        const bgT = computeBackgroundMotion(motion.preset, t);
        ctx.save();
        ctx.globalAlpha = bgT.opacity;
        ctx.translate(width / 2 + bgT.translateX, height / 2 + bgT.translateY);
        ctx.scale(bgT.scale, bgT.scale);
        ctx.drawImage(layer.canvas, -width / 2, -height / 2);
        ctx.restore();

        // Optional soft ambient golden glow over background (never alters logo)
        if (motion.ambientGlow && motion.preset !== 'none') {
          const glowX = width * (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2)));
          const glowY = height * (0.2 + 0.15 * Math.cos(t * Math.PI * 2));
          const rad = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, width * 0.55);
          rad.addColorStop(0, 'rgba(245, 184, 0, 0.16)');
          rad.addColorStop(0.5, 'rgba(245, 184, 0, 0.05)');
          rad.addColorStop(1, 'rgba(245, 184, 0, 0)');
          ctx.fillStyle = rad;
          ctx.fillRect(0, 0, width, height);
        }
        continue;
      }

      // Official company logo stays 100% locked and unaltered across every frame
      if (layer.key === 'logoBlock') {
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.drawImage(layer.canvas, 0, 0);
        ctx.restore();
        continue;
      }

      const tr = computeLayerMotion(layer.key, motion.preset, t);
      if (tr.opacity <= 0.005) continue;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, tr.opacity));
      ctx.translate(layer.anchorX + tr.translateX, layer.anchorY + tr.translateY);
      ctx.scale(tr.scale, tr.scale);
      ctx.drawImage(layer.canvas, -layer.anchorX, -layer.anchorY);
      ctx.restore();
    }
  };

  // Draw initial frame before starting recorder
  drawFrame(0);
  recorder.start(200);

  await new Promise<void>((resolve) => {
    const startTime = performance.now();
    const step = () => {
      const elapsed = performance.now() - startTime;
      const t = Math.min(1, elapsed / durationMs);
      drawFrame(t);
      onProgress?.(20 + Math.round(t * 78));

      if (elapsed < durationMs) {
        requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          recorder.stop();
          resolve();
        }, 120);
      }
    };
    requestAnimationFrame(step);
  });

  const blob = await recordingFinished;
  onProgress?.(100);
  return { blob, extension: codec.extension, mimeType: codec.mimeType };
}
