import {
  buildSocialCaption,
  composeSmartAlgorithmicMessage,
  interpolatePlaceholders,
} from '../data/offlineLibrary';
import {
  applyCatalogProductToDesign,
  DEFAULT_PRODUCT_CATALOG,
} from '../data/productCatalog';
import { POSTER_TEMPLATES } from '../data/templates';
import {
  AspectRatioId,
  BrandKit,
  CatalogProduct,
  DynamicContext,
  LibraryMessageItem,
  LibraryPools,
  ReadyDraftItem,
  ScenePresetId,
  StudioMode,
  WordFilterRule,
} from '../types/studio';
import {
  loadLibraryMessages,
  loadLibraryPools,
  saveLibraryMessage,
  saveLibraryPools,
  syncLibraryFromRemote,
} from './storage';
import { applyWordRules, loadWordFilterRulesSync } from './wordFilter';

const DAILY_GIFT_DATE_KEY = 'zailco_daily_gift_date_v1';
const DAILY_GIFT_COLLECTION_KEY = 'zailco_daily_gift_pack_v1';
const DAILY_ONLINE_ENRICH_DATE_KEY = 'zailco_daily_online_enrich_date_v1';
const DAILY_ONLINE_COOLDOWN_KEY = 'zailco_daily_online_cooldown_until_v1';

let enrichInFlight: Promise<{
  addedCount: number;
  usedGemini: boolean;
  sourceLabel: string;
}> | null = null;

export interface DailyGiftCollection {
  dateKey: string;
  generatedAt: number;
  enrichedOnline: boolean;
  heroDraftId: string;
  items: ReadyDraftItem[];
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashDaySeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

interface LuxuryCopyVariant {
  styleTier: 'فاخر' | 'إعلاني' | 'تسويقي';
  headlinePrefix: string;
  subheadline: string;
  bodyPattern: (prodName: string, weight: string, companyName: string) => string;
  closing: string;
}

const PRODUCT_SELF_INTELLIGENCE_VARIANTS: LuxuryCopyVariant[] = [
  {
    styleTier: 'فاخر',
    headlinePrefix: 'فخامة الاختيار',
    subheadline: 'معايير ذهبية وجودة مزارع يمنية موثوقة',
    bodyPattern: (name, weight, company) =>
      `نرتقي بمائدتكم كل يوم مع ${name} (${weight}) من ${company}؛ نقاء طبيعي، تغذية نباتية متكاملة، ومذاق أصيل يجمع العائلة على الثقة والجودة.`,
    closing: 'الزيلعي · علامة الفخامة والريادة في كل وجبة',
  },
  {
    styleTier: 'إعلاني',
    headlinePrefix: 'طزاجة لا تُضاهى',
    subheadline: 'من مزارعنا مباشرة إلى مائدتك بأعلى معايير الأمان',
    bodyPattern: (name, weight, _company) =>
      `اطلب الآن ${name} (${weight}) المختار بعناية فائقة وبتغليف صحي محكم يحفظ القيمة الغذائية الكاملة والنكهة الطازجة في كل وصفة.`,
    closing: 'متوفر لدى فروعنا ونقاط البيع المعتمدة · اطلبه الآن',
  },
  {
    styleTier: 'تسويقي',
    headlinePrefix: 'اختيار الشيف الأول',
    subheadline: 'طعم غني، نظافة تامة، وسهولة فائقة في التحضير',
    bodyPattern: (name, weight, _company) =>
      `اجعل أطباق اليوم أكثر تميزاً مع ${name} (${weight})؛ قوام طري وجودة مضمونة تناسب ولائمكم الفاخرة ووجبات الأسرة اليومية.`,
    closing: 'جودة بلدية 100% · طازج يومياً وبثقة عائلتك',
  },
  {
    styleTier: 'فاخر',
    headlinePrefix: 'درجة أولى بامتياز',
    subheadline: 'رعاية بيطرية متكاملة وإنتاج يومي فائق العناية',
    bodyPattern: (name, weight, company) =>
      `${name} (${weight}) بإشراف ${company} يجسد التزامنا بالتميز الغذائي، من المزرعة الحديثة حتى لحظة التقديم بأرقى صورة.`,
    closing: 'ثقة الأجيال وجودة لا تقبل المساومة',
  },
];

const LUXURY_ONLINE_EXPANSION_BANK: Array<{
  id: string;
  category: StudioMode;
  subCategory: string;
  title: string;
  opening: string;
  coreText: string;
  closing: string;
  hashtags: string[];
}> = [
  {
    id: 'lux-prod-royal-gold',
    category: 'products',
    subCategory: 'عبارات فاخرة وإعلانية',
    title: 'قمة النقاء والجودة الذهبية',
    opening: 'تميّز استثنائي لمائدة تليق بعائلتك',
    coreText:
      'نختار لكم نخبة منتجات الزيلعي الطازجة والمجمدة بمعايير عالمية وتغذية نباتية صافية لتصل إليكم بأبهى جودة ونكهة أصيلة.',
    closing: 'الزيلعي.. عنوان الفخامة الغذائية والريادة اليمنية',
    hashtags: ['#الزيلعي', '#جودة_فاخرة', '#طازج_يوميا'],
  },
  {
    id: 'lux-prod-chef-campaign',
    category: 'products',
    subCategory: 'عبارات تسويقية وإعلانية',
    title: 'وصفة كل يوم بطعم لا يُنسى',
    opening: 'طزاجة متجددة ونظافة بمعايير التميز',
    coreText:
      'مع تشكيلة الزيلعي الكاملة من الدجاج والقطع والمفروم والبيض البلدي، ابدأ يومك بثقة ومذاق يرضي جميع الأذواق.',
    closing: 'جودة تلمسها في كل عبوة · 8000323',
    hashtags: ['#عروض_الزيلعي', '#دجاج_بلدي', '#تسوق_بثقة'],
  },
  {
    id: 'lux-fri-serenity',
    category: 'friday',
    subCategory: 'عبارات جمعة فاخرة',
    title: 'نفحات جمعة مباركة راقية',
    opening: 'جمعة عامرة بالسكينة والفضل',
    coreText:
      'أسعد الله جمعتكم بنور الطاعة، وأفاض عليكم من بركات الرزق الحلال والرضا والعافية، وتقبل منكم صالح الأعمال.',
    closing: 'جمعة طيبة مباركة من أسرة شركة الزيلعي',
    hashtags: ['#جمعة_مباركة', '#نفحات_الجمعة', '#الزيلعي'],
  },
  {
    id: 'lux-eid-royal',
    category: 'eids',
    subCategory: 'تهاني أعياد فاخرة',
    title: 'تهنئة عيد بهيجة رفيعة المقام',
    opening: 'أطيب التهاني وأسمى التبريكات',
    coreText:
      'تتقدم شركة الزيلعي للصناعات الزراعية المتنوعة بأحر التهاني القلبية بمناسبة العيد المبارك، سائلين الله أن يعيده عليكم بالخير واليمن والبركات.',
    closing: 'كل عام وأنتم وعائلاتكم بخير وسرور',
    hashtags: ['#عيد_مبارك', '#تهنئة_رسمية', '#الزيلعي'],
  },
  {
    id: 'lux-yem-prestige',
    category: 'yemen_national',
    subCategory: 'تهاني وطنية فاخرة',
    title: 'فخر الانتماء وبناء المستقبل',
    opening: 'كل عام ووطننا اليمني بألف خير',
    coreText:
      'نجدد العهد في المناسبات الوطنية المجيدة على البناء والعطاء وخدمة مجتمعنا اليمني الأصيل بأعلى معايير الجودة والإخلاص.',
    closing: 'دام اليمن عزيزاً آمناً مزدهراً',
    hashtags: ['#اليمن', '#مناسبة_وطنية', '#الزيلعي'],
  },
  {
    id: 'lux-wed-royal',
    category: 'weddings',
    subCategory: 'تهاني أعراس ملكية',
    title: 'أفراح عامرة بالود والبهجة',
    opening: 'ألف مبروك مع أرقى التمنيات',
    coreText:
      'بارك الله للعروسين وبارك عليهما وجمع بينهما في خير، وأدام الله في دياركم الأفراح والمسرات والليالي السعيدة.',
    closing: 'دامت دياركم عامرة بالمسرات والأفراح',
    hashtags: ['#أفراح', '#زفاف_سعيد', '#تهنئة_زفاف'],
  },
];

function getBestAspectRatioForMode(mode: StudioMode, dayIndex: number): AspectRatioId {
  if (mode === 'friday' || mode === 'eids') return 'story';
  if (mode === 'weddings' || mode === 'yemen_national') return 'portrait';
  return dayIndex % 2 === 0 ? 'square' : 'portrait';
}

function pickProductTemplate(prod: CatalogProduct): {
  templateId: string;
  scenePreset: ScenePresetId;
} {
  if (prod.categoryType === 'eggs') {
    const eggsTpl = POSTER_TEMPLATES.find((t) => t.id === 'prod-fresh-eggs') || POSTER_TEMPLATES[0];
    return { templateId: eggsTpl.id, scenePreset: eggsTpl.design.background.presetScene };
  }
  if (prod.presetId === 'chicken-cylinder') {
    const mincedTpl = POSTER_TEMPLATES.find((t) => t.id === 'prod-minced-duqqa') || POSTER_TEMPLATES[0];
    return { templateId: mincedTpl.id, scenePreset: mincedTpl.design.background.presetScene };
  }
  if (prod.presetId === 'chicken-gold-bag' || prod.presetId === 'chicken-breasts-bag' || prod.presetId === 'chicken-thighs-bag' || prod.presetId === 'chicken-wings-bag') {
    const cutsTpl = POSTER_TEMPLATES.find((t) => t.id === 'prod-chicken-cuts') || POSTER_TEMPLATES[0];
    return { templateId: cutsTpl.id, scenePreset: cutsTpl.design.background.presetScene };
  }
  const wholeTpl =
    POSTER_TEMPLATES.find((t) => t.id === 'prod-frozen-chicken') ||
    POSTER_TEMPLATES.find((t) => t.mode === 'products') ||
    POSTER_TEMPLATES[0];
  return { templateId: wholeTpl.id, scenePreset: wholeTpl.design.background.presetScene };
}

export function loadDailyGiftCollectionSync(): DailyGiftCollection | null {
  try {
    const raw = localStorage.getItem(DAILY_GIFT_COLLECTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DailyGiftCollection;
    if (!parsed?.dateKey || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDailyGiftCollectionSync(collection: DailyGiftCollection): void {
  try {
    localStorage.setItem(DAILY_GIFT_COLLECTION_KEY, JSON.stringify(collection));
    localStorage.setItem(DAILY_GIFT_DATE_KEY, collection.dateKey);
  } catch {
    // Ignore storage quota issues
  }
}

export function buildDailyGiftCollection(params: {
  now?: Date;
  library: LibraryMessageItem[];
  libraryPools?: LibraryPools;
  catalog?: CatalogProduct[];
  context: DynamicContext;
  brand: BrandKit;
  wordRules?: WordFilterRule[];
  enrichedOnline?: boolean;
}): { collection: DailyGiftCollection; heroDraft: ReadyDraftItem } {
  const now = params.now ?? new Date();
  const dateKey = getLocalDateKey(now);
  const seed = hashDaySeed(dateKey);
  const wordRules = params.wordRules ?? loadWordFilterRulesSync();
  const catalog = params.catalog && params.catalog.length > 0 ? params.catalog : DEFAULT_PRODUCT_CATALOG;
  const items: ReadyDraftItem[] = [];

  // 1. Auto-design gift for EVERY product in the catalog
  catalog.forEach((prod, idx) => {
    const variant =
      PRODUCT_SELF_INTELLIGENCE_VARIANTS[(seed + idx) % PRODUCT_SELF_INTELLIGENCE_VARIANTS.length];
    const weight = prod.weights[seed % Math.max(1, prod.weights.length)] || prod.weights[0] || '1000g';
    const { templateId, scenePreset } = pickProductTemplate(prod);

    // Check if online luxury library items exist for products to blend into body
    const productLibItems = params.library.filter((l) => l.category === 'products');
    const pickedLib =
      productLibItems.length > 0
        ? productLibItems[(seed + idx) % productLibItems.length]
        : null;

    const headline = applyWordRules(
      `${prod.name} · ${variant.headlinePrefix}`,
      wordRules
    );
    const subheadline = applyWordRules(
      pickedLib?.opening ? `${pickedLib.opening}` : variant.subheadline,
      wordRules
    );
    const body = applyWordRules(
      idx % 2 === 0 || !pickedLib
        ? variant.bodyPattern(prod.name, weight, params.brand.companyName)
        : `${prod.name} (${weight}) — ${interpolatePlaceholders(pickedLib.coreText, params.context, params.brand)}`,
      wordRules
    );
    const featureStrip = applyWordRules(
      `${prod.badgePrimary || 'بلدي 100%'}  |  ${weight}  |  ${variant.closing}`,
      wordRules
    );

    const dummyTpl = POSTER_TEMPLATES.find((t) => t.id === templateId) || POSTER_TEMPLATES[0];
    // Ensure product metadata compatibility
    void applyCatalogProductToDesign;
    void dummyTpl;

    const socialCaption = buildSocialCaption({
      mode: 'products',
      headline,
      subheadline,
      body,
      featureStrip,
      brand: params.brand,
      includeBrandBlock: true,
      wordRules,
    });

    items.push({
      id: `daily_gift_${dateKey}_prod_${prod.id}`,
      ruleId: 'autonomous_daily_gift',
      eventKey: `daily_${dateKey}_prod_${prod.id}`,
      eventTitle: applyWordRules(`🎁 هدية اليوم · ${prod.name}`, wordRules),
      eventDateIso: now.toISOString(),
      category: 'products',
      templateId,
      aspectRatio: getBestAspectRatioForMode('products', seed + idx),
      scenePreset,
      posterText: { headline, subheadline, body, featureStrip },
      socialCaption,
      status: 'ready',
      createdAt: now.getTime(),
      sentTo: [],
      isNewUnread: true,
      isDailyGift: true,
      styleToneLabel: variant.styleTier,
      productCatalogId: prod.id,
      productPresetId: prod.presetId,
      productWeight: weight,
      productCustomImageUrl: prod.customImageUrl,
    });
  });

  // 2. Auto-design gift for EVERY other Studio category (friday, yemen_national, eids, weddings, condolences)
  const occasionModes: Array<{ mode: StudioMode; label: string; tone: 'فاخر' | 'إعلاني' | 'تسويقي' }> = [
    { mode: 'friday', label: 'بطاقة الجمعة الروحانية', tone: 'فاخر' },
    { mode: 'yemen_national', label: 'تصميم المناسبة الوطنية', tone: 'فاخر' },
    { mode: 'eids', label: 'بطاقة التهنئة الفاخرة للأعياد', tone: 'إعلاني' },
    { mode: 'weddings', label: 'تصميم دعوة وتهنئة الأفراح', tone: 'فاخر' },
    { mode: 'condolences', label: 'بطاقة المواساة والتعزية الوقورة', tone: 'فاخر' },
  ];

  occasionModes.forEach((entry, idx) => {
    const modeTemplates = POSTER_TEMPLATES.filter((t) => t.mode === entry.mode);
    const photoPreferred = modeTemplates.filter((t) =>
      t.design.background.presetScene.startsWith('photo-')
    );
    const candidateTemplates =
      photoPreferred.length > 0 ? photoPreferred : modeTemplates;
    const tpl =
      candidateTemplates.length > 0
        ? candidateTemplates[(seed + idx) % candidateTemplates.length]
        : POSTER_TEMPLATES[0];

    const composed = composeSmartAlgorithmicMessage({
      mode: entry.mode,
      library: params.library,
      context: params.context,
      brand: params.brand,
      extraPools: params.libraryPools,
      wordRules,
    });

    const socialCaption = buildSocialCaption({
      mode: entry.mode,
      headline: composed.headline,
      subheadline: composed.subheadline,
      body: composed.body,
      featureStrip: composed.featureStrip || undefined,
      brand: params.brand,
      includeBrandBlock: entry.mode !== 'condolences' && entry.mode !== 'weddings',
      wordRules,
    });

    items.push({
      id: `daily_gift_${dateKey}_cat_${entry.mode}`,
      ruleId: 'autonomous_daily_gift',
      eventKey: `daily_${dateKey}_cat_${entry.mode}`,
      eventTitle: applyWordRules(`🎁 هدية اليوم · ${entry.label}`, wordRules),
      eventDateIso: now.toISOString(),
      category: entry.mode,
      templateId: tpl.id,
      aspectRatio: getBestAspectRatioForMode(entry.mode, seed + idx),
      scenePreset: tpl.design.background.presetScene,
      posterText: {
        headline: composed.headline,
        subheadline: composed.subheadline,
        body: composed.body,
        featureStrip: composed.featureStrip,
      },
      socialCaption,
      status: 'ready',
      createdAt: now.getTime(),
      sentTo: [],
      isNewUnread: true,
      isDailyGift: true,
      styleToneLabel: entry.tone,
    });
  });

  // Self-Intelligence Hero Selection:
  // Thursday (4) or Friday (5) selects Friday card or featured poultry pack; other days rotate through all products & categories
  const dayOfWeek = now.getDay();
  let heroDraft: ReadyDraftItem;
  if (dayOfWeek === 5) {
    heroDraft = items.find((i) => i.category === 'friday') || items[0];
  } else {
    heroDraft = items[seed % items.length] || items[0];
  }

  const collection: DailyGiftCollection = {
    dateKey,
    generatedAt: now.getTime(),
    enrichedOnline: Boolean(params.enrichedOnline),
    heroDraftId: heroDraft.id,
    items,
  };

  saveDailyGiftCollectionSync(collection);
  return { collection, heroDraft };
}

export function shouldRunDailyGiftToday(now: Date = new Date()): boolean {
  try {
    return localStorage.getItem(DAILY_GIFT_DATE_KEY) !== getLocalDateKey(now);
  } catch {
    return true;
  }
}

export function shouldEnrichOnlineToday(now: Date = new Date()): boolean {
  try {
    return localStorage.getItem(DAILY_ONLINE_ENRICH_DATE_KEY) !== getLocalDateKey(now);
  } catch {
    return true;
  }
}

function isOnlineEnrichInCooldown(): boolean {
  try {
    const until = Number(localStorage.getItem(DAILY_ONLINE_COOLDOWN_KEY) || '0');
    return Number.isFinite(until) && Date.now() < until;
  } catch {
    return false;
  }
}

function setOnlineEnrichCooldown(seconds = 60): void {
  try {
    localStorage.setItem(
      DAILY_ONLINE_COOLDOWN_KEY,
      String(Date.now() + Math.max(15, seconds) * 1000)
    );
  } catch {
    // Ignore
  }
}

export async function enrichLibraryWhenOnline(params: {
  brand: BrandKit;
  catalog: CatalogProduct[];
  force?: boolean;
}): Promise<{
  addedCount: number;
  usedGemini: boolean;
  sourceLabel: string;
}> {
  if (enrichInFlight) {
    return enrichInFlight;
  }

  const run = async (): Promise<{
    addedCount: number;
    usedGemini: boolean;
    sourceLabel: string;
  }> => {
    const todayKey = getLocalDateKey();
    if (!params.force && !shouldEnrichOnlineToday()) {
      return { addedCount: 0, usedGemini: false, sourceLabel: 'محدثة اليوم' };
    }

    let totalAdded = 0;
    let usedGemini = false;
    let sourceLabel = 'تحديث المكتبة التلقائي';

    // 1. Sync from remote URL / bundled update pack
    try {
      const syncRes = await syncLibraryFromRemote(params.brand.remoteSyncUrl);
      totalAdded += syncRes.addedCount;
      sourceLabel = syncRes.sourceLabel;
    } catch {
      // Continue with AI + self-intelligence enrichment
    }

    // 2. Fetch live luxury, advertising & marketing phrases from Gemini endpoint when online (and not in cooldown)
    if (!isOnlineEnrichInCooldown()) {
      try {
        const res = await fetch('/api/ai/daily-luxury-library', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            companyName: params.brand.companyName,
            productNames: params.catalog.map((c) => c.name),
            dateKey: todayKey,
          }),
        });

        if (res.status === 429) {
          const errJson = await res.json().catch(() => ({}));
          const retrySec =
            typeof errJson?.retryAfterSeconds === 'number' ? errJson.retryAfterSeconds : 60;
          setOnlineEnrichCooldown(retrySec);
        } else if (res.ok) {
          const json = await res.json();
          const data = json?.data;
          if (data && Array.isArray(data.items)) {
        const existing = await loadLibraryMessages();
        const existingIds = new Set(existing.map((m) => m.id));
        const pools = loadLibraryPools();

        const validModes: StudioMode[] = [
          'products',
          'friday',
          'yemen_national',
          'eids',
          'weddings',
          'condolences',
        ];

        for (let idx = 0; idx < data.items.length; idx++) {
          const raw = data.items[idx];
          if (!raw?.coreText || !raw?.title) continue;
          const cat: StudioMode = validModes.includes(raw.category) ? raw.category : 'products';
          const itemId = `ai_daily_${todayKey}_${cat}_${idx}`;
          const activeRules = loadWordFilterRulesSync();
          if (!existingIds.has(itemId)) {
            const newItem: LibraryMessageItem = {
              id: itemId,
              category: cat,
              subCategory:
                raw.subCategory ||
                (raw.styleTier ? `صياغة ذكية (${raw.styleTier})` : 'عبارات فاخرة وإعلانية'),
              title: applyWordRules(String(raw.title).trim(), activeRules),
              opening: applyWordRules(String(raw.opening || raw.title).trim(), activeRules),
              coreText: applyWordRules(String(raw.coreText).trim(), activeRules),
              closing: applyWordRules(String(raw.closing || '').trim(), activeRules),
              hashtags: ['#الزيلعي', '#جودة_فاخرة', `#${cat === 'products' ? 'عروض_اليوم' : 'الزيلعي_للمناسبات'}`],
              isFavorite: false,
              createdAt: Date.now() + idx,
            };
            await saveLibraryMessage(newItem);
            totalAdded += 1;
          }
        }

        if (data.openings && typeof data.openings === 'object') {
          for (const key of validModes) {
            const arr = data.openings[key];
            if (Array.isArray(arr) && arr.length > 0) {
              pools.openings[key] = Array.from(
                new Set([...(pools.openings[key] || []), ...arr.filter((s: unknown) => typeof s === 'string')])
              );
            }
          }
        }
        if (data.closings && typeof data.closings === 'object') {
          for (const key of validModes) {
            const arr = data.closings[key];
            if (Array.isArray(arr) && arr.length > 0) {
              pools.closings[key] = Array.from(
                new Set([...(pools.closings[key] || []), ...arr.filter((s: unknown) => typeof s === 'string')])
              );
            }
          }
        }
        saveLibraryPools(pools);
            usedGemini = true;
            sourceLabel = 'الذكاء الاصطناعي الفاخر عبر الإنترنت';
          }
        }
      } catch {
        // Fallback below if server AI is unavailable
      }
    }

    // 3. Also ensure the luxury advertising expansion bank is merged into the library
    const existingAfter = await loadLibraryMessages();
    const seenIds = new Set(existingAfter.map((m) => m.id));
    for (const bankItem of LUXURY_ONLINE_EXPANSION_BANK) {
      if (!seenIds.has(bankItem.id)) {
        await saveLibraryMessage({
          ...bankItem,
          isFavorite: false,
          createdAt: Date.now(),
        });
        totalAdded += 1;
      }
    }

    try {
      localStorage.setItem(DAILY_ONLINE_ENRICH_DATE_KEY, todayKey);
    } catch {
      // Ignore
    }

    return { addedCount: totalAdded, usedGemini, sourceLabel };
  };

  enrichInFlight = run().finally(() => {
    enrichInFlight = null;
  });
  return enrichInFlight;
}
