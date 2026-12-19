export type CategoryKey =
  | 'friday'
  | 'yemeni_national'
  | 'religious_eid'
  | 'weddings'
  | 'condolences'
  | 'ads';

export interface BrandConfig {
  companyName: string;
  tollFree: string;
  facebook: string;
  instagram: string;
  whatsapp: string;
}

export interface LibraryItem {
  id: string;
  category: CategoryKey;
  subCategory: string;
  tone: string;
  title: string;
  text: string;
  source?: string;
  tags?: string[];
}

export interface MessagesLibrary {
  version?: string;
  updatedAt?: string;
  defaultBrand?: BrandConfig;
  openings: Partial<Record<CategoryKey, string[]>>;
  closings: Partial<Record<CategoryKey, string[]>>;
  items: LibraryItem[];
}

export interface ComposeOptions {
  category: CategoryKey;
  selectedItem?: LibraryItem | null;
  customCoreText?: string;
  includeOpening?: boolean;
  includeClosing?: boolean;
  includeBrandFooter?: boolean;
  brand?: BrandConfig;
  placeholders?: Record<string, string>;
  recentKeys?: string[];
}

export interface ComposedResult {
  posterText: string;
  socialCaption: string;
  compositionKey: string;
  sourceBadge?: string;
}

/**
 * يستبدل المتغيرات مثل {groom_name} أو {deceased_name} بالقيم المدخلة
 */
export function applyPlaceholders(
  rawText: string,
  placeholders: Record<string, string> = {}
): string {
  const fallbackLabels: Record<string, string> = {
    groom_name: 'العريس',
    bride_name: 'العروس',
    family_1: 'الأسرة الأولى',
    family_2: 'الأسرة الثانية',
    family_name: 'الفقيد الكرام',
    deceased_name: 'الفقيد',
    event_day: 'يوم الحفل',
    event_date: 'التاريخ المحدد',
    venue: 'مكان الحفل',
  };

  return rawText.replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, key: string) => {
    const val = placeholders[key]?.trim();
    if (val) return val;
    return fallbackLabels[key] ?? `[${key}]`;
  });
}

function pickSmart<T>(
  list: T[],
  keyFn: (item: T) => string,
  recentKeys: Set<string>
): T | undefined {
  if (!list.length) return undefined;
  const fresh = list.filter((item) => !recentKeys.has(keyFn(item)));
  const pool = fresh.length > 0 ? fresh : list;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx];
}

/**
 * الخوارزمية الذكية لتركيب نص التصميم والرسالة المرافقة
 */
export function composeSmartMessage(
  library: MessagesLibrary,
  options: ComposeOptions
): ComposedResult {
  const {
    category,
    selectedItem,
    customCoreText,
    includeOpening = true,
    includeClosing = true,
    includeBrandFooter = category !== 'condolences' && category !== 'weddings',
    brand,
    placeholders = {},
    recentKeys = [],
  } = options;

  const recentSet = new Set(recentKeys);
  const categoryItems = library.items.filter((i) => i.category === category);

  const baseItem =
    selectedItem ??
    pickSmart(categoryItems, (i) => `item:${i.id}`, recentSet) ??
    library.items[0];

  const coreRaw = customCoreText?.trim() || baseItem?.text || '';
  const coreText = applyPlaceholders(coreRaw, placeholders);

  const openingsList = library.openings[category] ?? [];
  const closingsList = library.closings[category] ?? [];

  const openingItem = includeOpening
    ? pickSmart(openingsList, (o) => `open:${o}`, recentSet)
    : undefined;

  const closingItem = includeClosing
    ? pickSmart(closingsList, (c) => `close:${c}`, recentSet)
    : undefined;

  const openingText = openingItem
    ? applyPlaceholders(openingItem, placeholders)
    : '';
  const closingText = closingItem
    ? applyPlaceholders(closingItem, placeholders)
    : '';

  const posterParts = [openingText, coreText, closingText].filter(Boolean);
  const posterText = posterParts.join('\n\n');

  const activeBrand = brand ?? library.defaultBrand;
  const footerLines: string[] = [];

  if (includeBrandFooter && activeBrand) {
    footerLines.push('────────────────────');
    footerLines.push(activeBrand.companyName);
    if (activeBrand.tollFree) {
      footerLines.push(`الرقم المجاني: ${activeBrand.tollFree}`);
    }
    if (activeBrand.whatsapp) {
      footerLines.push(`واتساب: ${activeBrand.whatsapp}`);
    }
    const socialHandles = [
      activeBrand.facebook ? `فيسبوك: ${activeBrand.facebook}` : '',
      activeBrand.instagram ? `إنستغرام: ${activeBrand.instagram}` : '',
    ]
      .filter(Boolean)
      .join(' | ');
    if (socialHandles) footerLines.push(socialHandles);
  }

  const sourceLine =
    baseItem?.source && category === 'friday'
      ? `(${baseItem.source})`
      : '';

  const socialCaption = [
    openingText,
    coreText,
    sourceLine,
    closingText,
    ...footerLines,
  ]
    .filter(Boolean)
    .join('\n');

  const compositionKey = `${baseItem?.id ?? 'custom'}|${openingText.slice(0, 12)}|${closingText.slice(0, 12)}`;

  return {
    posterText,
    socialCaption,
    compositionKey,
    sourceBadge: baseItem?.source,
  };
}

/**
 * ملاءمة حجم الخط تلقائيًا حسب طول النص ومساحة الإطار بالبكسل
 */
export function computeAutoFontSize(
  text: string,
  baseFontSize = 42,
  minFontSize = 22
): number {
  const length = text.trim().length;
  if (length <= 90) return baseFontSize;
  if (length <= 180) return Math.max(minFontSize, Math.round(baseFontSize * 0.82));
  if (length <= 320) return Math.max(minFontSize, Math.round(baseFontSize * 0.68));
  return minFontSize;
}

/**
 * دمج حزمة تحديث قادمة من الإنترنت مع المكتبة الحالية دون فقدان العناصر المحلية
 */
export function mergeLibraryUpdates(
  current: MessagesLibrary,
  incoming: Partial<MessagesLibrary>
): MessagesLibrary {
  const existingMap = new Map<string, LibraryItem>();
  for (const item of current.items) {
    existingMap.set(item.id, item);
  }
  for (const item of incoming.items ?? []) {
    if (item?.id) {
      existingMap.set(item.id, item);
    }
  }

  const mergedOpenings: Partial<Record<CategoryKey, string[]>> = {
    ...current.openings,
  };
  const mergedClosings: Partial<Record<CategoryKey, string[]>> = {
    ...current.closings,
  };

  (Object.keys(incoming.openings ?? {}) as CategoryKey[]).forEach((cat) => {
    const combined = Array.from(
      new Set([...(current.openings[cat] ?? []), ...(incoming.openings?.[cat] ?? [])])
    );
    mergedOpenings[cat] = combined;
  });

  (Object.keys(incoming.closings ?? {}) as CategoryKey[]).forEach((cat) => {
    const combined = Array.from(
      new Set([...(current.closings[cat] ?? []), ...(incoming.closings?.[cat] ?? [])])
    );
    mergedClosings[cat] = combined;
  });

  return {
    version: incoming.version ?? current.version,
    updatedAt: incoming.updatedAt ?? new Date().toISOString().slice(0, 10),
    defaultBrand: incoming.defaultBrand ?? current.defaultBrand,
    openings: mergedOpenings,
    closings: mergedClosings,
    items: Array.from(existingMap.values()),
  };
}
