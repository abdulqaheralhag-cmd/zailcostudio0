import { PosterDesign } from '../types/studio';
import { autoArrangeDesignLayers } from './layerEngine';

export interface LayoutPreset {
  id: string;
  name: string;
  textAlign: 'right' | 'center' | 'left';
  /** موقع صورة المنتج أو العريس بالنسبة للإطار */
  mediaAnchor: 'bottom-left' | 'bottom-right' | 'center-bottom' | 'left-split';
  /** موقع كتلة النص الأساسية */
  textAnchor: 'top-right' | 'top-left' | 'center-top' | 'right-split';
  scrimDirection: 'to-bottom' | 'to-top' | 'to-left' | 'to-right';
}

export const PREVIEW_LAYOUTS: LayoutPreset[] = [
  {
    id: 'layout-classic-right-text',
    name: 'تنسيق كلاسيكي (النص يمين / المنتج يسار)',
    textAlign: 'right',
    mediaAnchor: 'bottom-left',
    textAnchor: 'top-right',
    scrimDirection: 'to-left',
  },
  {
    id: 'layout-top-banner-bottom-product',
    name: 'تنسيق عمودي (العنوان بالأعلى / المنتج بالأسفل)',
    textAlign: 'center',
    mediaAnchor: 'center-bottom',
    textAnchor: 'center-top',
    scrimDirection: 'to-bottom',
  },
  {
    id: 'layout-split-balanced',
    name: 'تنسيق متوازن (المنتج يسار / النص يمين)',
    textAlign: 'right',
    mediaAnchor: 'left-split',
    textAnchor: 'right-split',
    scrimDirection: 'to-right',
  },
];

/**
 * ينتقل إلى التنسيق التالي في القائمة عند الضغط على زر "تغيير التنسيق"
 */
export function getNextLayoutPreset(currentId?: string): LayoutPreset {
  if (!PREVIEW_LAYOUTS.length) {
    return PREVIEW_LAYOUTS[0];
  }
  const idx = PREVIEW_LAYOUTS.findIndex((l) => l.id === currentId);
  const nextIdx = idx === -1 ? 0 : (idx + 1) % PREVIEW_LAYOUTS.length;
  return PREVIEW_LAYOUTS[nextIdx];
}

/**
 * يطبق تنسيق التخطيط على التصميم الحالي مع ترتيب الطبقات تلقائياً ومنع تراكبها
 */
export function applyLayoutPresetToDesign(
  design: PosterDesign,
  preset: LayoutPreset,
  isLogoLocked = true
): PosterDesign {
  const arranged = autoArrangeDesignLayers(design, {
    isLogoLocked,
    preferredAlign: preset.textAlign,
    layoutVariant: preset.mediaAnchor === 'center-bottom' ? 'stacked' : 'split',
  });

  return {
    ...arranged,
    layoutPresetId: preset.id,
  };
}

