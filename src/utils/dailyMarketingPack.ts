import { BrandKit, LibraryMessageItem, WordFilterRule } from '../types/studio';
import { applyWordRules } from './wordFilter';

export const APPROVED_CUSTOMER_WHATSAPP = '780555905';

export type DailyProductFocus =
  | 'all'
  | 'chilled_whole'
  | 'frozen_whole'
  | 'eggs'
  | 'fillet'
  | 'breasts'
  | 'thighs'
  | 'liver';

export interface DailyPackOptions {
  /** YYYY-MM-DD (local date) */
  dateIso: string;
  /** Optional custom heading label, e.g. "هدية اليوم" */
  customLabel: string;
  /** Product focus or 'all' for full poultry range */
  productFocus: DailyProductFocus;
  /** Optional manual variation index override */
  variantOffset?: number;
  /** Public brand kit (internal developer info is strictly excluded) */
  brand?: Partial<BrandKit>;
  /** Optional word filter rules */
  wordRules?: WordFilterRule[];
}

export interface DailyMarketingJsonItem {
  id: string;
  name: string;
  category: 'products';
  imageUrl: '';
  tags: string[];
  caption: string;
}

export interface DailyMarketingPack {
  dateIso: string;
  dateFormatted: string; // DD-MM-YYYY
  dayNameAr: string;
  labelWithDate: string; // e.g. "هدية اليوم 18-12-2026"
  customerPhone: string;
  socialPostTitle: string;
  socialPost: string;
  whatsappStoryAd: string;
  statusLine: string;
  hashtags: string[];
  jsonItem: DailyMarketingJsonItem;
  libraryMessage: LibraryMessageItem;
}

export const PRODUCT_FOCUS_OPTIONS: Array<{ id: DailyProductFocus; label: string }> = [
  { id: 'all', label: 'كل منتجات الدواجن (مبرد، مجمد، بيض، فيليه، صدور، أفخاذ، كبد)' },
  { id: 'chilled_whole', label: 'دجاج كامل مبرد' },
  { id: 'frozen_whole', label: 'دجاج كامل مجمد' },
  { id: 'eggs', label: 'بيض طازج' },
  { id: 'fillet', label: 'فيليه دجاج' },
  { id: 'breasts', label: 'صدور دجاج' },
  { id: 'thighs', label: 'أفخاذ دجاج' },
  { id: 'liver', label: 'كبد دجاج' },
];

const ARABIC_WEEKDAYS = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

/**
 * Strictly forbidden developer, engineering, ownership, and internal admin patterns.
 * None of these may ever appear in customer-facing marketing copy or exported JSON items.
 */
const FORBIDDEN_INTERNAL_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'اسم المطور', regex: /عبد\s*القاهر(?:\s+احمد|\s+أحمد)?(?:\s+علي)?(?:\s+محمد)?/gi },
  { label: 'الصفة الهندسية/المطور', regex: /(?:المهندس|مهندس\s+برمجيات|مطور\s+التطبيق|مبرمج\s+التطبيق|Developer|Software\s+Engineer)/gi },
  { label: 'رقم داخلي', regex: /(?:\+?967[-\s]?)?734[-\s]?971[-\s]?701/g },
  { label: 'رقم داخلي', regex: /(?:\+?967[-\s]?)?728[-\s]?121[-\s]?22/g },
  { label: 'بريد داخلي', regex: /abdulqaheralhag@gmail\.com/gi },
  { label: 'بيانات إدارة داخلية', regex: /(?:رقم\s+المالك|أرقام\s+المالك|الإشراف\s+الداخلي|الإدارة\s+الداخلية|لوحة\s+التحكم|مفتاح\s+API|API[_\s-]?KEY|SECRET|TOKEN)/gi },
];

export function getTodayLocalIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDate(dateIso: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((dateIso || '').trim());
  if (!match) return new Date();
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  const dt = new Date(y, m, d);
  return Number.isNaN(dt.getTime()) ? new Date() : dt;
}

export function formatDateDDMMYYYY(dateIso: string): string {
  const dt = parseLocalDate(dateIso);
  const d = String(dt.getDate()).padStart(2, '0');
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const y = dt.getFullYear();
  return `${d}-${m}-${y}`;
}

export function getArabicWeekday(dateIso: string): string {
  return ARABIC_WEEKDAYS[parseLocalDate(dateIso).getDay()] || '';
}

function daySeed(dateIso: string): number {
  const dt = parseLocalDate(dateIso);
  return Math.floor(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()) / 86_400_000);
}

/**
 * Ensures the phone number used in marketing copy is strictly a customer-facing number
 * and never one of the internal developer/admin numbers.
 */
export function resolveApprovedCustomerPhone(candidate?: string): string {
  const cleaned = (candidate || '').replace(/[^\d+]/g, '');
  if (
    !cleaned ||
    cleaned.includes('734971701') ||
    cleaned.includes('72812122')
  ) {
    return APPROVED_CUSTOMER_WHATSAPP;
  }
  return cleaned;
}

/**
 * Detects any leaked internal/developer/admin strings in marketing copy.
 */
export function findForbiddenInternalData(text: string): string[] {
  const hits: string[] = [];
  for (const rule of FORBIDDEN_INTERNAL_PATTERNS) {
    rule.regex.lastIndex = 0;
    if (rule.regex.test(text)) {
      hits.push(rule.label);
    }
  }
  return Array.from(new Set(hits));
}

/**
 * Scrubs any forbidden internal/developer/admin strings from marketing copy.
 */
export function scrubInternalMarketingData(text: string): string {
  let out = text;
  for (const rule of FORBIDDEN_INTERNAL_PATTERNS) {
    rule.regex.lastIndex = 0;
    out = out.replace(rule.regex, '');
  }
  return out
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const POST_OPENINGS = [
  'طزاجة يومية تصل إلى مائدتكم بثقة وأمان',
  'الجودة التي تستحقها عائلتكم كل يوم',
  'من مزارع الزيلعي مباشرةً إلى مطبخكم',
];

const POST_HIGHLIGHTS_ALL = [
  'نوفر لكم تشكيلة الدواجن المتكاملة بعناية فائقة وتغليف آمن: دجاج كامل مبرد ومجمد، بيض طازج، فيليه صافي، صدور، أفخاذ، وكبد طازج.',
  'اختاروا من منتجاتنا الطازجة يومياً وفق أعلى معايير النظافة والسلامة الغذائية: دجاج كامل مبرد، دجاج كامل مجمد، بيض، فيليه، صدور، أفخاذ، وكبد.',
  'كل ما تحتاجه سفرتكم من دواجن عالية الجودة في مكان واحد: دجاج كامل مبرد ومجمد، بيض مائدة طازج، فيليه، صدور، أفخاذ، وكبد منتقى بعناية.',
];

const PRODUCT_FOCUS_SNIPPETS: Record<DailyProductFocus, { title: string; body: string; tag: string }> = {
  all: {
    title: 'تشكيلة الدواجن الطازجة',
    body: POST_HIGHLIGHTS_ALL[0],
    tag: 'منتجات_الدواجن',
  },
  chilled_whole: {
    title: 'دجاج كامل مبرد طازج',
    body: 'دجاج كامل مبرد طازج يومياً، معبأ بعناية ليحافظ على نكهته الطبيعية وجودته العالية، بجانب تشكيلتنا من المجمد والبيض والفيليه والصدور والأفخاذ والكبد.',
    tag: 'دجاج_مبرد',
  },
  frozen_whole: {
    title: 'دجاج كامل مجمد بجودة مضمونة',
    body: 'دجاج كامل مجمد بتبريد سريع يحفظ الطراوة والقيمة الغذائية، مع توفر الدجاج المبرد والبيض والفيليه والصدور والأفخاذ والكبد الطازج.',
    tag: 'دجاج_مجمد',
  },
  eggs: {
    title: 'بيض مائدة طازج كل صباح',
    body: 'بيض طازج منتقى يومياً وتغليف نظيف وآمن لفطور عائلي صحي، إلى جانب الدجاج الكامل المبرد والمجمد والفيليه والصدور والأفخاذ والكبد.',
    tag: 'بيض_طازج',
  },
  fillet: {
    title: 'فيليه دجاج صافي وسهل التحضير',
    body: 'فيليه دجاج طري ومنزوع العظم وجاهز لأشهى الوصفات السريعة، مع تشكيلتنا المتكاملة من الدجاج المبرد والمجمد والبيض والصدور والأفخاذ والكبد.',
    tag: 'فيليه_دجاج',
  },
  breasts: {
    title: 'صدور دجاج غنية بالبروتين',
    body: 'صدور دجاج نقية ومناسبة للوجبات الصحية واليومية، متوفرة مع الدجاج الكامل المبرد والمجمد والبيض والفيليه والأفخاذ والكبد.',
    tag: 'صدور_دجاج',
  },
  thighs: {
    title: 'أفخاذ دجاج طرية للشوي والطبخ',
    body: 'أفخاذ دجاج منتقاة بأوزان متناسقة ومذاق شهي للطبخ والشوي، بجانب الدجاج المبرد والمجمد والبيض والفيليه والصدور والكبد.',
    tag: 'أفخاذ_دجاج',
  },
  liver: {
    title: 'كبد دجاج طازج وغني بالفوائد',
    body: 'كبد دجاج طازج ومنظف بعناية فائقة لقيمة غذائية عالية، مع كامل منتجاتنا من الدجاج المبرد والمجمد والبيض والفيليه والصدور والأفخاذ.',
    tag: 'كبد_دجاج',
  },
};

const AD_TEMPLATES = [
  (labelWithDate: string, dayNameAr: string, dateFormatted: string, focusTitle: string, phone: string) =>
    `${labelWithDate} | ${dayNameAr} ${dateFormatted}\n${focusTitle} من الزيلعي للصناعات الزراعية — طازج يومياً وبأعلى جودة.\nدجاج كامل مبرد ومجمد، بيض، فيليه، صدور، أفخاذ، وكبد.\nللطلب المباشر عبر واتساب العملاء: ${phone}`,
  (labelWithDate: string, dayNameAr: string, dateFormatted: string, focusTitle: string, phone: string) =>
    `${dayNameAr} ${dateFormatted} — ${labelWithDate}\nاطلب الآن ${focusTitle} ومنتجات الدواجن الكاملة من الزيلعي:\nمبرد • مجمد • بيض • فيليه • صدور • أفخاذ • كبد.\nتواصل معنا مباشرة: ${phone}`,
  (labelWithDate: string, dayNameAr: string, dateFormatted: string, focusTitle: string, phone: string) =>
    `${labelWithDate}\nاليوم ${dayNameAr} الموافق ${dateFormatted}، جدّد مائدتك بجودة الزيلعي للصناعات الزراعية.\nمتوفر: دجاج مبرد ومجمد، بيض، فيليه، صدور، أفخاذ، وكبد.\nخدمة العملاء والطلبات: ${phone}`,
];

const STATUS_TEMPLATES = [
  (labelWithDate: string, phone: string) =>
    `${labelWithDate}: جودة الزيلعي الطازجة يومياً — للطلب: ${phone}`,
  (labelWithDate: string, phone: string) =>
    `${labelWithDate} • دجاج وبيض طازج من الزيلعي للصناعات الزراعية • ${phone}`,
  (labelWithDate: string, phone: string) =>
    `${labelWithDate}: اختياركم اليومي الموثوق لمنتجات الدواجن الطازجة (${phone})`,
];

export function generateDailyMarketingPack(options: DailyPackOptions): DailyMarketingPack {
  const dateIso = /^\d{4}-\d{2}-\d{2}$/.test((options.dateIso || '').trim())
    ? options.dateIso.trim()
    : getTodayLocalIso();
  const dateFormatted = formatDateDDMMYYYY(dateIso);
  const dayNameAr = getArabicWeekday(dateIso);
  const customLabel = scrubInternalMarketingData((options.customLabel || '').trim() || 'هدية اليوم');
  const labelWithDate = `${customLabel} ${dateFormatted}`;
  const customerPhone = resolveApprovedCustomerPhone(options.brand?.whatsapp);

  const seed = Math.abs(daySeed(dateIso) + (options.variantOffset || 0));
  const opening = POST_OPENINGS[seed % POST_OPENINGS.length];
  const focus = PRODUCT_FOCUS_SNIPPETS[options.productFocus] || PRODUCT_FOCUS_SNIPPETS.all;
  const body =
    options.productFocus === 'all'
      ? POST_HIGHLIGHTS_ALL[seed % POST_HIGHLIGHTS_ALL.length]
      : focus.body;

  const socialPostTitle = `${labelWithDate} | ${focus.title} من الزيلعي`;

  const hashtags = Array.from(
    new Set([
      'الزيلعي_للصناعات_الزراعية',
      'الزيلعي',
      focus.tag,
      'دجاج_طازج',
      'دجاج_مبرد',
      'دجاج_مجمد',
      'بيض_طازج',
      'جودة_غذائية',
    ])
  );

  const socialTagsLine = hashtags.map((t) => `#${t}`).join(' ');
  const socialPostRaw = [
    socialPostTitle,
    '',
    `${opening} — اليوم ${dayNameAr} ${dateFormatted}.`,
    body,
    '',
    `اطلبوا الآن بكل سهولة عبر واتساب العملاء: ${customerPhone}`,
    'الزيلعي للصناعات الزراعية… طعم طازج وجودة مضمونة كل يوم.',
    '',
    socialTagsLine,
  ].join('\n');

  const whatsappStoryAdRaw = AD_TEMPLATES[seed % AD_TEMPLATES.length](
    labelWithDate,
    dayNameAr,
    dateFormatted,
    focus.title,
    customerPhone
  );

  const statusLineRaw = STATUS_TEMPLATES[seed % STATUS_TEMPLATES.length](
    labelWithDate,
    customerPhone
  );

  const rules = options.wordRules || [];
  const sanitizeOut = (value: string) =>
    scrubInternalMarketingData(rules.length > 0 ? applyWordRules(value, rules) : value);

  const socialPost = sanitizeOut(socialPostRaw);
  const whatsappStoryAd = sanitizeOut(whatsappStoryAdRaw);
  const statusLine = sanitizeOut(statusLineRaw);

  const itemId = `zailco-daily-${dateFormatted}`;
  const jsonItem: DailyMarketingJsonItem = {
    id: itemId,
    name: sanitizeOut(socialPostTitle),
    category: 'products',
    imageUrl: '',
    tags: hashtags,
    caption: sanitizeOut(
      [
        socialPost.replace(socialTagsLine, '').trim(),
        `إعلان واتساب/ستوري: ${whatsappStoryAd}`,
        `سطر حالة: ${statusLine}`,
      ].join('\n\n')
    ),
  };

  const libraryMessage: LibraryMessageItem = {
    id: itemId,
    category: 'products',
    subCategory: customLabel,
    title: jsonItem.name,
    opening: `${opening} — ${dayNameAr} ${dateFormatted}`,
    coreText: jsonItem.caption,
    closing: `للطلب عبر واتساب العملاء: ${customerPhone}`,
    hashtags,
    isFavorite: false,
    isUserAdded: true,
    createdAt: Date.now(),
  };

  return {
    dateIso,
    dateFormatted,
    dayNameAr,
    labelWithDate,
    customerPhone,
    socialPostTitle: jsonItem.name,
    socialPost,
    whatsappStoryAd,
    statusLine,
    hashtags,
    jsonItem,
    libraryMessage,
  };
}

/**
 * Formats the complete daily pack into a single copy-ready plain-text bundle.
 */
export function formatDailyPackForClipboard(
  socialPost: string,
  whatsappStoryAd: string,
  statusLine: string,
  labelWithDate: string
): string {
  return [
    `=== ${labelWithDate} ===`,
    '',
    '1) منشور (فيسبوك / إنستغرام):',
    scrubInternalMarketingData(socialPost),
    '',
    '2) إعلان (واتساب / ستوري):',
    scrubInternalMarketingData(whatsappStoryAd),
    '',
    '3) سطر حالة (Status):',
    scrubInternalMarketingData(statusLine),
  ].join('\n');
}
