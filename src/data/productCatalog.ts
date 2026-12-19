import {
  CatalogProduct,
  DEFAULT_PACKAGING_COPY,
  PosterDesign,
  ProductCategoryGroup,
  ProductPresetId,
  WordFilterRule,
} from '../types/studio';
import { applyWordRules } from '../utils/wordFilter';

export interface ProductCategoryGroupMeta {
  id: ProductCategoryGroup;
  label: string;
  shortLabel: string;
  emoji: string;
  description: string;
  categoryType: 'chicken' | 'eggs';
}

export const PRODUCT_CATEGORY_GROUPS: ProductCategoryGroupMeta[] = [
  {
    id: 'whole_chicken',
    label: 'الدجاج الكامل',
    shortLabel: 'دجاج كامل',
    emoji: '🍗',
    description: 'دجاج مجمد ومبرد كامل بعبوات أو عرض طازج خاص',
    categoryType: 'chicken',
  },
  {
    id: 'chicken_cuts',
    label: 'قطع الدجاج',
    shortLabel: 'قطع الدجاج',
    emoji: '🥩',
    description: 'صدور، فخوذ، ومسحب بعبوات القطع المخصصة لكل صنف',
    categoryType: 'chicken',
  },
  {
    id: 'minced_offal',
    label: 'المفروم والأحشاء',
    shortLabel: 'مفروم وأحشاء',
    emoji: '🥫',
    description: 'دقة دجاج مفرومة وكبدة دجاج بعبوات أسطوانية محكمة',
    categoryType: 'chicken',
  },
  {
    id: 'eggs',
    label: 'البيض الطازج',
    shortLabel: 'البيض',
    emoji: '🥚',
    description: 'بيض مزارع بلدي بأطباق 30 بيضة وسلال طازجة',
    categoryType: 'eggs',
  },
];

export const PRODUCT_PRESET_OPTIONS: Array<{
  id: ProductPresetId;
  label: string;
  shortLabel: string;
  group: ProductCategoryGroup;
}> = [
  { id: 'chicken-bag', label: 'كيس دجاج مجمد كلاسيك (أخضر/أبيض)', shortLabel: 'كيس كلاسيك', group: 'whole_chicken' },
  { id: 'chicken-gold-bag', label: 'كيس دجاج مجمد ذهبي فاخر 1500 جم', shortLabel: 'كيس ذهبي 1500g', group: 'whole_chicken' },
  { id: 'chicken-dome-bag', label: 'عبوة دجاج طازج مقوسة بنافذة', shortLabel: 'عبوة مقوسة', group: 'whole_chicken' },
  { id: 'chilled-chicken-whole', label: 'دجاج مبرد مذبوح بدون كيس', shortLabel: 'مبرد بدون كيس', group: 'whole_chicken' },
  { id: 'chicken-breasts-bag', label: 'عبوة صدور دجاج', shortLabel: 'عبوة صدور', group: 'chicken_cuts' },
  { id: 'chicken-thighs-bag', label: 'عبوة فخوذ دجاج', shortLabel: 'عبوة فخوذ', group: 'chicken_cuts' },
  { id: 'chicken-wings-bag', label: 'عبوة أجنحة دجاج طازجة', shortLabel: 'عبوة أجنحة', group: 'chicken_cuts' },
  { id: 'chicken-fillet-pack', label: 'عبوة مسحب شرائح', shortLabel: 'عبوة مسحب', group: 'chicken_cuts' },
  { id: 'chicken-cylinder', label: 'أسطوانة دقة دجاج (مفروم)', shortLabel: 'أسطوانة دقة', group: 'minced_offal' },
  { id: 'liver-cylinder', label: 'أسطوانة كبدة دجاج', shortLabel: 'أسطوانة كبدة', group: 'minced_offal' },
  { id: 'chicken-tray', label: 'طبق كبدة دجاج مغلف', shortLabel: 'طبق كبدة', group: 'minced_offal' },
  { id: 'egg-tray', label: 'طبق بيض 30 بيضة', shortLabel: 'طبق 30 بيضة', group: 'eggs' },
  { id: 'egg-bowl', label: 'سلة بيض الزيلعي', shortLabel: 'سلة بيض', group: 'eggs' },
];

export function resolveProductGroup(prod: Partial<CatalogProduct>): ProductCategoryGroup {
  if (prod.productGroup) return prod.productGroup;
  if (
    prod.categoryType === 'eggs' ||
    prod.presetId === 'egg-tray' ||
    prod.presetId === 'egg-bowl' ||
    (prod.name && /بيض/i.test(prod.name))
  ) {
    return 'eggs';
  }
  if (
    prod.presetId === 'chicken-cylinder' ||
    prod.presetId === 'liver-cylinder' ||
    prod.presetId === 'chicken-tray' ||
    (prod.name && /(دقّ?ة|دقّ?ه|مفروم|كبدة|قوانص)/i.test(prod.name))
  ) {
    return 'minced_offal';
  }
  if (
    prod.presetId === 'chicken-fillet-pack' ||
    prod.presetId === 'chicken-breasts-bag' ||
    prod.presetId === 'chicken-thighs-bag' ||
    prod.presetId === 'chicken-wings-bag' ||
    (prod.name && /(مسحب|صدور|فخوذ|فخذ|أجنحة|اجنحة|ستربس|فيليه)/i.test(prod.name))
  ) {
    return 'chicken_cuts';
  }
  return 'whole_chicken';
}

export function inferPresetAndGroupFromName(name: string): {
  productGroup: ProductCategoryGroup;
  presetId: ProductPresetId;
  categoryType: 'chicken' | 'eggs';
} {
  const n = (name || '').toLowerCase();
  if (/(سلة|بلدي.*بيض|بيض.*بلدي)/i.test(n)) {
    return { productGroup: 'eggs', presetId: 'egg-bowl', categoryType: 'eggs' };
  }
  if (/(بيض|بيضة|طبق)/i.test(n)) {
    return { productGroup: 'eggs', presetId: 'egg-tray', categoryType: 'eggs' };
  }
  if (/(طبق.*كبدة|كبدة.*طبق)/i.test(n)) {
    return { productGroup: 'minced_offal', presetId: 'chicken-tray', categoryType: 'chicken' };
  }
  if (/(كبدة|قوانص)/i.test(n)) {
    return { productGroup: 'minced_offal', presetId: 'liver-cylinder', categoryType: 'chicken' };
  }
  if (/(دقّ?ة|دقّ?ه|مفروم|برجر|كفتة|ناجتس)/i.test(n)) {
    return { productGroup: 'minced_offal', presetId: 'chicken-cylinder', categoryType: 'chicken' };
  }
  if (/(مسحب|ستربس|فيليه)/i.test(n)) {
    return { productGroup: 'chicken_cuts', presetId: 'chicken-fillet-pack', categoryType: 'chicken' };
  }
  if (/(صدر|صدور)/i.test(n)) {
    return { productGroup: 'chicken_cuts', presetId: 'chicken-breasts-bag', categoryType: 'chicken' };
  }
  if (/(أجنحة|اجنحة|جناح)/i.test(n)) {
    return { productGroup: 'chicken_cuts', presetId: 'chicken-wings-bag', categoryType: 'chicken' };
  }
  if (/(فخذ|فخوذ|أفخاذ|افخاذ|سيقان)/i.test(n)) {
    return { productGroup: 'chicken_cuts', presetId: 'chicken-thighs-bag', categoryType: 'chicken' };
  }
  if (/(ذهبي|1500)/i.test(n)) {
    return { productGroup: 'whole_chicken', presetId: 'chicken-gold-bag', categoryType: 'chicken' };
  }
  if (/(مقو|طازج\s*مغلف)/i.test(n)) {
    return { productGroup: 'whole_chicken', presetId: 'chicken-dome-bag', categoryType: 'chicken' };
  }
  if (/(مبرد)/i.test(n)) {
    return { productGroup: 'whole_chicken', presetId: 'chilled-chicken-whole', categoryType: 'chicken' };
  }
  return { productGroup: 'whole_chicken', presetId: 'chicken-bag', categoryType: 'chicken' };
}

export function getPresetShortLabel(presetId: ProductPresetId, hasCustomPhoto?: boolean): string {
  if (hasCustomPhoto) return 'صورة خاصة بالمنتج';
  return (
    PRODUCT_PRESET_OPTIONS.find((p) => p.id === presetId)?.shortLabel || 'عبوة الزيلعي'
  );
}

export function getDedicatedProductRefImage(
  prod: Pick<CatalogProduct, 'id' | 'presetId' | 'customImageUrl' | 'productGroup' | 'categoryType'>
): { url: string; label: string } | null {
  if (prod.customImageUrl) {
    return { url: prod.customImageUrl, label: 'صورة المنتج الخاصة' };
  }
  if (prod.id === 'cat-minced' || prod.presetId === 'chicken-cylinder') {
    return {
      url: '/assets/aistudio/IMG-20261113-WA0001_f79473f8.jpg',
      label: 'صورة إعلان دقة دجاج',
    };
  }
  if (
    prod.id === 'cat-golden-chicken' ||
    prod.presetId === 'chicken-gold-bag' ||
    prod.presetId === 'chicken-breasts-bag' ||
    prod.presetId === 'chicken-thighs-bag' ||
    prod.presetId === 'chicken-wings-bag'
  ) {
    return {
      url: '/assets/aistudio/IMG-20261028-WA0005_7961ecd1.jpg',
      label:
        prod.presetId === 'chicken-gold-bag'
          ? 'صورة الدجاج الذهبي والقطع'
          : 'صورة عبوات قطع الدجاج',
    };
  }
  if (
    prod.id === 'cat-fresh-dome' ||
    prod.presetId === 'chicken-dome-bag' ||
    prod.id === 'cat-liver' ||
    prod.presetId === 'liver-cylinder' ||
    prod.id === 'cat-liver-tray' ||
    prod.presetId === 'chicken-tray' ||
    prod.id === 'cat-fillet' ||
    prod.presetId === 'chicken-fillet-pack'
  ) {
    return {
      url: '/assets/aistudio/IMG_________________07042a3a.jpg',
      label: 'صورة تشكيلة عبوات الزيلعي',
    };
  }
  if (prod.id === 'cat-chilled-chicken' || prod.presetId === 'chilled-chicken-whole') {
    return {
      url: '/assets/aistudio/IMG-20261031-WA0004_af873931.jpg',
      label: 'صورة الدجاج المبرد الطازج',
    };
  }
  if (prod.id === 'cat-frozen-chicken' || prod.presetId === 'chicken-bag') {
    return {
      url: '/assets/aistudio/IMG_________________a3c355f8.jpg',
      label: 'صورة كيس الدجاج المجمد',
    };
  }
  if (prod.categoryType === 'eggs' || prod.presetId === 'egg-tray' || prod.presetId === 'egg-bowl') {
    return {
      url: '/assets/aistudio/IMG-20261214-WA0007_588565f2.jpg',
      label: 'صورة إعلان البيض الطازج',
    };
  }
  return null;
}

export function normalizeProductCatalog(items: CatalogProduct[]): CatalogProduct[] {
  const normalized: CatalogProduct[] = items.map((item) => {
    const group = resolveProductGroup(item);
    const categoryType: 'chicken' | 'eggs' = group === 'eggs' ? 'eggs' : 'chicken';
    const fallbackPreset = DEFAULT_PRODUCT_CATALOG.find((d) => d.id === item.id)?.presetId;
    const presetId: ProductPresetId =
      item.presetId && item.presetId !== 'none'
        ? item.presetId
        : fallbackPreset || inferPresetAndGroupFromName(item.name).presetId;
    return {
      ...item,
      productGroup: group,
      categoryType,
      presetId,
    };
  });

  if (normalized.length > 0) {
    const existingIds = new Set(normalized.map((p) => p.id));
    for (const defItem of DEFAULT_PRODUCT_CATALOG) {
      if (!existingIds.has(defItem.id)) {
        normalized.push(defItem);
      }
    }
  }

  return normalized;
}

export const DEFAULT_PRODUCT_CATALOG: CatalogProduct[] = [
  // 1. قسم الدجاج الكامل
  {
    id: 'cat-frozen-chicken',
    name: 'دجاج مجمد كلاسيك',
    englishName: 'Frozen Chicken',
    defaultTagline: 'دجاج مجمد فاخر مغذى نباتياً 100% بدون أحشاء',
    weights: ['800g', '900g', '1000g', '1200g'],
    presetId: 'chicken-bag',
    badgePrimary: 'بلدي 100%',
    customImageUrl: null,
    categoryType: 'chicken',
    productGroup: 'whole_chicken',
  },
  {
    id: 'cat-golden-chicken',
    name: 'دجاج مجمد ذهبي فاخر',
    englishName: 'Golden Frozen Chicken',
    defaultTagline: 'عبوة الزيلعي الذهبية الفاخرة وزن كبير للعائلة',
    weights: ['1500g', '1400g', '1600g'],
    presetId: 'chicken-gold-bag',
    badgePrimary: 'عبوة ذهبية',
    customImageUrl: null,
    categoryType: 'chicken',
    productGroup: 'whole_chicken',
  },
  {
    id: 'cat-fresh-dome',
    name: 'دجاج طازج مقوّس',
    englishName: 'Fresh Domed Whole Chicken',
    defaultTagline: 'كيس مقوّس بنافذة شفافة يظهر جودة ونظافة الدجاج',
    weights: ['1000g', '1100g', '1200g'],
    presetId: 'chicken-dome-bag',
    badgePrimary: 'طازج يومياً',
    customImageUrl: null,
    categoryType: 'chicken',
    productGroup: 'whole_chicken',
  },
  {
    id: 'cat-chilled-chicken',
    name: 'دجاج مبرد',
    englishName: 'Chilled Chicken',
    defaultTagline: 'دجاج مبرد مذبوح طازج بدون كيس جاهز للطبخ مباشرة',
    weights: ['800g', '1000g', '1200g', 'أوزان متنوعة'],
    presetId: 'chilled-chicken-whole',
    badgePrimary: 'طازج يومياً',
    customImageUrl: null,
    categoryType: 'chicken',
    productGroup: 'whole_chicken',
  },
  // 2. قسم قطع الدجاج
  {
    id: 'cat-breasts',
    name: 'صدور دجاج',
    englishName: 'Chicken Breasts',
    defaultTagline: 'صدور دجاج طرية صافية ومجمدة غنية بالبروتين الطبيعي',
    weights: ['500g', '1000g', '2000g'],
    presetId: 'chicken-breasts-bag',
    badgePrimary: 'درجة أولى',
    customImageUrl: null,
    categoryType: 'chicken',
    productGroup: 'chicken_cuts',
  },
  {
    id: 'cat-thighs',
    name: 'فخوذ دجاج',
    englishName: 'Chicken Thighs',
    defaultTagline: 'أفخاذ وفخوذ دجاج مختارة بعناية ومذاق بلدي أصيل',
    weights: ['500g', '1000g', '2000g'],
    presetId: 'chicken-thighs-bag',
    badgePrimary: 'درجة أولى',
    customImageUrl: null,
    categoryType: 'chicken',
    productGroup: 'chicken_cuts',
  },
  {
    id: 'cat-wings',
    name: 'أجنحة دجاج',
    englishName: 'Chicken Wings',
    defaultTagline: 'أجنحة دجاج طازجة ونظيفة مثالية للشوي والتتبيل السريع',
    weights: ['500g', '900g', '1000g'],
    presetId: 'chicken-wings-bag',
    badgePrimary: 'مغذي نباتياً',
    customImageUrl: null,
    categoryType: 'chicken',
    productGroup: 'chicken_cuts',
  },
  {
    id: 'cat-fillet',
    name: 'مسحب',
    englishName: 'Chicken Fillet',
    defaultTagline: 'شرائح مسحب دجاج صافية وطرية بدون عظم جاهزة للطهي',
    weights: ['500g', '1000g', '2000g'],
    presetId: 'chicken-fillet-pack',
    badgePrimary: 'صافي 100%',
    customImageUrl: null,
    categoryType: 'chicken',
    productGroup: 'chicken_cuts',
  },
  // 3. قسم المفروم والأحشاء
  {
    id: 'cat-minced',
    name: 'دقة دجاج',
    englishName: 'Minced Chicken',
    defaultTagline: 'مش دقّة وبس.. ألف فكرة وفكرة لوصفات شهية',
    weights: ['500g', '1000g'],
    presetId: 'chicken-cylinder',
    badgePrimary: 'مفروم طازج 100%',
    customImageUrl: null,
    categoryType: 'chicken',
    productGroup: 'minced_offal',
  },
  {
    id: 'cat-liver',
    name: 'كبدة دجاج (أسطوانة)',
    englishName: 'Chicken Liver Roll',
    defaultTagline: 'كبدة دجاج طازجة ونقية في عبوة أسطوانية محكمة',
    weights: ['500g', '1000g'],
    presetId: 'liver-cylinder',
    badgePrimary: 'طازج ومغذي',
    customImageUrl: null,
    categoryType: 'chicken',
    productGroup: 'minced_offal',
  },
  {
    id: 'cat-liver-tray',
    name: 'طبق كبدة دجاج',
    englishName: 'Chicken Liver Tray',
    defaultTagline: 'طبق كبدة دجاج طازجة مغلف بإحكام للطبخ السريع',
    weights: ['450g', '500g', '900g'],
    presetId: 'chicken-tray',
    badgePrimary: 'طبق محكم',
    customImageUrl: null,
    categoryType: 'chicken',
    productGroup: 'minced_offal',
  },
  // 4. قسم البيض الطازج
  {
    id: 'cat-eggs',
    name: 'طبق بيض 30 بيضة',
    englishName: 'Fresh Eggs Tray',
    defaultTagline: 'بيض مزارع بلدي طازج يومياً غني بالبروتين والفيتامينات',
    weights: ['طبق 30 بيضة', 'كرتون', 'أحجام متنوعة'],
    presetId: 'egg-tray',
    badgePrimary: 'بلدي 100%',
    customImageUrl: null,
    categoryType: 'eggs',
    productGroup: 'eggs',
  },
  {
    id: 'cat-egg-bowl',
    name: 'سلة بيض بلدي',
    englishName: 'Farm Eggs Basket',
    defaultTagline: 'بيض بلدي مختار طازج بعناية يومياً لصحة الأسرة',
    weights: ['سلة 15 بيضة', 'طبق 30 بيضة'],
    presetId: 'egg-bowl',
    badgePrimary: 'مزرعة بلدي',
    customImageUrl: null,
    categoryType: 'eggs',
    productGroup: 'eggs',
  },
];

export type DetectedProductType = 'eggs' | 'chicken';

export interface ProductSyncResult {
  productType: DetectedProductType | null;
  matchedKeyword?: string;
  matchedProduct?: CatalogProduct;
}

/**
 * يفحص النص (العنوان، النص الرئيسي، أو محتوى الرسالة) ويكتشف ما إذا كان يتحدث عن بيض أو دجاج
 */
export function detectProductTypeFromText(
  text: string,
  catalog: CatalogProduct[] = DEFAULT_PRODUCT_CATALOG
): ProductSyncResult {
  if (!text || typeof text !== 'string') {
    return { productType: null };
  }

  const normalized = text.toLowerCase();

  // كلمات البيض
  const eggRegex = /(بيض|بيضة|بيضات|أومليت|اومليت|صفار|بياض|طبق\s*بيض|كرتون\s*بيض|\beggs?\b)/i;
  const isEgg = eggRegex.test(normalized);

  // كلمات قطع وأنواع الدجاج
  const mincedRegex = /(دقّ?ة|دقّ?ه|مفروم|دقة\s*دجاج|مفروم\s*دجاج|minced)/i;
  const breastsRegex = /(صدور|صدر\s*دجاج|صدور\s*دجاج|breasts?)/i;
  const thighsRegex = /(فخوذ|فخذ|أفخاذ|افخاذ|drumstick|thighs?)/i;
  const wingsRegex = /(أجنحة|اجنحة|جناح|wings?)/i;
  const filletRegex = /(مسحب|ستربس|فيليه|fillet|tenders?)/i;
  const liverTrayRegex = /(طبق\s*كبدة|كبدة\s*طبق)/i;
  const liverRegex = /(كبدة|قوانص|liver)/i;
  const goldenRegex = /(ذهبي|الذهبي|1500)/i;
  const chilledRegex = /(مبرد|طازج\s*مبرد|chilled)/i;
  const frozenRegex = /(مجمد|دجاج\s*مجمد|دجاج\s*كامل|تجميد|frozen)/i;
  const generalChickenRegex = /(دجاج|دجاجة|فروج|دواجن|شاورما\s*دجاج|\bchicken\b|\bpoultry\b)/i;

  const isChicken =
    generalChickenRegex.test(normalized) ||
    mincedRegex.test(normalized) ||
    breastsRegex.test(normalized) ||
    thighsRegex.test(normalized) ||
    wingsRegex.test(normalized) ||
    filletRegex.test(normalized) ||
    liverRegex.test(normalized) ||
    goldenRegex.test(normalized) ||
    chilledRegex.test(normalized) ||
    (frozenRegex.test(normalized) && !isEgg);

  if (isEgg && !isChicken) {
    const isBowl = /(سلة)/i.test(normalized);
    const eggProduct = isBowl
      ? catalog.find((p) => p.id === 'cat-egg-bowl' || p.presetId === 'egg-bowl')
      : catalog.find((p) => p.id === 'cat-eggs' || p.categoryType === 'eggs');
    return {
      productType: 'eggs',
      matchedKeyword: 'بيض',
      matchedProduct: eggProduct || catalog.find((p) => p.categoryType === 'eggs'),
    };
  }

  if (isChicken && !isEgg) {
    let matchedProduct: CatalogProduct | undefined;
    let kw = 'دجاج';

    if (mincedRegex.test(normalized)) {
      matchedProduct = catalog.find((p) => p.id === 'cat-minced' || p.name.includes('مفروم') || p.name.includes('دقة'));
      kw = 'مفروم';
    } else if (breastsRegex.test(normalized)) {
      matchedProduct = catalog.find((p) => p.id === 'cat-breasts' || p.name.includes('صدور'));
      kw = 'صدور';
    } else if (wingsRegex.test(normalized)) {
      matchedProduct = catalog.find((p) => p.id === 'cat-wings' || p.name.includes('أجنحة'));
      kw = 'أجنحة';
    } else if (thighsRegex.test(normalized)) {
      matchedProduct = catalog.find((p) => p.id === 'cat-thighs' || p.name.includes('فخوذ'));
      kw = 'فخوذ';
    } else if (filletRegex.test(normalized)) {
      matchedProduct = catalog.find((p) => p.id === 'cat-fillet' || p.name.includes('مسحب'));
      kw = 'مسحب';
    } else if (liverTrayRegex.test(normalized)) {
      matchedProduct = catalog.find((p) => p.id === 'cat-liver-tray' || p.presetId === 'chicken-tray');
      kw = 'طبق كبدة';
    } else if (liverRegex.test(normalized)) {
      matchedProduct = catalog.find((p) => p.id === 'cat-liver' || p.name.includes('كبدة'));
      kw = 'كبدة';
    } else if (goldenRegex.test(normalized)) {
      matchedProduct = catalog.find((p) => p.id === 'cat-golden-chicken' || p.presetId === 'chicken-gold-bag');
      kw = 'ذهبي';
    } else if (chilledRegex.test(normalized)) {
      matchedProduct = catalog.find((p) => p.id === 'cat-chilled-chicken' || p.name.includes('مبرد'));
      kw = 'مبرد';
    } else {
      matchedProduct = catalog.find((p) => p.id === 'cat-frozen-chicken' || p.categoryType === 'chicken');
      kw = 'مجمد';
    }

    return {
      productType: 'chicken',
      matchedKeyword: kw,
      matchedProduct: matchedProduct || catalog.find((p) => p.categoryType === 'chicken'),
    };
  }

  if (isEgg && isChicken) {
    // في حال ورود الاثنين معاً، يتم الاعتماد على أيهما ورد أولاً في النص
    const eggIndex = normalized.search(eggRegex);
    const chickenIndex = normalized.search(generalChickenRegex);
    if (eggIndex >= 0 && (chickenIndex < 0 || eggIndex < chickenIndex)) {
      return {
        productType: 'eggs',
        matchedKeyword: 'بيض',
        matchedProduct: catalog.find((p) => p.categoryType === 'eggs'),
      };
    } else {
      return {
        productType: 'chicken',
        matchedKeyword: 'دجاج',
        matchedProduct: catalog.find((p) => p.categoryType === 'chicken'),
      };
    }
  }

  return { productType: null };
}

/**
 * التنسيق الذكي الشامل بين النص وصورة المنتج وبيانات العبوة:
 * عندما يكون النص يتكلم عن بيض تتحول الصورة للبيض والوزن للطبق
 * وعندما يتكلم عن دجاج تتحول الصورة لعبوة الدجاج المناسبة والوزن الصافي
 */
export function syncDesignWithText(
  design: PosterDesign,
  fullText: string,
  catalog: CatalogProduct[] = DEFAULT_PRODUCT_CATALOG,
  wordRules: WordFilterRule[] = [],
  options?: {
    force?: boolean;
    preserveCustomImage?: boolean;
  }
): PosterDesign {
  // يطبّق التنسيق في نمط المنتجات أو عند ظهور طبقة المنتج
  if (design.mode !== 'products' && !design.product.visible && !options?.force) {
    return design;
  }

  const sync = detectProductTypeFromText(fullText, catalog);
  if (!sync.productType) {
    return design;
  }

  const prevCopy = design.product.packagingCopy ?? DEFAULT_PACKAGING_COPY;

  // 1. في حالة البيض
  if (sync.productType === 'eggs') {
    const defaultEggWeight = 'طبق 30 بيضة';
    const currentWeight = design.weightBadge.text;
    const isEggWeight =
      currentWeight.includes('بيضة') ||
      currentWeight.includes('طبق') ||
      currentWeight.includes('كرتون');
    const eggWeight = isEggWeight ? currentWeight : defaultEggWeight;

    // إزالة صورة الدجاج إذا كانت محملة كصورة مخصصة غير متطابقة
    let nextCustomUrl = design.product.customUrl;
    if (nextCustomUrl && !options?.preserveCustomImage) {
      if (
        nextCustomUrl.includes('IMG-20261123') ||
        nextCustomUrl.includes('IMG-20261206') ||
        nextCustomUrl.includes('IMG-20261113') ||
        nextCustomUrl.includes('IMG-20261028') ||
        nextCustomUrl.toLowerCase().includes('chicken')
      ) {
        nextCustomUrl = null;
      }
    }

    const eggProd = sync.matchedProduct || catalog.find((p) => p.categoryType === 'eggs');
    const eggPreset = eggProd?.presetId && eggProd.presetId !== 'none' ? eggProd.presetId : 'egg-tray';

    return {
      ...design,
      weightBadge: {
        ...design.weightBadge,
        visible: true,
        text: eggWeight,
        subtext: 'العبوة المتوفرة',
      },
      product: {
        ...design.product,
        visible: true,
        presetId: eggPreset,
        customUrl: nextCustomUrl,
        packagingCopy: {
          ...prevCopy,
          enabled: true,
          productType: 'بيض مزارع بلدي · Fresh Farm Eggs',
          tagline: 'بيض طازج ومفروز بعناية يومياً',
          englishTagline: 'Fresh Farm Eggs',
          weightLabel: eggWeight,
          badgePrimary: 'بلدي 100%',
          badge1: 'طبيعي 100%',
          badge2: 'درجة أولى',
          badge3: 'طازج يومياً',
        },
      },
    };
  }

  // 2. في حالة الدجاج ومشتقاته
  if (sync.productType === 'chicken') {
    const prod =
      sync.matchedProduct ||
      catalog.find((p) => p.categoryType === 'chicken') ||
      DEFAULT_PRODUCT_CATALOG[0];

    const cleanName = applyWordRules(prod.name, wordRules);
    const cleanTagline = applyWordRules(prod.defaultTagline, wordRules);
    const cleanBadgePrimary = applyWordRules(prod.badgePrimary || 'بلدي 100%', wordRules);

    // إذا كان الوزن الحالي يخص البيض (طبق بيض)، يتم ضبطه لوزن الدجاج الافتراضي
    const isEggWeight =
      design.weightBadge.text.includes('بيضة') ||
      design.weightBadge.text.includes('طبق') ||
      design.weightBadge.text.includes('كرتون');

    const chickenWeight = isEggWeight
      ? prod.weights[0] || '1000g'
      : design.weightBadge.text || '1000g';

    // إزالة صورة البيض إذا كانت مخصصة
    let nextCustomUrl = design.product.customUrl;
    if (nextCustomUrl && !options?.preserveCustomImage) {
      if (
        nextCustomUrl.includes('IMG-20261214') ||
        nextCustomUrl.toLowerCase().includes('egg')
      ) {
        nextCustomUrl = null;
      }
    }

    const isFrozenDefault = prod.id === 'cat-frozen-chicken';
    const bagTaglineAr = isFrozenDefault ? 'دجاج مجمد بدون أحشاء' : cleanTagline;
    const bagTaglineEn = isFrozenDefault ? 'Whole chicken without giblets' : prod.englishName;

    return {
      ...design,
      weightBadge: {
        ...design.weightBadge,
        visible: true,
        text: chickenWeight,
        subtext: 'الوزن الصافي',
      },
      product: {
        ...design.product,
        visible: true,
        presetId: prod.presetId || 'chicken-bag',
        customUrl: nextCustomUrl,
        packagingCopy: {
          ...prevCopy,
          enabled: true,
          brandTitle: 'الزيلعي',
          englishTitle: 'Zailai',
          productType:
            prod.id === 'cat-minced'
              ? 'مفروم دجاج طازج'
              : `${cleanName} · ${prod.englishName}`,
          tagline: prod.id === 'cat-minced' ? 'مجمد' : bagTaglineAr,
          englishTagline: bagTaglineEn,
          weightLabel: chickenWeight,
          badgePrimary: cleanBadgePrimary,
          badge1: 'مغذي نباتياً',
          badge2: 'درجة أولى',
          badge3: 'مذبوح باليد',
        },
      },
    };
  }

  return design;
}

export function applyCatalogProductToDesign(
  design: PosterDesign,
  product: CatalogProduct,
  selectedWeight: string,
  wordRules: WordFilterRule[] = [],
  options?: { preserveProductPhoto?: boolean }
): PosterDesign {
  const cleanName = applyWordRules(product.name, wordRules);
  const cleanWeight = applyWordRules(selectedWeight || product.weights[0] || '1000g', wordRules);
  const cleanTagline = applyWordRules(product.defaultTagline, wordRules);
  const cleanBadgePrimary = applyWordRules(product.badgePrimary || 'بلدي 100%', wordRules);

  const prevCopy = design.product.packagingCopy ?? DEFAULT_PACKAGING_COPY;
  const weightSubtext = /\d+\s*(g|kg|جم|كجم)/i.test(cleanWeight) ? 'الوزن الصافي' : 'العبوة المتوفرة';
  
  // تحقق ما إذا كان هناك تبديل بين تصنيفي البيض والدجاج، وفي هذه الحالة يتم تصفير الصورة المخصصة
  const isCurrentlyEggPreset =
    design.product.presetId === 'egg-bowl' || design.product.presetId === 'egg-tray';
  const isSwitchingCategory =
    (product.categoryType === 'eggs' && !isCurrentlyEggPreset) ||
    (product.categoryType === 'chicken' && isCurrentlyEggPreset);

  const keepExistingCustom = Boolean(
    !isSwitchingCategory && options?.preserveProductPhoto && design.product.customUrl
  );

  return {
    ...design,
    headline: {
      ...design.headline,
      visible: true,
      text: applyWordRules(`${cleanName} الزيلعي`, wordRules),
    },
    subheadline: {
      ...design.subheadline,
      visible: true,
      text: cleanTagline,
    },
    body: {
      ...design.body,
      visible: true,
      text: applyWordRules(
        product.categoryType === 'eggs'
          ? `${cleanName} (${cleanWeight}) — ${cleanTagline}. إنتاج يومي طازج وفرز آلي دقيق غني بالبروتين الطبيعي لصحة الأسرة.`
          : `${cleanName} (${cleanWeight}) — ${cleanTagline}. جودة غذائية موثوقة ومذاق طازج يلبي احتياجات الأسرة اليمنية يومياً.`,
        wordRules
      ),
    },
    featureStrip: {
      ...design.featureStrip,
      visible: true,
      text: applyWordRules(
        product.categoryType === 'eggs'
          ? `${cleanBadgePrimary}  |  ${cleanWeight}  |  إنتاج وفرز يومي طازج`
          : `${cleanBadgePrimary}  |  ${cleanWeight}  |  توزيع طازج يومياً`,
        wordRules
      ),
    },
    weightBadge: {
      ...design.weightBadge,
      visible: true,
      text: cleanWeight,
      subtext: weightSubtext,
    },
    product: {
      ...design.product,
      visible: true,
      presetId: keepExistingCustom
        ? design.product.presetId
        : product.customImageUrl
          ? 'custom'
          : product.presetId,
      customUrl: keepExistingCustom
        ? design.product.customUrl
        : product.customImageUrl
          ? product.customImageUrl
          : null,
      originalUrl: keepExistingCustom
        ? design.product.originalUrl
        : product.customImageUrl
          ? product.customImageUrl
          : null,
      packagingCopy: {
        ...prevCopy,
        enabled: true,
        brandTitle: 'الزيلعي',
        englishTitle: 'Zailai',
        badgePrimary: cleanBadgePrimary,
        productType:
          product.id === 'cat-frozen-chicken'
            ? 'دجاج مجمّد · Frozen Chicken'
            : product.id === 'cat-minced'
              ? 'مفروم دجاج طازج'
              : `${cleanName} · ${product.englishName}`,
        tagline:
          product.id === 'cat-frozen-chicken'
            ? applyWordRules('دجاج مجمد بدون أحشاء', wordRules)
            : product.id === 'cat-minced'
              ? 'مجمد'
              : cleanTagline,
        englishTagline:
          product.id === 'cat-frozen-chicken'
            ? 'Whole chicken without giblets'
            : product.englishName,
        weightLabel: cleanWeight,
        badge1: 'مغذي نباتياً',
        badge2: 'درجة أولى',
        badge3: 'مذبوح باليد',
      },
    },
  };
}
