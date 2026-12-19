import {
  buildSocialCaption,
  composeSmartAlgorithmicMessage,
  interpolatePlaceholders,
} from '../data/offlineLibrary';
import {
  adaptDesignToAspectRatio,
  cloneTemplateToDesign,
  POSTER_TEMPLATES,
} from '../data/templates';
import {
  applyCatalogProductToDesign,
  DEFAULT_PRODUCT_CATALOG,
} from '../data/productCatalog';
import {
  BrandKit,
  CatalogProduct,
  DynamicContext,
  LibraryMessageItem,
  PosterDesign,
  PreparationRule,
  ReadyDraftItem,
  ScenePresetId,
  WordFilterRule,
} from '../types/studio';
import { autoArrangeDesignLayers } from './layerEngine';
import {
  applyWordRules,
  applyWordRulesToDesign,
  loadWordFilterRulesSync,
} from './wordFilter';

export const DEFAULT_PREPARATION_RULES: PreparationRule[] = [
  {
    id: 'rule-weekly-friday',
    title: 'جمعة مباركة الأسبوعية',
    category: 'friday',
    eventType: 'weekly_friday',
    leadHours: 18,
    recommendedAspectRatio: 'story',
    templateId: 'fri-rajab-gold',
    enabled: true,
  },
  {
    id: 'rule-eid-fitr',
    title: 'عيد الفطر المبارك',
    category: 'eids',
    eventType: 'custom_date',
    customDateIso: '2027-03-10T07:00',
    leadHours: 36,
    recommendedAspectRatio: 'story',
    templateId: 'occ-eid-fitr',
    enabled: true,
  },
  {
    id: 'rule-eid-adha',
    title: 'عيد الأضحى المبارك',
    category: 'eids',
    eventType: 'custom_date',
    customDateIso: '2027-05-17T07:00',
    leadHours: 36,
    recommendedAspectRatio: 'story',
    templateId: 'occ-eid-fitr',
    enabled: true,
  },
  {
    id: 'rule-yem-sep26',
    title: 'ثورة 26 سبتمبر المجيدة',
    category: 'yemen_national',
    eventType: 'fixed_date',
    monthDay: '09-26',
    leadHours: 24,
    recommendedAspectRatio: 'portrait',
    templateId: 'yem-sep26-patriotic',
    enabled: true,
  },
  {
    id: 'rule-yem-oct14',
    title: 'ثورة 14 أكتوبر المجيدة',
    category: 'yemen_national',
    eventType: 'fixed_date',
    monthDay: '10-14',
    leadHours: 24,
    recommendedAspectRatio: 'portrait',
    templateId: 'yem-sep26-patriotic',
    enabled: true,
  },
  {
    id: 'rule-yem-nov30',
    title: 'عيد الجلاء 30 نوفمبر',
    category: 'yemen_national',
    eventType: 'fixed_date',
    monthDay: '11-30',
    leadHours: 24,
    recommendedAspectRatio: 'portrait',
    templateId: 'yem-sep26-patriotic',
    enabled: true,
  },
  {
    id: 'rule-yem-may22',
    title: 'عيد الوحدة 22 مايو',
    category: 'yemen_national',
    eventType: 'fixed_date',
    monthDay: '05-22',
    leadHours: 24,
    recommendedAspectRatio: 'portrait',
    templateId: 'yem-sep26-patriotic',
    enabled: true,
  },
];

export interface RuleOccurrence {
  date: Date;
  eventKey: string;
  hoursRemaining: number;
  isWithinLeadWindow: boolean;
}

export function computeNextOccurrence(
  rule: PreparationRule,
  now: Date = new Date()
): RuleOccurrence {
  let target = new Date(now);

  if (rule.eventType === 'weekly_friday') {
    const day = now.getDay(); // 5 = Friday
    const daysUntilFriday = (5 - day + 7) % 7;
    target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilFriday, 8, 0, 0, 0);
    if (daysUntilFriday === 0 && now.getTime() > target.getTime() + 6 * 3_600_000) {
      target.setDate(target.getDate() + 7);
    }
  } else if (rule.eventType === 'fixed_date' && rule.monthDay) {
    const [mmStr, ddStr] = rule.monthDay.split('-');
    const month = Math.max(0, Math.min(11, Number(mmStr) - 1));
    const dayOfMonth = Math.max(1, Math.min(31, Number(ddStr)));
    target = new Date(now.getFullYear(), month, dayOfMonth, 8, 0, 0, 0);
    if (target.getTime() <= now.getTime()) {
      target = new Date(now.getFullYear() + 1, month, dayOfMonth, 8, 0, 0, 0);
    }
  } else if (rule.customDateIso) {
    const parsed = new Date(rule.customDateIso);
    if (!Number.isNaN(parsed.getTime())) {
      target = parsed;
    }
  }

  const diffMs = target.getTime() - now.getTime();
  const hoursRemaining = diffMs / 3_600_000;
  const eventKey = `${rule.id}_${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`;
  const isWithinLeadWindow =
    rule.enabled && hoursRemaining >= -2 && hoursRemaining <= rule.leadHours;

  return {
    date: target,
    eventKey,
    hoursRemaining,
    isWithinLeadWindow,
  };
}

function findBestLibraryMatch(
  rule: PreparationRule,
  library: LibraryMessageItem[]
): LibraryMessageItem | null {
  const categoryItems = library.filter((item) => item.category === rule.category);
  if (categoryItems.length === 0) return null;

  const keywords = ['26 سبتمبر', '14 أكتوبر', '30 نوفمبر', '22 مايو', 'الفطر', 'الأضحى'];
  for (const kw of keywords) {
    if (rule.title.includes(kw)) {
      const exact = categoryItems.find(
        (item) =>
          item.title.includes(kw) ||
          item.subCategory.includes(kw) ||
          item.coreText.includes(kw)
      );
      if (exact) return exact;
    }
  }
  return null;
}

export function buildDraftFromRule(params: {
  rule: PreparationRule;
  eventDate: Date;
  eventKey: string;
  library: LibraryMessageItem[];
  context: DynamicContext;
  brand: BrandKit;
  wordRules?: WordFilterRule[];
}): ReadyDraftItem {
  const {
    rule,
    eventDate,
    eventKey,
    library,
    context,
    brand,
    wordRules = loadWordFilterRulesSync(),
  } = params;
  const tpl =
    POSTER_TEMPLATES.find((t) => t.id === rule.templateId) ||
    POSTER_TEMPLATES.find((t) => t.mode === rule.category) ||
    POSTER_TEMPLATES[0];

  const matchedItem = findBestLibraryMatch(rule, library);

  let posterText: ReadyDraftItem['posterText'];
  if (matchedItem) {
    const headline = applyWordRules(
      interpolatePlaceholders(matchedItem.opening || matchedItem.title, context, brand),
      wordRules
    );
    const subheadline = applyWordRules(
      interpolatePlaceholders(matchedItem.title, context, brand),
      wordRules
    );
    const core = applyWordRules(
      interpolatePlaceholders(matchedItem.coreText, context, brand),
      wordRules
    );
    const rawBody = matchedItem.attribution ? `${core}\n[${matchedItem.attribution}]` : core;
    const body = applyWordRules(rawBody, wordRules);
    const featureStrip = applyWordRules(
      interpolatePlaceholders(matchedItem.closing || '', context, brand),
      wordRules
    );
    posterText = { headline, subheadline, body, featureStrip };
  } else {
    const composed = composeSmartAlgorithmicMessage({
      mode: rule.category,
      library,
      context,
      brand,
      wordRules,
    });
    posterText = {
      headline: composed.headline,
      subheadline: composed.subheadline,
      body: composed.body,
      featureStrip: composed.featureStrip,
    };
  }

  const socialCaption = buildSocialCaption({
    mode: rule.category,
    headline: posterText.headline,
    subheadline: posterText.subheadline,
    body: posterText.body,
    featureStrip: posterText.featureStrip || undefined,
    brand,
    includeBrandBlock: true,
    wordRules,
  });

  const scenePreset: ScenePresetId = tpl.design.background.presetScene;
  const resolvedRecipient =
    (rule.recipientId
      ? brand.targetNumbers.find((r) => r.id === rule.recipientId)
      : undefined) ||
    brand.targetNumbers.find((r) => r.isPrimary) ||
    brand.targetNumbers[0];

  return {
    id: `draft_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    ruleId: rule.id,
    eventKey,
    eventTitle: rule.title,
    eventDateIso: eventDate.toISOString(),
    category: rule.category,
    templateId: tpl.id,
    aspectRatio: rule.recommendedAspectRatio,
    scenePreset,
    posterText,
    socialCaption,
    preferredRecipientPhone: resolvedRecipient?.phone,
    preferredRecipientLabel: resolvedRecipient?.label,
    status: 'ready',
    createdAt: Date.now(),
    sentTo: [],
    isNewUnread: true,
  };
}

export function buildDesignFromReadyDraft(
  draft: ReadyDraftItem,
  currentContext: DynamicContext,
  wordRules: WordFilterRule[] = loadWordFilterRulesSync(),
  catalog: CatalogProduct[] = DEFAULT_PRODUCT_CATALOG
): PosterDesign {
  const tpl =
    POSTER_TEMPLATES.find((t) => t.id === draft.templateId) ||
    POSTER_TEMPLATES.find((t) => t.mode === draft.category) ||
    POSTER_TEMPLATES[0];

  let base = cloneTemplateToDesign(tpl);

  if (draft.category === 'products' && (draft.productCatalogId || draft.productPresetId)) {
    const matchedProd =
      catalog.find((p) => p.id === draft.productCatalogId) ||
      catalog.find((p) => p.presetId === draft.productPresetId);
    if (matchedProd) {
      base = applyCatalogProductToDesign(
        base,
        matchedProd,
        draft.productWeight || matchedProd.weights[0] || '1000g',
        wordRules
      );
    } else if (draft.productPresetId) {
      base = {
        ...base,
        product: {
          ...base.product,
          visible: true,
          presetId: draft.productPresetId,
          customUrl: draft.productCustomImageUrl || null,
        },
      };
    }
  }

  const withDraftText: PosterDesign = {
    ...base,
    name: draft.eventTitle,
    context: currentContext,
    background: {
      ...base.background,
      presetScene: draft.scenePreset || base.background.presetScene,
    },
    headline: {
      ...base.headline,
      visible: true,
      text: draft.posterText.headline,
    },
    subheadline: {
      ...base.subheadline,
      visible: Boolean(draft.posterText.subheadline),
      text: draft.posterText.subheadline,
    },
    body: {
      ...base.body,
      visible: Boolean(draft.posterText.body),
      text: draft.posterText.body,
    },
    featureStrip: {
      ...base.featureStrip,
      visible: draft.category !== 'condolences' && Boolean(draft.posterText.featureStrip),
      text: draft.posterText.featureStrip || base.featureStrip.text,
    },
  };

  const adapted = adaptDesignToAspectRatio(withDraftText, draft.aspectRatio);
  return autoArrangeDesignLayers(applyWordRulesToDesign(adapted, wordRules));
}

export function normalizeWhatsAppPhone(rawPhone: string): string {
  let digits = rawPhone.replace(/[^\d]/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  // Auto-prepend Yemen country code (+967) for 9-digit local mobile numbers starting with 7
  if (digits.length === 9 && digits.startsWith('7')) {
    digits = `967${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, caption: string): string {
  const normalized = normalizeWhatsAppPhone(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(caption)}`;
}

export function validateWebhookUrl(rawUrl: string): { valid: boolean; reason?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { valid: false, reason: 'يرجى إدخال رابط البوابة أولاً' };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return { valid: false, reason: 'يجب أن يبدأ رابط البوابة الآمن بـ https://' };
    }
    return { valid: true };
  } catch {
    return { valid: false, reason: 'صيغة رابط البوابة غير صالحة' };
  }
}

export async function sendDraftViaWebhook(
  webhookUrl: string,
  draft: ReadyDraftItem,
  targetPhone: string
): Promise<{ ok: boolean; message: string }> {
  const check = validateWebhookUrl(webhookUrl);
  if (!check.valid) {
    return { ok: false, message: check.reason || 'رابط غير صالح' };
  }

  try {
    const res = await fetch(webhookUrl.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        eventTitle: draft.eventTitle,
        eventDateIso: draft.eventDateIso,
        category: draft.category,
        aspectRatio: draft.aspectRatio,
        targetPhone: normalizeWhatsAppPhone(targetPhone),
        posterText: draft.posterText,
        socialCaption: draft.socialCaption,
        sentAt: new Date().toISOString(),
      }),
    });

    if (!res.ok) {
      return {
        ok: false,
        message: `استجاب الخادم برمز ${res.status}`,
      };
    }

    return { ok: true, message: 'تم إرسال المسودة إلى البوابة الخارجية بنجاح' };
  } catch {
    return {
      ok: false,
      message: 'تعذر الوصول إلى رابط البوابة (تحقق من الاتصال أو إعدادات CORS)',
    };
  }
}

export type DeviceNotificationState = 'granted' | 'denied' | 'default' | 'unsupported';

export function getDeviceNotificationPermission(): DeviceNotificationState {
  if (typeof window === 'undefined') return 'unsupported';
  if ('Notification' in window) {
    return Notification.permission as DeviceNotificationState;
  }
  return 'unsupported';
}

export async function requestDeviceNotificationPermission(): Promise<DeviceNotificationState> {
  if (typeof window === 'undefined') return 'unsupported';
  const cap = (window as unknown as {
    Capacitor?: {
      Plugins?: {
        LocalNotifications?: {
          requestPermissions?: () => Promise<{ display?: string }>;
        };
      };
    };
  }).Capacitor;

  if (cap?.Plugins?.LocalNotifications?.requestPermissions) {
    try {
      const res = await cap.Plugins.LocalNotifications.requestPermissions();
      if (res?.display === 'granted') return 'granted';
      if (res?.display === 'denied') return 'denied';
    } catch {
      // Fallback to Web Notification API
    }
  }

  if ('Notification' in window) {
    try {
      const permission = await Notification.requestPermission();
      return permission as DeviceNotificationState;
    } catch {
      return 'denied';
    }
  }
  return 'unsupported';
}

export async function triggerDeviceNotification(title: string, body: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  const cap = (window as unknown as {
    Capacitor?: {
      Plugins?: {
        LocalNotifications?: {
          schedule?: (opts: {
            notifications: Array<{ id: number; title: string; body: string }>;
          }) => Promise<void>;
        };
      };
    };
  }).Capacitor;

  if (cap?.Plugins?.LocalNotifications?.schedule) {
    try {
      await cap.Plugins.LocalNotifications.schedule({
        notifications: [
          {
            id: Math.floor(Date.now() % 1_000_000),
            title,
            body,
          },
        ],
      });
      return true;
    } catch {
      // Fall through to Web Notification API
    }
  }

  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        dir: 'rtl',
        lang: 'ar',
      });
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

export function formatLeadTimeLabel(hours: number): string {
  if (hours >= 24 && hours % 24 === 0) {
    const days = hours / 24;
    if (days === 1) return '24 ساعة (يوم واحد)';
    if (days === 2) return '48 ساعة (يومان)';
    return `${days} أيام (${hours} ساعة)`;
  }
  return `${hours} ساعة`;
}
