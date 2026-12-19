import { PosterDesign } from '../types/studio';

export interface LockedLogoState {
  /** صورة الشعار بصيغة Base64 أو رابط أصل ثابت محفوظ محليًا */
  imageDataUrl: string;
  /** قفل تغيير الصورة تلقائيًا عند تبديل القوالب */
  lockImageOnTemplateSwitch: boolean;
  /** موقع وحجم الشعار بالبكسل */
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
}

export const OFFICIAL_ZAILCO_LOGO_URL = './logo.png';

export const DEFAULT_LOCKED_LOGO_STATE: LockedLogoState = {
  imageDataUrl: OFFICIAL_ZAILCO_LOGO_URL,
  lockImageOnTemplateSwitch: true,
  x: 46,
  y: 38,
  width: 92,
  height: 92,
  visible: true,
};

const LOGO_STORAGE_KEY = 'zailco_locked_logo_v2';

/**
 * يحفظ الشعار الثابت محليًا ولا يسمح باستبداله إلا عبر تحديث صريح من المستخدم
 */
export function saveLockedLogo(state: LockedLogoState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOGO_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('تعذر حفظ الشعار الثابت محليًا:', err);
  }
}

/**
 * يسترجع الشعار الثابت المحفوظ أو يعيد الافتراضي المقفّل للشعار الرسمي
 */
export function loadLockedLogo(): LockedLogoState {
  if (typeof window === 'undefined') return DEFAULT_LOCKED_LOGO_STATE;
  try {
    const raw = localStorage.getItem(LOGO_STORAGE_KEY);
    if (!raw) {
      saveLockedLogo(DEFAULT_LOCKED_LOGO_STATE);
      return DEFAULT_LOCKED_LOGO_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<LockedLogoState>;
    const normalizedUrl =
      !parsed.imageDataUrl || parsed.imageDataUrl === '/assets/zailco-official-logo.jpg'
        ? OFFICIAL_ZAILCO_LOGO_URL
        : parsed.imageDataUrl;
    return {
      ...DEFAULT_LOCKED_LOGO_STATE,
      ...parsed,
      imageDataUrl: normalizedUrl,
      lockImageOnTemplateSwitch:
        typeof parsed.lockImageOnTemplateSwitch === 'boolean'
          ? parsed.lockImageOnTemplateSwitch
          : true,
    };
  } catch {
    return DEFAULT_LOCKED_LOGO_STATE;
  }
}

/**
 * يدمج الشعار الثابت فوق أي قالب جديد بحيث لا يتغير الشعار أبدًا عند تبديل القوالب
 */
export function enforceLockedLogo<T extends { logoUrl?: string; showLogo?: boolean }>(
  template: T,
  lockedLogo: LockedLogoState | null
): T & { lockedLogoState?: LockedLogoState } {
  if (!lockedLogo || !lockedLogo.imageDataUrl) {
    return template;
  }

  if (!lockedLogo.lockImageOnTemplateSwitch) {
    return {
      ...template,
      lockedLogoState: lockedLogo,
    };
  }

  return {
    ...template,
    logoUrl: lockedLogo.imageDataUrl,
    showLogo: lockedLogo.visible,
    lockedLogoState: lockedLogo,
  };
}

/**
 * يطبق حالة الشعار المقفّل على تصميم الاستوديو عند تبديل القوالب أو إعادة الضبط
 */
export function applyLockedLogoToDesign(
  design: PosterDesign,
  lockedLogo: LockedLogoState
): PosterDesign {
  if (!lockedLogo.lockImageOnTemplateSwitch) {
    return design;
  }

  const baseSize = 92;
  const preservedScale = Math.max(0.55, Math.min(1.6, Number((lockedLogo.width / baseSize).toFixed(2))));

  return {
    ...design,
    brand: {
      ...design.brand,
      logoX: lockedLogo.x,
      logoY: lockedLogo.y,
      logoScale: preservedScale,
      logoVisible: lockedLogo.visible,
    },
  };
}
