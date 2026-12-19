import {
  AnyLayerId,
  ASPECT_RATIOS,
  BlendMode,
  CustomCanvasLayer,
  DEFAULT_BUILTIN_LAYER_ORDER,
  LayerKey,
  LayerTransformMeta,
  PosterDesign,
  ShapeVariant,
} from '../types/studio';

export const BUILTIN_LAYER_LABELS: Record<LayerKey, string> = {
  headline: 'العنوان الرئيسي',
  subheadline: 'العنوان الفرعي',
  body: 'النص / الدعاء',
  featureStrip: 'شريط المزايا',
  weightBadge: 'وسم الوزن / العرض',
  productImage: 'صورة المنتج',
  groomPhoto: 'صورة العريس',
  logoBlock: 'الشعار واسم الشركة',
  tollFreeBadge: 'شارة الرقم المجاني',
  socialBlock: 'معلومات التواصل',
};

export const BLEND_MODE_OPTIONS: { id: BlendMode; label: string }[] = [
  { id: 'normal', label: 'عادي (Normal)' },
  { id: 'multiply', label: 'مضاعفة (Multiply)' },
  { id: 'screen', label: 'تفتيح (Screen)' },
  { id: 'overlay', label: 'تراكب (Overlay)' },
  { id: 'soft-light', label: 'ضوء ناعم (Soft Light)' },
  { id: 'darken', label: 'تعتيم (Darken)' },
  { id: 'lighten', label: 'إضاءة (Lighten)' },
];

export const SHAPE_PRESETS: {
  variant: ShapeVariant;
  label: string;
  fillColor: string;
  borderColor: string;
}[] = [
  { variant: 'rounded', label: 'بطاقة ناعمة', fillColor: '#1B7F3A', borderColor: '#F5B800' },
  { variant: 'rect', label: 'مستطيل هندسي', fillColor: '#1E2421', borderColor: '#FFFFFF' },
  { variant: 'circle', label: 'دائرة / ختم', fillColor: '#F5B800', borderColor: '#FFFFFF' },
  { variant: 'pill', label: 'شريط عرض', fillColor: '#D62323', borderColor: '#FFFFFF' },
  { variant: 'badge-star', label: 'شارة نجمية', fillColor: '#F5B800', borderColor: '#1B7F3A' },
  { variant: 'frame', label: 'إطار مفرغ', fillColor: 'transparent', borderColor: '#F5B800' },
  { variant: 'line', label: 'فاصل خطي', fillColor: '#F5B800', borderColor: '#F5B800' },
];

export function isCustomLayerId(id: string | null | undefined): id is `custom_${string}` {
  return typeof id === 'string' && id.startsWith('custom_');
}

/**
 * Returns the bottom-to-top stacking order of all active layers in the design.
 * Index 0 is lowest above background; last index is topmost in front.
 */
export function getOrderedLayerIds(design: PosterDesign): string[] {
  const customIds = (design.customLayers || []).map((c) => c.id);
  const availableBuiltin = DEFAULT_BUILTIN_LAYER_ORDER.filter(
    (k) => k !== 'groomPhoto' || design.mode === 'weddings'
  );
  const allValid = new Set<string>([...availableBuiltin, ...customIds]);

  if (design.layerOrder && design.layerOrder.length > 0) {
    const ordered: string[] = [];
    const seen = new Set<string>();
    for (const id of design.layerOrder) {
      if (allValid.has(id) && !seen.has(id)) {
        ordered.push(id);
        seen.add(id);
      }
    }
    for (const id of allValid) {
      if (!seen.has(id)) {
        ordered.push(id);
      }
    }
    return ordered;
  }

  return [...availableBuiltin, ...customIds];
}

export function getLayerZIndex(design: PosterDesign, layerId: string): number {
  const order = getOrderedLayerIds(design);
  const idx = order.indexOf(layerId);
  return idx === -1 ? 10 : 10 + idx * 2;
}

export function getLayerTransformMeta(
  design: PosterDesign,
  layerId: AnyLayerId
): Required<LayerTransformMeta> {
  if (isCustomLayerId(layerId)) {
    const custom = design.customLayers?.find((c) => c.id === layerId);
    return {
      rotation: custom?.rotation ?? 0,
      opacity: custom?.opacity ?? 100,
      blendMode: custom?.blendMode ?? 'normal',
      locked: custom?.locked ?? false,
    };
  }
  const meta = design.layerMeta?.[layerId];
  return {
    rotation: meta?.rotation ?? 0,
    opacity: meta?.opacity ?? 100,
    blendMode: meta?.blendMode ?? 'normal',
    locked: meta?.locked ?? false,
  };
}

export function updateLayerTransformMeta(
  design: PosterDesign,
  layerId: AnyLayerId,
  patch: Partial<LayerTransformMeta>
): PosterDesign {
  if (layerId === 'background') return design;
  if (isCustomLayerId(layerId)) {
    return {
      ...design,
      customLayers: (design.customLayers || []).map((cl) =>
        cl.id === layerId ? { ...cl, ...patch } : cl
      ),
    };
  }
  const prevMeta = design.layerMeta?.[layerId] || {};
  return {
    ...design,
    layerMeta: {
      ...(design.layerMeta || {}),
      [layerId]: {
        ...prevMeta,
        ...patch,
      },
    },
  };
}

export function moveLayerInStack(
  design: PosterDesign,
  layerId: string,
  direction: 'up' | 'down' | 'top' | 'bottom'
): PosterDesign {
  const order = [...getOrderedLayerIds(design)];
  const idx = order.indexOf(layerId);
  if (idx === -1) return design;

  order.splice(idx, 1);
  if (direction === 'up') {
    order.splice(Math.min(order.length, idx + 1), 0, layerId);
  } else if (direction === 'down') {
    order.splice(Math.max(0, idx - 1), 0, layerId);
  } else if (direction === 'top') {
    order.push(layerId);
  } else {
    order.unshift(layerId);
  }

  return {
    ...design,
    layerOrder: order,
  };
}

export function reorderLayerStack(
  design: PosterDesign,
  draggedId: string,
  targetId: string
): PosterDesign {
  if (draggedId === targetId) return design;
  const order = [...getOrderedLayerIds(design)];
  const fromIdx = order.indexOf(draggedId);
  const toIdx = order.indexOf(targetId);
  if (fromIdx === -1 || toIdx === -1) return design;

  order.splice(fromIdx, 1);
  order.splice(toIdx, 0, draggedId);
  return {
    ...design,
    layerOrder: order,
  };
}

export function createCustomTextLayer(design: PosterDesign, text = 'نص حر جديد'): CustomCanvasLayer {
  const ratio = ASPECT_RATIOS[design.aspectRatio];
  const id = `custom_${Date.now()}_${Math.floor(Math.random() * 1000)}` as `custom_${string}`;
  return {
    id,
    kind: 'text',
    name: `نص: ${text.slice(0, 14)}`,
    visible: true,
    locked: false,
    x: Math.round((ratio.width - 540) / 2),
    y: Math.round(ratio.height * 0.42),
    width: 540,
    height: 120,
    rotation: 0,
    opacity: 100,
    blendMode: 'normal',
    text,
    fontSize: 48,
    fontFamily: 'Cairo',
    fontWeight: 800,
    color: '#FFFFFF',
    align: 'center',
    lineHeight: 1.35,
    letterSpacing: 0,
    shadowEnabled: true,
    shadowBlur: 12,
    shadowColor: 'rgba(0,0,0,0.65)',
    strokeWidth: 0,
    strokeColor: '#1E2421',
    backdropEnabled: false,
    backdropColor: '#1B7F3A',
    backdropOpacity: 80,
  };
}

export function createCustomShapeLayer(
  design: PosterDesign,
  variant: ShapeVariant = 'rounded'
): CustomCanvasLayer {
  const ratio = ASPECT_RATIOS[design.aspectRatio];
  const preset = SHAPE_PRESETS.find((s) => s.variant === variant) || SHAPE_PRESETS[0];
  const id = `custom_${Date.now()}_${Math.floor(Math.random() * 1000)}` as `custom_${string}`;
  const isLine = variant === 'line';
  const isCircle = variant === 'circle' || variant === 'badge-star';
  const width = isLine ? 480 : isCircle ? 200 : variant === 'pill' ? 360 : 320;
  const height = isLine ? 12 : isCircle ? 200 : variant === 'pill' ? 84 : 220;

  return {
    id,
    kind: 'shape',
    name: `شكل: ${preset.label}`,
    visible: true,
    locked: false,
    x: Math.round((ratio.width - width) / 2),
    y: Math.round((ratio.height - height) / 2),
    width,
    height,
    rotation: 0,
    opacity: 100,
    blendMode: 'normal',
    shapeVariant: variant,
    fillColor: preset.fillColor,
    borderColor: preset.borderColor,
    borderWidth: variant === 'frame' ? 6 : 0,
    borderRadius: variant === 'rounded' ? 28 : variant === 'pill' ? 999 : 0,
    shadow: variant !== 'line',
  };
}

export function createCustomImageLayer(
  design: PosterDesign,
  imageUrl: string,
  name = 'صورة مضافة'
): CustomCanvasLayer {
  const ratio = ASPECT_RATIOS[design.aspectRatio];
  const id = `custom_${Date.now()}_${Math.floor(Math.random() * 1000)}` as `custom_${string}`;
  return {
    id,
    kind: 'image',
    name: name.slice(0, 26),
    visible: true,
    locked: false,
    x: Math.round((ratio.width - 300) / 2),
    y: Math.round((ratio.height - 300) / 2),
    width: 300,
    height: 300,
    rotation: 0,
    opacity: 100,
    blendMode: 'normal',
    imageUrl,
    objectFit: 'contain',
    borderRadius: 16,
    borderWidth: 0,
    borderColor: '#FFFFFF',
    flipX: false,
    flipY: false,
    brightness: 100,
    contrast: 100,
    saturate: 100,
    blur: 0,
    shadow: true,
  };
}

export function duplicateLayerInDesign(
  design: PosterDesign,
  layerId: AnyLayerId
): { nextDesign: PosterDesign; newLayerId: `custom_${string}` | null } {
  if (layerId === 'background' || layerId === 'logoBlock') {
    // Official locked logo cannot be duplicated as mutable artwork
    return { nextDesign: design, newLayerId: null };
  }

  const order = getOrderedLayerIds(design);

  if (isCustomLayerId(layerId)) {
    const src = design.customLayers?.find((c) => c.id === layerId);
    if (!src) return { nextDesign: design, newLayerId: null };
    const newId = `custom_${Date.now()}_${Math.floor(Math.random() * 1000)}` as `custom_${string}`;
    const copy: CustomCanvasLayer = {
      ...src,
      id: newId,
      name: `${src.name} (نسخة)`,
      x: src.x + 28,
      y: src.y + 28,
      locked: false,
    };
    return {
      newLayerId: newId,
      nextDesign: {
        ...design,
        customLayers: [...(design.customLayers || []), copy],
        layerOrder: [...order, newId],
      },
    };
  }

  if (layerId === 'headline' || layerId === 'subheadline' || layerId === 'body') {
    const src = design[layerId];
    const newId = `custom_${Date.now()}_${Math.floor(Math.random() * 1000)}` as `custom_${string}`;
    const copy: CustomCanvasLayer = {
      id: newId,
      kind: 'text',
      name: `${src.label} (نسخة)`,
      visible: true,
      locked: false,
      x: src.x + 28,
      y: src.y + 28,
      width: src.width,
      height: 140,
      rotation: getLayerTransformMeta(design, layerId).rotation,
      opacity: getLayerTransformMeta(design, layerId).opacity,
      blendMode: getLayerTransformMeta(design, layerId).blendMode,
      text: src.text,
      fontSize: src.fontSize,
      fontFamily: src.fontFamily,
      fontWeight: src.fontWeight,
      color: src.color,
      align: src.align,
      lineHeight: src.lineHeight,
      letterSpacing: src.letterSpacing ?? 0,
      shadowEnabled: src.shadowEnabled,
      shadowBlur: src.shadowBlur,
      shadowColor: src.shadowColor,
      strokeWidth: src.strokeWidth,
      strokeColor: src.strokeColor,
      backdropEnabled: src.backdropEnabled,
      backdropColor: src.backdropColor,
      backdropOpacity: src.backdropOpacity,
    };
    return {
      newLayerId: newId,
      nextDesign: {
        ...design,
        customLayers: [...(design.customLayers || []), copy],
        layerOrder: [...order, newId],
      },
    };
  }

  return { nextDesign: design, newLayerId: null };
}

export function deleteCustomLayerFromDesign(
  design: PosterDesign,
  layerId: `custom_${string}`
): PosterDesign {
  const order = getOrderedLayerIds(design).filter((id) => id !== layerId);
  return {
    ...design,
    customLayers: (design.customLayers || []).filter((cl) => cl.id !== layerId),
    layerOrder: order,
  };
}

export interface LayerBoundingBox {
  id: AnyLayerId;
  x: number;
  y: number;
  width: number;
  height: number;
  locked: boolean;
}

export function estimateTextBoxHeight(
  text: string,
  width: number,
  fontSize: number,
  lineHeight = 1.4,
  backdropEnabled = false
): number {
  const safeW = Math.max(120, width - (backdropEnabled ? 42 : 10));
  const avgCharW = Math.max(8, fontSize * 0.62);
  const charsPerLine = Math.max(5, Math.floor(safeW / avgCharW));
  const paragraphs = (text || ' ').split('\n');
  let totalLines = 0;
  for (const p of paragraphs) {
    const len = p.trim().length;
    totalLines += Math.max(1, Math.ceil(len / charsPerLine));
  }
  const pad = backdropEnabled ? 30 : 14;
  return Math.round(totalLines * fontSize * lineHeight + pad);
}

export function isLayerVisibleInDesign(design: PosterDesign, layerId: string): boolean {
  if (layerId === 'background') return true;
  if (isCustomLayerId(layerId)) {
    return design.customLayers?.find((c) => c.id === layerId)?.visible ?? false;
  }
  switch (layerId as LayerKey) {
    case 'headline':
      return design.headline.visible;
    case 'subheadline':
      return design.subheadline.visible;
    case 'body':
      return design.body.visible;
    case 'featureStrip':
      return design.featureStrip.visible;
    case 'weightBadge':
      return design.weightBadge.visible;
    case 'productImage':
      return design.product.visible && design.product.presetId !== 'none';
    case 'groomPhoto':
      return design.mode === 'weddings' && Boolean(design.groomPhoto?.visible);
    case 'logoBlock':
      return design.brand.logoVisible;
    case 'tollFreeBadge':
      return design.brand.tollFreeVisible;
    case 'socialBlock':
      return design.brand.socialVisible;
    default:
      return false;
  }
}

export function getLayerBoundingBox(
  design: PosterDesign,
  layerId: AnyLayerId,
  isLogoLocked = false
): LayerBoundingBox | null {
  if (layerId === 'background' || !isLayerVisibleInDesign(design, layerId)) return null;
  const meta = getLayerTransformMeta(design, layerId);

  if (isCustomLayerId(layerId)) {
    const cl = design.customLayers?.find((c) => c.id === layerId);
    if (!cl) return null;
    const h =
      cl.kind === 'text'
        ? Math.max(
            cl.height,
            estimateTextBoxHeight(
              cl.text || '',
              cl.width,
              cl.fontSize || 42,
              cl.lineHeight || 1.35,
              Boolean(cl.backdropEnabled)
            )
          )
        : cl.height;
    return {
      id: cl.id,
      x: cl.x,
      y: cl.y,
      width: cl.width,
      height: h,
      locked: Boolean(cl.locked),
    };
  }

  switch (layerId as LayerKey) {
    case 'headline':
    case 'subheadline':
    case 'body': {
      const l = design[layerId as 'headline' | 'subheadline' | 'body'];
      return {
        id: layerId,
        x: l.x,
        y: l.y,
        width: l.width,
        height: estimateTextBoxHeight(l.text, l.width, l.fontSize, l.lineHeight, l.backdropEnabled),
        locked: meta.locked,
      };
    }
    case 'featureStrip':
      return {
        id: 'featureStrip',
        x: design.featureStrip.x,
        y: design.featureStrip.y,
        width: design.featureStrip.width,
        height: Math.max(60, Math.round(design.featureStrip.fontSize * 1.7 + 24)),
        locked: meta.locked,
      };
    case 'weightBadge':
      return {
        id: 'weightBadge',
        x: design.weightBadge.x,
        y: design.weightBadge.y,
        width: Math.round(126 * design.weightBadge.scale),
        height: Math.round(126 * design.weightBadge.scale),
        locked: meta.locked,
      };
    case 'productImage':
      return {
        id: 'productImage',
        x: design.product.x,
        y: design.product.y,
        width: Math.round(400 * design.product.scale),
        height: Math.round(420 * design.product.scale),
        locked: meta.locked,
      };
    case 'groomPhoto':
      return {
        id: 'groomPhoto',
        x: design.groomPhoto?.x ?? 410,
        y: design.groomPhoto?.y ?? 115,
        width: design.groomPhoto?.size ?? 260,
        height: design.groomPhoto?.size ?? 260,
        locked: meta.locked,
      };
    case 'logoBlock':
      return {
        id: 'logoBlock',
        x: design.brand.logoX,
        y: design.brand.logoY,
        width: Math.round(390 * design.brand.logoScale),
        height: Math.round(104 * design.brand.logoScale),
        locked: Boolean(meta.locked || isLogoLocked),
      };
    case 'tollFreeBadge':
      return {
        id: 'tollFreeBadge',
        x: design.brand.tollFreeX,
        y: design.brand.tollFreeY,
        width: Math.round(215 * design.brand.tollFreeScale),
        height: Math.round(92 * design.brand.tollFreeScale),
        locked: meta.locked,
      };
    case 'socialBlock':
      return {
        id: 'socialBlock',
        x: design.brand.socialX,
        y: design.brand.socialY,
        width: Math.round(265 * design.brand.socialScale),
        height: Math.round(124 * design.brand.socialScale),
        locked: meta.locked,
      };
    default:
      return null;
  }
}

export function boxesOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
  gap = 16
): boolean {
  return !(
    a.x + a.width + gap <= b.x ||
    b.x + b.width + gap <= a.x ||
    a.y + a.height + gap <= b.y ||
    b.y + b.height + gap <= a.y
  );
}

function setLayerPosInDesign(
  design: PosterDesign,
  layerId: AnyLayerId,
  x: number,
  y: number
): PosterDesign {
  if (isCustomLayerId(layerId)) {
    return {
      ...design,
      customLayers: (design.customLayers || []).map((cl) =>
        cl.id === layerId ? { ...cl, x: Math.round(x), y: Math.round(y) } : cl
      ),
    };
  }
  switch (layerId as LayerKey) {
    case 'headline':
    case 'subheadline':
    case 'body':
      return {
        ...design,
        [layerId]: { ...design[layerId as 'headline' | 'subheadline' | 'body'], x: Math.round(x), y: Math.round(y) },
      };
    case 'featureStrip':
      return { ...design, featureStrip: { ...design.featureStrip, x: Math.round(x), y: Math.round(y) } };
    case 'weightBadge':
      return { ...design, weightBadge: { ...design.weightBadge, x: Math.round(x), y: Math.round(y) } };
    case 'productImage':
      return { ...design, product: { ...design.product, x: Math.round(x), y: Math.round(y) } };
    case 'groomPhoto':
      return design.groomPhoto
        ? { ...design, groomPhoto: { ...design.groomPhoto, x: Math.round(x), y: Math.round(y) } }
        : design;
    case 'logoBlock':
      return { ...design, brand: { ...design.brand, logoX: Math.round(x), logoY: Math.round(y) } };
    case 'tollFreeBadge':
      return { ...design, brand: { ...design.brand, tollFreeX: Math.round(x), tollFreeY: Math.round(y) } };
    case 'socialBlock':
      return { ...design, brand: { ...design.brand, socialX: Math.round(x), socialY: Math.round(y) } };
    default:
      return design;
  }
}

export function findNonOverlappingSlot(
  obstacles: { x: number; y: number; width: number; height: number }[],
  width: number,
  height: number,
  preferredX: number,
  preferredY: number,
  canvasWidth: number,
  canvasHeight: number,
  margin = 44,
  gap = 18
): { x: number; y: number } {
  const maxX = Math.max(margin, canvasWidth - margin - width);
  const maxY = Math.max(margin, canvasHeight - margin - height);
  const clampedX = Math.max(margin, Math.min(maxX, Math.round(preferredX)));
  const clampedY = Math.max(margin, Math.min(maxY, Math.round(preferredY)));

  const candidateOk = (cx: number, cy: number) => {
    const box = { x: cx, y: cy, width, height };
    return obstacles.every((obs) => !boxesOverlap(box, obs, gap));
  };

  if (candidateOk(clampedX, clampedY)) {
    return { x: clampedX, y: clampedY };
  }

  // Search nearest free coordinate along Y around preferredX first, then grid scan
  const stepY = 24;
  const stepX = 32;
  let bestPos: { x: number; y: number } | null = null;
  let bestDist = Infinity;

  const xsToTry = new Set<number>([clampedX]);
  for (let x = margin; x <= maxX; x += stepX) xsToTry.add(x);
  xsToTry.add(Math.round((canvasWidth - width) / 2));
  xsToTry.add(margin);
  xsToTry.add(maxX);

  for (const cx of xsToTry) {
    if (cx < margin || cx > maxX) continue;
    for (let cy = margin; cy <= maxY; cy += stepY) {
      if (candidateOk(cx, cy)) {
        const dist = Math.hypot(cx - clampedX, cy - clampedY);
        if (dist < bestDist) {
          bestDist = dist;
          bestPos = { x: cx, y: cy };
        }
      }
    }
  }

  return bestPos ?? { x: clampedX, y: clampedY };
}

export function findFreeSlotForNewLayer(
  design: PosterDesign,
  width: number,
  height: number,
  isLogoLocked = false
): { x: number; y: number } {
  const ratio = ASPECT_RATIOS[design.aspectRatio];
  const obstacles: LayerBoundingBox[] = [];
  for (const id of getOrderedLayerIds(design)) {
    const b = getLayerBoundingBox(design, id as AnyLayerId, isLogoLocked);
    if (b) obstacles.push(b);
  }
  return findNonOverlappingSlot(
    obstacles,
    width,
    height,
    Math.round((ratio.width - width) / 2),
    Math.round(ratio.height * 0.42),
    ratio.width,
    ratio.height
  );
}

/**
 * Resolves any bounding-box overlaps after a single layer moves, resizes, or changes text.
 * Locked layers and `anchorId` remain fixed while colliding movable layers shift to free space.
 */
export function resolveLayerOverlaps(
  design: PosterDesign,
  anchorId: AnyLayerId | null = null,
  isLogoLocked = false
): PosterDesign {
  const ratio = ASPECT_RATIOS[design.aspectRatio];
  let working = design;

  // Priority order for placing boxes (locked first, then anchor, then rest)
  const visibleIds = getOrderedLayerIds(working).filter((id) =>
    isLayerVisibleInDesign(working, id)
  ) as AnyLayerId[];

  const boxes = visibleIds
    .map((id) => getLayerBoundingBox(working, id, isLogoLocked))
    .filter((b): b is LayerBoundingBox => Boolean(b));

  const fixedBoxes: LayerBoundingBox[] = [];
  const movableBoxes: LayerBoundingBox[] = [];

  for (const box of boxes) {
    if (box.locked || (anchorId && box.id === anchorId)) {
      fixedBoxes.push(box);
    } else {
      movableBoxes.push(box);
    }
  }

  const placed: LayerBoundingBox[] = [...fixedBoxes];

  // If anchor itself collided with a locked obstacle, nudge anchor out first
  if (anchorId) {
    const anchorIdx = placed.findIndex((b) => b.id === anchorId);
    if (anchorIdx !== -1) {
      const anchorBox = placed[anchorIdx];
      const anchorMetaLocked = anchorBox.locked;
      if (!anchorMetaLocked) {
        const others = placed.filter((_, idx) => idx !== anchorIdx);
        if (others.some((o) => boxesOverlap(anchorBox, o, 14))) {
          const slot = findNonOverlappingSlot(
            others,
            anchorBox.width,
            anchorBox.height,
            anchorBox.x,
            anchorBox.y,
            ratio.width,
            ratio.height,
            40,
            14
          );
          anchorBox.x = slot.x;
          anchorBox.y = slot.y;
          working = setLayerPosInDesign(working, anchorBox.id, slot.x, slot.y);
        }
      }
    }
  }

  for (const box of movableBoxes) {
    const collides = placed.some((p) => boxesOverlap(box, p, 14));
    if (collides) {
      const slot = findNonOverlappingSlot(
        placed,
        box.width,
        box.height,
        box.x,
        box.y,
        ratio.width,
        ratio.height,
        40,
        14
      );
      working = setLayerPosInDesign(working, box.id, slot.x, slot.y);
      placed.push({ ...box, x: slot.x, y: slot.y });
    } else {
      placed.push(box);
    }
  }

  return working;
}

/**
 * Automatically arranges all visible layers cleanly inside safe canvas zones
 * so no two elements overlap each other while keeping locked layers fixed.
 */
export function autoArrangeDesignLayers(
  design: PosterDesign,
  options?: {
    isLogoLocked?: boolean;
    preferredAlign?: 'right' | 'center' | 'left';
    layoutVariant?: 'split' | 'stacked';
  }
): PosterDesign {
  const isLogoLocked = options?.isLogoLocked ?? false;
  const ratio = ASPECT_RATIOS[design.aspectRatio];
  const W = ratio.width;
  const H = ratio.height;
  const M = 48;
  const GAP = 20;

  let working: PosterDesign = JSON.parse(JSON.stringify(design)) as PosterDesign;
  const placed: LayerBoundingBox[] = [];

  const logoMeta = getLayerTransformMeta(working, 'logoBlock');
  const logoLocked = Boolean(logoMeta.locked || isLogoLocked);
  const tollMeta = getLayerTransformMeta(working, 'tollFreeBadge');
  const socialMeta = getLayerTransformMeta(working, 'socialBlock');

  // 1. Place / Lock Header (Logo Block)
  if (working.brand.logoVisible) {
    const logoW = Math.round(390 * working.brand.logoScale);
    const logoH = Math.round(104 * working.brand.logoScale);
    if (!logoLocked) {
      const lx = Math.max(M, W - M - logoW);
      const ly = M;
      working.brand = { ...working.brand, logoX: lx, logoY: ly };
    }
    const lb = getLayerBoundingBox(working, 'logoBlock', isLogoLocked);
    if (lb) placed.push(lb);
    else placed.push({ id: 'logoBlock', x: working.brand.logoX, y: working.brand.logoY, width: logoW, height: logoH, locked: logoLocked });
  }

  // 2. Place Footer (Social & Toll-Free)
  if (working.brand.socialVisible) {
    const sw = Math.round(265 * working.brand.socialScale);
    const sh = Math.round(124 * working.brand.socialScale);
    if (!socialMeta.locked) {
      const sx = M;
      const sy = H - M - sh;
      working.brand = { ...working.brand, socialX: sx, socialY: sy };
    }
    const sb = getLayerBoundingBox(working, 'socialBlock', isLogoLocked);
    if (sb) placed.push(sb);
  }

  if (working.brand.tollFreeVisible) {
    const tw = Math.round(215 * working.brand.tollFreeScale);
    const th = Math.round(92 * working.brand.tollFreeScale);
    if (!tollMeta.locked) {
      const tx = W - M - tw;
      const ty = H - M - th;
      const slot = findNonOverlappingSlot(placed, tw, th, tx, ty, W, H, M, 16);
      working.brand = { ...working.brand, tollFreeX: slot.x, tollFreeY: slot.y };
    }
    const tb = getLayerBoundingBox(working, 'tollFreeBadge', isLogoLocked);
    if (tb) placed.push(tb);
  }

  // Compute safe vertical corridor between Header and Footer
  const headerObstacles = placed.filter((b) => b.y < H * 0.35);
  const footerObstacles = placed.filter((b) => b.y >= H * 0.65);

  const safeTop =
    headerObstacles.length > 0
      ? Math.max(M, ...headerObstacles.map((b) => b.y + b.height + GAP))
      : M;
  const safeBottom =
    footerObstacles.length > 0
      ? Math.min(H - M, ...footerObstacles.map((b) => b.y - GAP))
      : H - M;
  const availH = Math.max(260, safeBottom - safeTop);

  const hasProduct = working.product.visible && working.product.presetId !== 'none';
  const hasGroom = working.mode === 'weddings' && Boolean(working.groomPhoto?.visible);
  const useSplitLayout =
    hasProduct &&
    working.aspectRatio !== 'story' &&
    options?.layoutVariant !== 'stacked';

  const productMeta = getLayerTransformMeta(working, 'productImage');
  const groomMeta = getLayerTransformMeta(working, 'groomPhoto');
  const stripMeta = getLayerTransformMeta(working, 'featureStrip');
  const weightMeta = getLayerTransformMeta(working, 'weightBadge');

  // 3. Place Product / Groom Media + Text Stack cleanly
  if (useSplitLayout) {
    // Two-column layout: Product on left, Texts on right
    let prodScale = working.product.scale;
    if (!productMeta.locked) {
      const maxProdW = 390;
      const maxProdH = Math.min(480, availH - (working.weightBadge.visible ? 120 : 10));
      const idealScale = Math.min(prodScale, maxProdW / 400, maxProdH / 420);
      prodScale = Math.max(0.58, Math.min(1.15, Number(idealScale.toFixed(2))));
      const pw = Math.round(400 * prodScale);
      const ph = Math.round(420 * prodScale);
      const px = M;
      const py = Math.round(safeTop + Math.max(0, (availH - ph) / 2));
      const slot = findNonOverlappingSlot(placed, pw, ph, px, py, W, H, M, 18);
      working.product = { ...working.product, scale: prodScale, x: slot.x, y: slot.y };
    }
    const pb = getLayerBoundingBox(working, 'productImage', isLogoLocked);
    if (pb) placed.push(pb);

    const productOnRight = pb && pb.x + pb.width / 2 > W / 2;
    const textColX = pb
      ? productOnRight
        ? M
        : Math.min(W - M - 400, pb.x + pb.width + 28)
      : M + 420;
    const textColW = pb
      ? productOnRight
        ? Math.max(360, pb.x - M - 24)
        : Math.max(380, W - M - textColX)
      : Math.max(380, W - M - textColX);
    const textAlign =
      options?.preferredAlign && options.preferredAlign !== 'left'
        ? options.preferredAlign
        : productOnRight
          ? 'left'
          : 'right';

    // Collect text layers + featureStrip for text column
    const stackItems: { id: 'headline' | 'subheadline' | 'body' | 'featureStrip'; height: number }[] = [];
    for (const tid of ['headline', 'subheadline', 'body'] as const) {
      const l = working[tid];
      if (!l.visible) continue;
      working[tid] = { ...l, width: textColW, align: textAlign };
      stackItems.push({
        id: tid,
        height: estimateTextBoxHeight(l.text, textColW, l.fontSize, l.lineHeight, l.backdropEnabled),
      });
    }
    if (working.featureStrip.visible && !stripMeta.locked) {
      working.featureStrip = { ...working.featureStrip, width: textColW };
      stackItems.push({
        id: 'featureStrip',
        height: Math.max(60, Math.round(working.featureStrip.fontSize * 1.7 + 24)),
      });
    }

    // Shrink font sizes slightly only if combined text stack exceeds availH
    let totalStackH =
      stackItems.reduce((acc, s) => acc + s.height, 0) +
      Math.max(0, stackItems.length - 1) * GAP;
    if (totalStackH > availH) {
      const shrink = Math.max(0.68, availH / totalStackH);
      for (const item of stackItems) {
        if (item.id !== 'featureStrip') {
          const l = working[item.id];
          const nextSize = Math.max(22, Math.round(l.fontSize * shrink));
          working[item.id] = { ...l, fontSize: nextSize };
          item.height = estimateTextBoxHeight(l.text, textColW, nextSize, l.lineHeight, l.backdropEnabled);
        }
      }
      totalStackH =
        stackItems.reduce((acc, s) => acc + s.height, 0) +
        Math.max(0, stackItems.length - 1) * GAP;
    }

    let cursorY = Math.round(safeTop + Math.max(0, (availH - totalStackH) / 2));
    for (const item of stackItems) {
      const meta = getLayerTransformMeta(working, item.id);
      const itemW = item.id === 'featureStrip' ? working.featureStrip.width : working[item.id].width;
      if (!meta.locked) {
        const slot = findNonOverlappingSlot(placed, itemW, item.height, textColX, cursorY, W, H, M, 16);
        working = setLayerPosInDesign(working, item.id, slot.x, slot.y);
        placed.push({ id: item.id, x: slot.x, y: slot.y, width: itemW, height: item.height, locked: false });
        cursorY = slot.y + item.height + GAP;
      } else {
        const b = getLayerBoundingBox(working, item.id, isLogoLocked);
        if (b) placed.push(b);
      }
    }
  } else {
    // Vertical centered / aligned stack (Story, Weddings, Friday, National, Eids, Condolences)
    const contentW = Math.min(920, W - 2 * M);
    const contentX = Math.round((W - contentW) / 2);
    const align = options?.preferredAlign || 'center';

    type StackEntry = {
      id: 'headline' | 'subheadline' | 'body' | 'groomPhoto' | 'productImage' | 'featureStrip';
      width: number;
      height: number;
    };
    const entries: StackEntry[] = [];

    if (hasGroom && working.groomPhoto) {
      const gs = Math.min(working.groomPhoto.size, availH > 700 ? 270 : 210);
      if (!groomMeta.locked) {
        working.groomPhoto = { ...working.groomPhoto, size: gs };
      }
      entries.push({ id: 'groomPhoto', width: gs, height: gs });
    }

    for (const tid of ['headline', 'subheadline', 'body'] as const) {
      const l = working[tid];
      if (!l.visible) continue;
      working[tid] = { ...l, width: contentW, align };
      entries.push({
        id: tid,
        width: contentW,
        height: estimateTextBoxHeight(l.text, contentW, l.fontSize, l.lineHeight, l.backdropEnabled),
      });
    }

    if (hasProduct) {
      let ps = working.product.scale;
      if (!productMeta.locked) {
        const maxPh = working.aspectRatio === 'story' ? 440 : 310;
        ps = Math.max(0.55, Math.min(ps, maxPh / 420));
        working.product = { ...working.product, scale: Number(ps.toFixed(2)) };
      }
      entries.push({
        id: 'productImage',
        width: Math.round(400 * working.product.scale),
        height: Math.round(420 * working.product.scale),
      });
    }

    if (working.featureStrip.visible) {
      const fw = Math.min(760, contentW);
      if (!stripMeta.locked) {
        working.featureStrip = { ...working.featureStrip, width: fw };
      }
      entries.push({
        id: 'featureStrip',
        width: fw,
        height: Math.max(60, Math.round(working.featureStrip.fontSize * 1.7 + 24)),
      });
    }

    let totalH =
      entries.reduce((acc, e) => acc + e.height, 0) +
      Math.max(0, entries.length - 1) * GAP;

    if (totalH > availH) {
      const shrink = Math.max(0.65, availH / totalH);
      for (const e of entries) {
        if (e.id === 'headline' || e.id === 'subheadline' || e.id === 'body') {
          const l = working[e.id];
          const nextFs = Math.max(22, Math.round(l.fontSize * shrink));
          working[e.id] = { ...l, fontSize: nextFs };
          e.height = estimateTextBoxHeight(l.text, contentW, nextFs, l.lineHeight, l.backdropEnabled);
        } else if (e.id === 'productImage' && !productMeta.locked) {
          const ps = Math.max(0.5, Number((working.product.scale * shrink).toFixed(2)));
          working.product = { ...working.product, scale: ps };
          e.width = Math.round(400 * ps);
          e.height = Math.round(420 * ps);
        } else if (e.id === 'groomPhoto' && working.groomPhoto && !groomMeta.locked) {
          const gs = Math.max(150, Math.round(working.groomPhoto.size * shrink));
          working.groomPhoto = { ...working.groomPhoto, size: gs };
          e.width = gs;
          e.height = gs;
        }
      }
      totalH =
        entries.reduce((acc, e) => acc + e.height, 0) +
        Math.max(0, entries.length - 1) * GAP;
    }

    let cursorY = Math.round(safeTop + Math.max(0, (availH - totalH) / 2));
    for (const e of entries) {
      const meta = getLayerTransformMeta(working, e.id);
      if (!meta.locked) {
        const prefX =
          e.id === 'productImage' || e.id === 'groomPhoto' || e.id === 'featureStrip'
            ? Math.round((W - e.width) / 2)
            : contentX;
        const slot = findNonOverlappingSlot(placed, e.width, e.height, prefX, cursorY, W, H, M, 16);
        working = setLayerPosInDesign(working, e.id, slot.x, slot.y);
        placed.push({ id: e.id, x: slot.x, y: slot.y, width: e.width, height: e.height, locked: false });
        cursorY = slot.y + e.height + GAP;
      } else {
        const b = getLayerBoundingBox(working, e.id, isLogoLocked);
        if (b) placed.push(b);
      }
    }
  }

  // 4. Place Weight Badge cleanly without overlapping Product, Logo, or Texts
  if (working.weightBadge.visible) {
    if (!weightMeta.locked) {
      const ww = Math.round(126 * working.weightBadge.scale);
      const wh = Math.round(126 * working.weightBadge.scale);
      const prodBox = placed.find((b) => b.id === 'productImage');
      const prefX = prodBox ? Math.max(M, prodBox.x) : M;
      const prefY = prodBox ? Math.max(safeTop, prodBox.y - wh - 14) : safeTop;
      const slot = findNonOverlappingSlot(placed, ww, wh, prefX, prefY, W, H, M, 16);
      working.weightBadge = { ...working.weightBadge, x: slot.x, y: slot.y };
    }
    const wb = getLayerBoundingBox(working, 'weightBadge', isLogoLocked);
    if (wb) placed.push(wb);
  }

  // 5. Place any Custom Free Layers without overlapping existing layers
  for (const cl of working.customLayers || []) {
    if (!cl.visible) continue;
    const box = getLayerBoundingBox(working, cl.id, isLogoLocked);
    if (!box) continue;
    if (!box.locked && placed.some((p) => boxesOverlap(box, p, 14))) {
      const slot = findNonOverlappingSlot(placed, box.width, box.height, box.x, box.y, W, H, M, 16);
      working = setLayerPosInDesign(working, cl.id, slot.x, slot.y);
      placed.push({ ...box, x: slot.x, y: slot.y });
    } else {
      placed.push(box);
    }
  }

  // 6. Final safety pass to guarantee zero overlaps across all unlocked visible layers
  return resolveLayerOverlaps(working, 'logoBlock', isLogoLocked);
}
