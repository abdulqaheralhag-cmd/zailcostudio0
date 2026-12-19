import { LayerKey, MotionConfig, MotionPresetId, StudioMode } from '../types/studio';

export interface MotionPresetMeta {
  id: MotionPresetId;
  label: string;
  description: string;
}

export const MOTION_PRESETS: MotionPresetMeta[] = [
  {
    id: 'none',
    label: 'ثابت (بدون حركة)',
    description: 'بطاقة ثابتة للصور عالية الدقة',
  },
  {
    id: 'calm-spiritual',
    label: 'هادئ روحاني',
    description: 'مثالي للجمعة والأدعية والتعازي — ظهور ناعم ووقور',
  },
  {
    id: 'golden-celebration',
    label: 'احتفالي ذهبي',
    description: 'للأعياد والأعراس والوطنية — حركة انسيابية مع توهج دافئ',
  },
  {
    id: 'product-showcase',
    label: 'عرض منتج ديناميكي',
    description: 'لإعلانات المنتجات — إبراز المنتج مع تكبير سينمائي لطيف',
  },
  {
    id: 'ken-burns-gentle',
    label: 'حركة سينمائية هادئة',
    description: 'زوم تدريجي للخلفية مع تتابع ناعم للنصوص',
  },
];

export function getRecommendedMotionForMode(mode: StudioMode): MotionConfig {
  switch (mode) {
    case 'products':
      return { enabled: false, preset: 'product-showcase', durationSec: 8, ambientGlow: true };
    case 'friday':
      return { enabled: false, preset: 'calm-spiritual', durationSec: 8, ambientGlow: true };
    case 'condolences':
      return { enabled: false, preset: 'calm-spiritual', durationSec: 8, ambientGlow: false };
    case 'eids':
    case 'weddings':
    case 'yemen_national':
      return { enabled: false, preset: 'golden-celebration', durationSec: 8, ambientGlow: true };
  }
}

export interface LayerMotionTransform {
  opacity: number;
  translateX: number;
  translateY: number;
  scale: number;
}

const IDENTITY_TRANSFORM: LayerMotionTransform = {
  opacity: 1,
  translateX: 0,
  translateY: 0,
  scale: 1,
};

function easeOutCubic(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutSine(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return -(Math.cos(Math.PI * c) - 1) / 2;
}

function windowProgress(t: number, start: number, end: number): number {
  if (t <= start) return 0;
  if (t >= end) return 1;
  return easeOutCubic((t - start) / Math.max(0.001, end - start));
}

export function computeBackgroundMotion(
  preset: MotionPresetId,
  t: number
): LayerMotionTransform {
  if (preset === 'none') return IDENTITY_TRANSFORM;
  const smooth = easeInOutSine(t);
  switch (preset) {
    case 'calm-spiritual':
      return {
        opacity: 1,
        translateX: Math.sin(t * Math.PI) * 6,
        translateY: 0,
        scale: 1 + smooth * 0.035,
      };
    case 'golden-celebration':
      return {
        opacity: 1,
        translateX: Math.sin(t * Math.PI * 2) * 5,
        translateY: Math.cos(t * Math.PI) * -4,
        scale: 1 + smooth * 0.045,
      };
    case 'product-showcase':
      return {
        opacity: 1,
        translateX: (smooth - 0.5) * -10,
        translateY: 0,
        scale: 1.01 + smooth * 0.045,
      };
    case 'ken-burns-gentle':
      return {
        opacity: 1,
        translateX: (smooth - 0.5) * 14,
        translateY: (smooth - 0.5) * -10,
        scale: 1 + smooth * 0.06,
      };
  }
}

export function computeLayerMotion(
  layer: LayerKey,
  preset: MotionPresetId,
  t: number
): LayerMotionTransform {
  // CRITICAL: Official company logo remains strictly locked, visible, and unchanged on every frame
  if (layer === 'logoBlock' || preset === 'none') {
    return IDENTITY_TRANSFORM;
  }

  // Contact badges stay crisp and visible cleanly early
  if (layer === 'tollFreeBadge' || layer === 'socialBlock') {
    const p = windowProgress(t, 0.04, 0.22);
    return {
      opacity: 0.4 + 0.6 * p,
      translateX: 0,
      translateY: (1 - p) * 10,
      scale: 1,
    };
  }

  if (layer === 'productImage' || layer === 'groomPhoto') {
    const enter = windowProgress(t, 0.03, 0.26);
    const floatOffset =
      preset === 'product-showcase' ? Math.sin(t * Math.PI * 2) * 7 : Math.sin(t * Math.PI * 2) * 3;
    const settleScale = preset === 'product-showcase' ? 0.92 + 0.08 * enter : 0.96 + 0.04 * enter;
    return {
      opacity: enter,
      translateX: 0,
      translateY: (1 - enter) * 26 + (t > 0.2 ? floatOffset : 0),
      scale: settleScale,
    };
  }

  const staggerMap: Record<
    Exclude<LayerKey, 'logoBlock' | 'tollFreeBadge' | 'socialBlock' | 'productImage' | 'groomPhoto'>,
    [number, number, number]
  > = {
    headline: [0.02, 0.22, 22],
    subheadline: [0.08, 0.28, 18],
    body: [0.14, 0.34, 18],
    featureStrip: [0.20, 0.40, 14],
    weightBadge: [0.16, 0.34, 12],
  };

  const [start, end, slideDist] = staggerMap[layer];
  const p = windowProgress(t, start, end);
  const adjustedSlide = preset === 'calm-spiritual' ? slideDist * 0.65 : slideDist;

  return {
    opacity: p,
    translateX: 0,
    translateY: (1 - p) * adjustedSlide,
    scale: layer === 'weightBadge' ? 0.88 + 0.12 * p : 1,
  };
}
