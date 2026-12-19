import {
  BrandKit,
  CatalogProduct,
  LibraryMessageItem,
  PosterDesign,
  WordFilterRule,
  WordRule,
} from '../types/studio';

export const WORD_FILTERS_STORAGE_KEY = 'zailco_studio_word_filters_v1';
const GUARD_DEFAULTS_SEEDED_KEY = 'zailco_guard_defaults_seeded_v1';

export const DEFAULT_WORD_FILTER_RULES: WordFilterRule[] = [
  {
    id: 'wf-default-giblets',
    blocked: 'بدون أحشاء',
    replacement: '',
    enabled: false,
  },
  {
    id: 'wf-guard-prod-ads',
    blocked: 'إعلانات المنتجات',
    replacement: '',
    enabled: true,
  },
  {
    id: 'wf-guard-lib-update',
    blocked: 'تحديث المكتبة',
    replacement: '',
    enabled: true,
  },
  {
    id: 'wf-guard-updated',
    blocked: 'تم التحديث',
    replacement: '',
    enabled: true,
  },
  {
    id: 'wf-guard-trial',
    blocked: 'نسخة تجريبية',
    replacement: '',
    enabled: true,
  },
  {
    id: 'wf-guard-friday-dua',
    blocked: 'دعاء يوم الجمعة',
    replacement: '',
    enabled: true,
  },
  {
    id: 'wf-guard-draft',
    blocked: 'مسودة',
    replacement: '',
    enabled: true,
  },
  {
    id: 'wf-guard-experimental',
    blocked: 'تجريبي',
    replacement: '',
    enabled: true,
  },
];

/**
 * أنماط صارمة لحذف أي وسوم تصنيف أو حالة نظام بين أقواس مربعة أو مائلة أو عادية
 */
const SYSTEM_TAG_PATTERNS: RegExp[] = [
  /\[\s*(?:إعلانات[^\]]*|تحديث[^\]]*|دعاء[^\]]*|قالب[^\]]*|مكتبة[^\]]*|مسودة[^\]]*|تجريب[^\]]*|نسخة\s+تجريبية[^\]]*|تصنيف[^\]]*|حالة\s*النظام[^\]]*|توليد\s*الذكاء[^\]]*|draft[^\]]*|template[^\]]*|library[^\]]*|test[^\]]*)\]/gi,
  /\(\s*(?:إعلانات[^\)]*|تحديث[^\)]*|دعاء\s+يوم\s+الجمعة[^\)]*|دعاء\s+مأثور[^\)]*|قالب[^\)]*|مكتبة[^\)]*|مسودة[^\)]*|تجريب[^\)]*|نسخة\s+تجريبية[^\)]*|تم\s+التحديث[^\)]*|تصنيف[^\)]*|توليد\s*الذكاء[^\)]*)\)/gi,
  /\{\s*(?:إعلانات[^}]*|تحديث[^}]*|دعاء[^}]*|قالب[^}]*|مكتبة[^}]*|مسودة[^}]*|تجريب[^}]*|نسخة\s+تجريبية[^}]*|تصنيف[^}]*)\}/gi,
  /\/\s*(?:إعلانات(?:\s+المنتجات)?|تحديث(?:\s+المكتبة)?|دعاء\s+يوم\s+الجمعة|مسودة|تجريبي|نسخة\s+تجريبية|تم\s+التحديث)\s*\//gi,
];

function isAlreadyCoveredByRules(
  existing: WordFilterRule[],
  candidate: WordFilterRule
): boolean {
  const target = candidate.blocked.trim().toLowerCase();
  return existing.some(
    (r) => r.id === candidate.id || r.blocked.trim().toLowerCase() === target
  );
}

/**
 * يدمج قواعد الحوكمة الافتراضية للمستخدمين الحاليين مرة واحدة بدون المساس بقواعدهم المخصصة
 */
export function ensureDefaultGuardRules(existing: WordFilterRule[]): WordFilterRule[] {
  const base = Array.isArray(existing) ? [...existing] : [];
  if (typeof window === 'undefined') return base;

  try {
    const alreadySeeded = localStorage.getItem(GUARD_DEFAULTS_SEEDED_KEY) === '1';
    if (alreadySeeded) return base;

    let changed = false;
    for (const def of DEFAULT_WORD_FILTER_RULES) {
      if (!isAlreadyCoveredByRules(base, def)) {
        base.push(def);
        changed = true;
      }
    }
    localStorage.setItem(GUARD_DEFAULTS_SEEDED_KEY, '1');
    if (changed) {
      mirrorWordFilterRulesLocal(base);
    }
    return base;
  } catch {
    return base;
  }
}

export function loadWordFilterRulesSync(): WordFilterRule[] {
  if (typeof window === 'undefined') return DEFAULT_WORD_FILTER_RULES;
  try {
    const raw = localStorage.getItem(WORD_FILTERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(GUARD_DEFAULTS_SEEDED_KEY, '1');
      return DEFAULT_WORD_FILTER_RULES;
    }
    const parsed = JSON.parse(raw) as WordFilterRule[];
    return Array.isArray(parsed)
      ? ensureDefaultGuardRules(parsed)
      : DEFAULT_WORD_FILTER_RULES;
  } catch {
    return DEFAULT_WORD_FILTER_RULES;
  }
}

export function mirrorWordFilterRulesLocal(rules: WordFilterRule[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(WORD_FILTERS_STORAGE_KEY, JSON.stringify(rules));
  } catch {
    // Ignore storage warnings
  }
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeSanitizedLines(
  raw: string,
  hadRemoval: boolean,
  preserveParagraphBreaks = false
): string {
  // Remove empty bracket artifacts left behind after stripping text inside brackets
  const cleanedBrackets = raw
    .replace(/\[\s*\]/g, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\{\s*\}/g, '');

  const splitLines = cleanedBrackets.split(/\r?\n/);
  const processed: string[] = [];

  for (let i = 0; i < splitLines.length; i++) {
    const originalLine = splitLines[i];
    const line = originalLine
      .replace(/\s*\|\s*(?=\||$)/g, '')
      .replace(/^\s*\|\s*/g, '')
      .replace(/\s*·\s*(?=·|$)/g, '')
      .replace(/^\s*·\s*/g, '')
      .replace(/·\s*$/g, '')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();

    if (line.length === 0) {
      // Drop empty lines inside poster layers or any line emptied by sanitization
      if (preserveParagraphBreaks && originalLine.trim().length === 0 && !hadRemoval) {
        if (processed.length > 0 && processed[processed.length - 1] !== '') {
          processed.push('');
        }
      }
      continue;
    }

    processed.push(line);
  }

  // Never leave leading or trailing empty lines
  while (processed.length > 0 && processed[0] === '') processed.shift();
  while (processed.length > 0 && processed[processed.length - 1] === '') processed.pop();

  return processed.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export interface SanitizeTextResult {
  text: string;
  removedTags: string[];
}

/**
 * تنظيف صارم للنصوص:
 * 1) حذف وسوم التصنيف والنظام بين أقواس مربعة/مائلة/عادية تلقائياً
 * 2) تطبيق قائمة العبارات الممنوعة القابلة للتعديل في الإعدادات
 * 3) حذف الأسطر التي أصبحت فارغة بعد التنظيف ومنع ترك فراغ زائد تحت الفقرة
 */
export function sanitizeTextDetailed(
  text: string,
  rules: WordRule[] = loadWordFilterRulesSync(),
  options?: { preserveParagraphBreaks?: boolean }
): SanitizeTextResult {
  if (!text) return { text: text || '', removedTags: [] };

  let result = text;
  const removedSet = new Set<string>();

  // Step A: Bracketed system/category tags (always active regardless of user list)
  for (const pattern of SYSTEM_TAG_PATTERNS) {
    pattern.lastIndex = 0;
    result = result.replace(pattern, (match) => {
      const cleanMatch = match.trim();
      if (cleanMatch) removedSet.add(cleanMatch);
      return '';
    });
  }

  // Step B: Configurable forbidden / replacement words from Settings
  for (const rule of rules) {
    if ('enabled' in rule && (rule as WordFilterRule).enabled === false) {
      continue;
    }
    const target = rule.blocked?.trim();
    if (!target) continue;

    const escaped = escapeRegExp(target);
    // Also strip any wrapper brackets around the blocked phrase if present
    const bracketWrappedRegex = new RegExp(
      `[\\[\\(\\{/]\\s*${escaped}\\s*[\\]\\)\\}/]`,
      'gi'
    );
    result = result.replace(bracketWrappedRegex, (match) => {
      const replaceWith = rule.replacement?.trim() ?? '';
      if (!replaceWith) removedSet.add(match.trim());
      return replaceWith;
    });

    const plainRegex = new RegExp(escaped, 'gi');
    result = result.replace(plainRegex, (match) => {
      const replaceWith = rule.replacement?.trim() ?? '';
      if (!replaceWith) removedSet.add(match.trim());
      return replaceWith;
    });
  }

  const removedTags = Array.from(removedSet);
  const cleanedText = normalizeSanitizedLines(
    result,
    removedTags.length > 0,
    Boolean(options?.preserveParagraphBreaks)
  );

  return {
    text: cleanedText,
    removedTags,
  };
}

/**
 * ينظف أي نص من وسوم النظام والكلمات غير المرغوبة أو يستبدلها تلقائياً
 */
export function applyWordRules(
  text: string,
  rules: WordRule[] = loadWordFilterRulesSync(),
  options?: { preserveParagraphBreaks?: boolean }
): string {
  return sanitizeTextDetailed(text, rules, options).text;
}

export function sanitizeDesignWithReport(
  design: PosterDesign,
  rules: WordFilterRule[] = loadWordFilterRulesSync()
): { design: PosterDesign; removedTags: string[] } {
  const activeRules = rules.filter(
    (r) => r.enabled && r.blocked.trim().length > 0
  );
  const removedAll = new Set<string>();

  const cleanField = (val: string): string => {
    const res = sanitizeTextDetailed(val, activeRules);
    for (const t of res.removedTags) removedAll.add(t);
    return res.text;
  };

  const nextHeadlineText = cleanField(design.headline.text);
  const nextSubText = cleanField(design.subheadline.text);
  const nextBodyText = cleanField(design.body.text);
  const nextStripText = cleanField(design.featureStrip.text);
  const nextWeightText = cleanField(design.weightBadge.text);
  const nextWeightSubtext = cleanField(design.weightBadge.subtext);

  const sanitizedDesign: PosterDesign = {
    ...design,
    name: cleanField(design.name),
    headline: {
      ...design.headline,
      text: nextHeadlineText,
      visible: design.headline.visible && nextHeadlineText.length > 0,
    },
    subheadline: {
      ...design.subheadline,
      text: nextSubText,
      visible: design.subheadline.visible && nextSubText.length > 0,
    },
    body: {
      ...design.body,
      text: nextBodyText,
      visible: design.body.visible && nextBodyText.length > 0,
    },
    featureStrip: {
      ...design.featureStrip,
      text: nextStripText,
      visible: design.featureStrip.visible && nextStripText.length > 0,
    },
    weightBadge: {
      ...design.weightBadge,
      text: nextWeightText,
      subtext: nextWeightSubtext,
    },
    product: {
      ...design.product,
      packagingCopy: design.product.packagingCopy
        ? {
            ...design.product.packagingCopy,
            brandTitle: cleanField(design.product.packagingCopy.brandTitle),
            englishTitle: cleanField(design.product.packagingCopy.englishTitle),
            badgePrimary: cleanField(design.product.packagingCopy.badgePrimary),
            productType: cleanField(design.product.packagingCopy.productType),
            tagline: cleanField(design.product.packagingCopy.tagline),
            englishTagline: cleanField(design.product.packagingCopy.englishTagline),
            weightLabel: cleanField(design.product.packagingCopy.weightLabel),
            badge1: cleanField(design.product.packagingCopy.badge1),
            badge2: cleanField(design.product.packagingCopy.badge2),
            badge3: cleanField(design.product.packagingCopy.badge3),
          }
        : undefined,
    },
    customLayers: design.customLayers?.map((layer) =>
      layer.kind === 'text' && typeof layer.text === 'string'
        ? { ...layer, text: cleanField(layer.text) }
        : layer
    ),
  };

  return {
    design: sanitizedDesign,
    removedTags: Array.from(removedAll),
  };
}

export function applyWordRulesToDesign(
  design: PosterDesign,
  rules: WordFilterRule[] = loadWordFilterRulesSync()
): PosterDesign {
  return sanitizeDesignWithReport(design, rules).design;
}

export function sanitizeBrandKit(
  brand: BrandKit,
  rules: WordFilterRule[] = loadWordFilterRulesSync()
): { brand: BrandKit; removedTags: string[] } {
  const activeRules = rules.filter(
    (r) => r.enabled && r.blocked.trim().length > 0
  );
  const removedAll = new Set<string>();
  const cleanField = (val: string): string => {
    const res = sanitizeTextDetailed(val, activeRules);
    for (const t of res.removedTags) removedAll.add(t);
    return res.text;
  };

  return {
    brand: {
      ...brand,
      companyName: cleanField(brand.companyName),
      tollFreeLabel: cleanField(brand.tollFreeLabel),
    },
    removedTags: Array.from(removedAll),
  };
}

export function sanitizeLibraryMessage(
  item: LibraryMessageItem,
  rules: WordFilterRule[] = loadWordFilterRulesSync()
): { item: LibraryMessageItem; removedTags: string[] } {
  const activeRules = rules.filter(
    (r) => r.enabled && r.blocked.trim().length > 0
  );
  const removedAll = new Set<string>();
  const cleanField = (val: string): string => {
    const res = sanitizeTextDetailed(val, activeRules);
    for (const t of res.removedTags) removedAll.add(t);
    return res.text;
  };

  return {
    item: {
      ...item,
      title: cleanField(item.title),
      opening: cleanField(item.opening),
      coreText: cleanField(item.coreText),
      closing: cleanField(item.closing),
      attribution: item.attribution ? cleanField(item.attribution) : undefined,
    },
    removedTags: Array.from(removedAll),
  };
}

export function sanitizeCatalogProduct(
  prod: CatalogProduct,
  rules: WordFilterRule[] = loadWordFilterRulesSync()
): { product: CatalogProduct; removedTags: string[] } {
  const activeRules = rules.filter(
    (r) => r.enabled && r.blocked.trim().length > 0
  );
  const removedAll = new Set<string>();
  const cleanField = (val: string): string => {
    const res = sanitizeTextDetailed(val, activeRules);
    for (const t of res.removedTags) removedAll.add(t);
    return res.text;
  };

  return {
    product: {
      ...prod,
      name: cleanField(prod.name),
      englishName: cleanField(prod.englishName),
      defaultTagline: cleanField(prod.defaultTagline),
      badgePrimary: cleanField(prod.badgePrimary || ''),
    },
    removedTags: Array.from(removedAll),
  };
}
