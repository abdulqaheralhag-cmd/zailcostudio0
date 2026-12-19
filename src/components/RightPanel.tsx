import React, { useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  BookOpen,
  Check,
  ImagePlus,
  LayoutTemplate,
  PenLine,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Settings,
  Wand2,
} from 'lucide-react';
import {
  composeSmartAlgorithmicMessage,
  composeWeddingCardText,
  interpolatePlaceholders,
} from '../data/offlineLibrary';
import { POSTER_TEMPLATES } from '../data/templates';
import {
  AnyLayerId,
  ASPECT_RATIOS,
  CATEGORY_META,
  BrandKit,
  CatalogProduct,
  DEFAULT_PACKAGING_COPY,
  DesignPreset,
  DynamicContext,
  GroomPhotoConfig,
  LibraryMessageItem,
  LibraryPools,
  MessageTone,
  PosterDesign,
  PosterTemplate,
  ProductCategoryGroup,
  ProductPresetId,
  SavedAssetItem,
  ScenePresetId,
  StudioMode,
  WeddingMode,
  WordFilterRule,
} from '../types/studio';
import {
  applyCatalogProductToDesign,
  DEFAULT_PRODUCT_CATALOG,
  detectProductTypeFromText,
  getDedicatedProductRefImage,
  getPresetShortLabel,
  PRODUCT_CATEGORY_GROUPS,
  resolveProductGroup,
  syncDesignWithText,
} from '../data/productCatalog';
import {
  generateProceduralSceneImage,
  SCENE_PROMPT_PRESETS,
} from '../utils/proceduralScenes';
import { applyWordRules, sanitizeDesignWithReport } from '../utils/wordFilter';
import {
  PHOTO_SCENE_CATALOG,
  PhotoSceneCatalogEntry,
  ProductPackagingThumbnail,
} from './BrandAssets';
import { ProductEnhancerPanel } from './ProductEnhancerPanel';
import zailaiChickenKitchenImg from '../assets/images/zailai_chicken_kitchen_1797446228214.jpg';

interface RightPanelProps {
  design: PosterDesign;
  brand: BrandKit;
  aiAvailable: boolean;
  isOnline: boolean;
  isSyncing: boolean;
  library: LibraryMessageItem[];
  libraryPools?: LibraryPools;
  designPresets: DesignPreset[];
  customTemplates: PosterTemplate[];
  savedAssets: SavedAssetItem[];
  wordRules: WordFilterRule[];
  productCatalog?: CatalogProduct[];
  onChangeMode: (mode: StudioMode) => void;
  onSelectTemplate: (template: PosterTemplate) => void;
  onApplyDesignPreset: (preset: DesignPreset) => void;
  onSaveCustomTemplate: () => void;
  onDeleteCustomTemplate: (id: string) => void;
  onUpdateDesign: (updater: (prev: PosterDesign) => PosterDesign) => void;
  onSelectLayer: (layer: AnyLayerId) => void;
  onToggleFavorite: (id: string) => void;
  onSyncLibrary: () => void;
  onSaveAsset: (asset: SavedAssetItem) => void;
  onDeleteAsset: (id: string) => void;
  onOpenCaptionModal: () => void;
  onOpenCatalogSettings?: () => void;
  onUpdateProductInCatalog?: (productId: string, patch: Partial<CatalogProduct>) => void;
  onSanitizedTagsNotice?: (tags: string[]) => void;
}

const MODE_ORDER: StudioMode[] = [
  'products',
  'friday',
  'yemen_national',
  'eids',
  'weddings',
  'condolences',
];

const SCENE_OPTIONS: { id: ScenePresetId; label: string }[] = [
  { id: 'studio-dark-green', label: 'استوديو أخضر داكن' },
  { id: 'duqqa-emerald-arc', label: 'قوس الزيلعي الأخضر (إعلان دقة دجاج)' },
  { id: 'ref-minced-duqqa', label: 'مرجع إعلان دقة دجاج الزيلعي' },
  { id: 'quality-shield-pedestal', label: 'درع الجودة والمنصة (مفحوص بدقة)' },
  { id: 'journey-geometric-overlay', label: 'رحلة الجودة — شرائط هندسية خضراء وذهبية' },
  { id: 'city-coverage-emerald', label: 'حملة المحافظات الأخضر الزمردي' },
  { id: 'sunlit-kitchen', label: 'مطبخ مشمس دافئ' },
  { id: 'breakfast-wood', label: 'طاولة إفطار خشبية' },
  { id: 'friday-sunlit-marble', label: 'أقواس المسجد الرخامية المضيئة (جمعة)' },
  { id: 'friday-emerald-curve', label: 'جمعة زمردية وقوس حريري وبطاقة مضيئة' },
  { id: 'mawlid-white-botanical', label: 'القبة الخضراء وإطار أوراق بيضاء نقية' },
  { id: 'golden-mosque-lantern', label: 'قوس ذهبي وفانوس' },
  { id: 'mosque-window', label: 'نافذة مطلة على مسجد' },
  { id: 'emerald-arabesque', label: 'زخرفة زمردية إسلامية' },
  { id: 'yemen-patriotic-gold', label: 'وطني يمني (أحمر وأسود وذهب)' },
  { id: 'eid-festive-gold', label: 'هلال العيد الذهبي' },
  { id: 'wedding-royal-crest', label: 'أعراس: صادق الفرح (قوس ذهبي وموجة حرير)' },
  { id: 'wedding-emerald-eagle', label: 'أعراس: لوحة زمردية ملكية وشعار ذهبي' },
  { id: 'wedding-floral-gold', label: 'أعراس: إطار زفاف ذهبي وزهور' },
  { id: 'condolence-dignified', label: 'إطار تعزية ومواساة وقور' },
  { id: 'ref-chicken-dark', label: 'مرجع: دجاج الزيلعي الداكن' },
  { id: 'ref-chicken-kitchen', label: 'مرجع: مطبخ الزيلعي' },
  { id: 'studio-chicken-kitchen', label: 'استوديو: دجاج الزيلعي في المطبخ' },
  { id: 'ref-eggs-morning', label: 'مرجع: بيض الصباح' },
  { id: 'ref-friday-mosque', label: 'مرجع: جمعة مباركة' },
  { id: 'ref-friday-rajab', label: 'مرجع: جمعة رجب' },
  { id: 'photo-friday-mosque-golden', label: 'صورة جمعة: مئذنة المسجد الذهبية' },
  { id: 'photo-friday-quran-tasbih', label: 'صورة جمعة: المصحف الشريف والمسبحة' },
  { id: 'photo-friday-mosque-interior', label: 'صورة جمعة: أروقة المسجد والسكينة' },
  { id: 'photo-landmark-old-sanaa', label: 'معلم تاريخي: صنعاء القديمة' },
  { id: 'photo-landmark-dar-alhajar', label: 'معلم تاريخي: دار الحجر — وادي ظهر' },
  { id: 'photo-landmark-shibam', label: 'معلم تاريخي: شبام حضرموت' },
];

export const RightPanel: React.FC<RightPanelProps> = ({
  design,
  brand,
  aiAvailable,
  isOnline,
  isSyncing,
  library,
  libraryPools,
  designPresets,
  customTemplates,
  savedAssets,
  wordRules,
  productCatalog = DEFAULT_PRODUCT_CATALOG,
  onChangeMode,
  onSelectTemplate,
  onApplyDesignPreset,
  onSaveCustomTemplate,
  onDeleteCustomTemplate,
  onUpdateDesign,
  onSelectLayer,
  onToggleFavorite,
  onSyncLibrary,
  onSaveAsset,
  onDeleteAsset,
  onOpenCaptionModal,
  onOpenCatalogSettings,
  onUpdateProductInCatalog,
  onSanitizedTagsNotice,
}) => {
  const [selectedCatalogId, setSelectedCatalogId] = useState<string>(
    () => productCatalog[1]?.id || productCatalog[0]?.id || 'cat-frozen-chicken'
  );
  const [catalogGroupFilter, setCatalogGroupFilter] = useState<'all' | ProductCategoryGroup>('all');
  const [activeTab, setActiveTab] = useState<'composer' | 'library' | 'templates' | 'scenes'>(
    'composer'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [subCategoryFilter, setSubCategoryFilter] = useState<string>('all');
  const [editingLibId, setEditingLibId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState<{
    headline: string;
    subheadline: string;
    body: string;
    closing: string;
  }>({ headline: '', subheadline: '', body: '', closing: '' });

  const [aiTopic, setAiTopic] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [composerNotice, setComposerNotice] = useState<string | null>(null);

  const [scenePrompt, setScenePrompt] = useState('');

  const bgInputRef = useRef<HTMLInputElement>(null);
  const productInputRef = useRef<HTMLInputElement>(null);
  const groomPhotoInputRef = useRef<HTMLInputElement>(null);

  const builtInTemplates = useMemo(
    () => POSTER_TEMPLATES.filter((t) => t.mode === design.mode),
    [design.mode]
  );

  const modeCustomTemplates = useMemo(
    () => customTemplates.filter((t) => t.mode === design.mode),
    [customTemplates, design.mode]
  );

  const modeLibrary = useMemo(() => {
    return library.filter((m) => m.category === design.mode);
  }, [library, design.mode]);

  const subCategories = useMemo(() => {
    const set = new Set(modeLibrary.map((m) => m.subCategory));
    return Array.from(set);
  }, [modeLibrary]);

  const filteredLibrary = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return modeLibrary.filter((item) => {
      if (onlyFavorites && !item.isFavorite) return false;
      if (subCategoryFilter !== 'all' && item.subCategory !== subCategoryFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.coreText.toLowerCase().includes(q) ||
        item.subCategory.toLowerCase().includes(q) ||
        (item.attribution && item.attribution.toLowerCase().includes(q))
      );
    });
  }, [modeLibrary, searchQuery, onlyFavorites, subCategoryFilter]);

  const [showAllPhotoScenes, setShowAllPhotoScenes] = useState(false);

  const modeScenePresets = useMemo(
    () => SCENE_PROMPT_PRESETS.filter((p) => p.mode === design.mode),
    [design.mode]
  );

  const modePhotoScenes = useMemo(
    () => PHOTO_SCENE_CATALOG.filter((item) => item.modes.includes(design.mode)),
    [design.mode]
  );

  const displayedPhotoScenes = useMemo(
    () =>
      showAllPhotoScenes || modePhotoScenes.length === 0
        ? PHOTO_SCENE_CATALOG
        : modePhotoScenes,
    [showAllPhotoScenes, modePhotoScenes]
  );

  const handleApplyPhotoScene = (entry: PhotoSceneCatalogEntry) => {
    onUpdateDesign((prev) => ({
      ...prev,
      background: {
        ...prev.background,
        customUrl: null,
        presetScene: entry.id,
        scrimColor: entry.recommendedScrimColor,
        topScrimOpacity: entry.recommendedTopScrim,
        bottomScrimOpacity: entry.recommendedBottomScrim,
      },
      headline: {
        ...prev.headline,
        color: entry.recommendedHeadlineColor,
        shadowEnabled: entry.isDarkScene || prev.headline.shadowEnabled,
        shadowColor: entry.isDarkScene ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.72)',
      },
      subheadline: {
        ...prev.subheadline,
        color: entry.recommendedSubColor,
        backdropEnabled: !entry.isDarkScene && prev.subheadline.backdropEnabled,
      },
      body: {
        ...prev.body,
        color: entry.recommendedBodyColor,
        backdropEnabled: true,
        backdropColor: entry.isDarkScene ? entry.recommendedScrimColor : '#FFFDF7',
        backdropOpacity: Math.max(prev.body.backdropOpacity || 0, 56),
      },
      brand: {
        ...prev.brand,
        logoTextColor: entry.isDarkScene ? '#FFFFFF' : '#156A31',
        tollFreeLabelColor: '#FFFFFF',
        socialTextColor: '#FFFFFF',
        socialScrimEnabled: true,
      },
    }));
    setComposerNotice(`تم تطبيق الخلفية المصوّرة: ${entry.title}`);
  };

  const updateContext = (patch: Partial<DynamicContext>) => {
    onUpdateDesign((prev) => ({
      ...prev,
      context: { ...prev.context, ...patch },
    }));
  };

  const handleAlgorithmicCompose = () => {
    const result = composeSmartAlgorithmicMessage({
      mode: design.mode,
      library,
      context: design.context,
      brand,
      extraPools: libraryPools,
      wordRules,
    });

    onUpdateDesign((prev) => {
      const updated = {
        ...prev,
        headline: { ...prev.headline, visible: true, text: result.headline },
        subheadline: { ...prev.subheadline, visible: true, text: result.subheadline },
        body: { ...prev.body, visible: true, text: result.body },
        featureStrip: {
          ...prev.featureStrip,
          visible: prev.mode !== 'condolences',
          text: result.featureStrip,
        },
      };
      const fullText = `${result.headline} ${result.subheadline} ${result.body} ${result.featureStrip}`;
      const synced = syncDesignWithText(updated, fullText, productCatalog, wordRules);
      const { design: cleanDesign, removedTags } = sanitizeDesignWithReport(synced, wordRules);
      if (removedTags.length > 0 && onSanitizedTagsNotice) {
        queueMicrotask(() => onSanitizedTagsNotice(removedTags));
      }
      return cleanDesign;
    });
    setComposerNotice('تم تركيب صياغة جديدة متناسقة مع صورة ونوع المنتج.');
  };

  const handleAiGenerate = async () => {
    if (!aiAvailable || !isOnline) {
      handleAlgorithmicCompose();
      return;
    }
    setAiLoading(true);
    setComposerNotice(null);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: design.mode,
          tone: design.context.tone,
          topic: aiTopic.trim() || design.headline.text,
          companyName: brand.companyName,
          tollFree: brand.tollFreeNumber,
          social: {
            facebook: brand.facebook,
            instagram: brand.instagram,
            whatsapp: brand.whatsapp,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.data) {
        throw new Error(json.message || 'تعذر التوليد الذكي');
      }
      const { headline, subheadline, body, featureStrip } = json.data;
      onUpdateDesign((prev) => {
        const nextHeadline = headline ? applyWordRules(headline, wordRules) : prev.headline.text;
        const nextSubheadline = subheadline ? applyWordRules(subheadline, wordRules) : prev.subheadline.text;
        const nextBody = body ? applyWordRules(body, wordRules) : prev.body.text;
        const nextStrip = featureStrip ? applyWordRules(featureStrip, wordRules) : prev.featureStrip.text;
        const updated = {
          ...prev,
          headline: {
            ...prev.headline,
            visible: true,
            text: nextHeadline,
          },
          subheadline: {
            ...prev.subheadline,
            visible: Boolean(nextSubheadline),
            text: nextSubheadline,
          },
          body: {
            ...prev.body,
            visible: true,
            text: nextBody,
          },
          featureStrip: {
            ...prev.featureStrip,
            text: nextStrip,
          },
        };
        const fullText = `${nextHeadline} ${nextSubheadline} ${nextBody} ${nextStrip}`;
        const synced = syncDesignWithText(updated, fullText, productCatalog, wordRules);
        const { design: cleanDesign, removedTags } = sanitizeDesignWithReport(synced, wordRules);
        if (removedTags.length > 0 && onSanitizedTagsNotice) {
          queueMicrotask(() => onSanitizedTagsNotice(removedTags));
        }
        return cleanDesign;
      });
      setComposerNotice('تم توليد نص ذكي مخصص وتنسيق المنتج معه تلقائياً.');
    } catch {
      handleAlgorithmicCompose();
      setComposerNotice('تم استخدام المحرك المحلي الذكي لتركيب الرسالة وتنسيق المنتج.');
    } finally {
      setAiLoading(false);
    }
  };

  const buildFilteredLibraryTexts = (item: LibraryMessageItem) => {
    const headline = applyWordRules(
      interpolatePlaceholders(item.opening || item.title, design.context, brand),
      wordRules
    );
    const subheadline = applyWordRules(
      interpolatePlaceholders(item.title, design.context, brand),
      wordRules
    );
    const rawCore = interpolatePlaceholders(item.coreText, design.context, brand);
    const rawBody = item.attribution ? `${rawCore}\n[${item.attribution}]` : rawCore;
    const body = applyWordRules(rawBody, wordRules);
    const closing = applyWordRules(
      interpolatePlaceholders(item.closing, design.context, brand),
      wordRules
    );
    return { headline, subheadline, body, closing };
  };

  const applyLibraryTextsToCanvas = (texts: {
    headline: string;
    subheadline: string;
    body: string;
    closing: string;
  }) => {
    const cleanHeadline = applyWordRules(texts.headline, wordRules);
    const cleanSubheadline = applyWordRules(texts.subheadline, wordRules);
    const cleanBody = applyWordRules(texts.body, wordRules);
    const cleanClosing = applyWordRules(texts.closing, wordRules);

    onUpdateDesign((prev) => {
      const updated = {
        ...prev,
        headline: { ...prev.headline, visible: true, text: cleanHeadline },
        subheadline: {
          ...prev.subheadline,
          visible: Boolean(cleanSubheadline) && cleanHeadline !== cleanSubheadline,
          text: cleanSubheadline,
        },
        body: { ...prev.body, visible: true, text: cleanBody },
        featureStrip: {
          ...prev.featureStrip,
          visible: Boolean(cleanClosing) && prev.mode !== 'condolences',
          text: cleanClosing || prev.featureStrip.text,
        },
      };
      const fullText = `${cleanHeadline} ${cleanSubheadline} ${cleanBody} ${cleanClosing}`;
      const synced = syncDesignWithText(updated, fullText, productCatalog, wordRules);
      const { design: cleanDesign, removedTags } = sanitizeDesignWithReport(synced, wordRules);
      if (removedTags.length > 0 && onSanitizedTagsNotice) {
        queueMicrotask(() => onSanitizedTagsNotice(removedTags));
      }
      return cleanDesign;
    });
  };

  const applyLibraryMessage = (item: LibraryMessageItem) => {
    applyLibraryTextsToCanvas(buildFilteredLibraryTexts(item));
  };

  const handleGenerateScene = (promptText: string, explicitMotif?: (typeof SCENE_PROMPT_PRESETS)[number]['motif']) => {
    const cleanPrompt = promptText.trim() || CATEGORY_META[design.mode].label;
    const { dataUrl, isDarkBackground } = generateProceduralSceneImage({
      prompt: cleanPrompt,
      mode: design.mode,
      aspectRatio: design.aspectRatio,
      explicitMotif,
    });
    if (!dataUrl) return;

    onUpdateDesign((prev) => ({
      ...prev,
      background: {
        ...prev.background,
        customUrl: dataUrl,
        bottomScrimOpacity: isDarkBackground ? 35 : Math.max(prev.background.bottomScrimOpacity, 25),
      },
    }));

    onSaveAsset({
      id: `asset_gen_${Date.now()}`,
      name: cleanPrompt.slice(0, 32),
      kind: 'generated',
      dataUrl,
      createdAt: Date.now(),
    });
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'background' | 'product'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      onUpdateDesign((prev) => {
        if (target === 'background') {
          return {
            ...prev,
            background: { ...prev.background, customUrl: dataUrl },
          };
        }
        return {
          ...prev,
          product: {
            ...prev.product,
            visible: true,
            presetId: 'custom',
            customUrl: dataUrl,
            originalUrl: dataUrl,
            bgRemoved: false,
          },
        };
      });
      if (target === 'product') {
        onSelectLayer('productImage');
      }
      onSaveAsset({
        id: `asset_up_${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, '').slice(0, 28) || 'صورة مرفوعة',
        kind: target,
        dataUrl,
        createdAt: Date.now(),
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const defaultGroomPhoto: GroomPhotoConfig = {
    visible: true,
    url: null,
    frameShape: 'arch',
    x: 410,
    y: 115,
    size: 260,
    zoom: 1,
    panX: 0,
    panY: 0,
    vignette: true,
  };

  const handleGroomPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      onUpdateDesign((prev) => ({
        ...prev,
        groomPhoto: {
          ...(prev.groomPhoto || defaultGroomPhoto),
          visible: true,
          url: dataUrl,
        },
      }));
      onSelectLayer('groomPhoto');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const applyWeddingModeAndCompose = (nextWeddingMode: WeddingMode) => {
    onUpdateDesign((prev) => {
      const nextContext: DynamicContext = {
        ...prev.context,
        weddingMode: nextWeddingMode,
      };
      const composed = composeWeddingCardText(nextContext, brand, 0, wordRules);
      const currentShape = prev.groomPhoto?.frameShape;
      const keepLuxuryShape =
        currentShape === 'royal-pearl' ||
        currentShape === 'cutout-fade' ||
        currentShape === 'emerald-arch' ||
        currentShape === 'octagon-gold';
      return {
        ...prev,
        context: nextContext,
        groomPhoto: {
          ...(prev.groomPhoto || defaultGroomPhoto),
          frameShape: keepLuxuryShape
            ? currentShape!
            : nextWeddingMode === 'invitation'
              ? 'arch'
              : 'circle',
        },
        headline: { ...prev.headline, visible: true, text: composed.headline },
        subheadline: { ...prev.subheadline, visible: true, text: composed.subheadline },
        body: { ...prev.body, visible: true, text: composed.body },
        featureStrip: { ...prev.featureStrip, visible: true, text: composed.featureStrip },
      };
    });
  };

  return (
    <aside className="w-full shrink-0 bg-white dark:bg-[#181C1A] text-[#1E2421] dark:text-[#E8EFEA] flex flex-col h-full overflow-hidden">
      {/* 6-Category Adaptive Mode Grid */}
      <div className="p-2.5 border-b border-[#E2E8E4] dark:border-[#2A312D]">
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#F2F5F3] dark:bg-[#121513] rounded-lg">
          {MODE_ORDER.map((mode) => {
            const active = design.mode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setSubCategoryFilter('all');
                  onChangeMode(mode);
                }}
                className={`px-1.5 py-1.5 text-[11px] font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#1B7F3A] text-white shadow-xs'
                    : 'text-[#4B5850] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white'
                }`}
              >
                {CATEGORY_META[mode].shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Workspace Sub-Tabs */}
      <div className="grid grid-cols-4 border-b border-[#E2E8E4] dark:border-[#2A312D] bg-[#F8FAF8] dark:bg-[#141716] text-[11px] font-bold">
        <button
          type="button"
          onClick={() => setActiveTab('composer')}
          className={`flex items-center justify-center gap-1 py-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'composer'
              ? 'border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80] bg-white dark:bg-[#181C1A]'
              : 'border-transparent text-[#5F6D64] dark:text-[#8E9B93] hover:text-[#1E2421] dark:hover:text-white'
          }`}
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>الذكي</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('library')}
          className={`flex items-center justify-center gap-1 py-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'library'
              ? 'border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80] bg-white dark:bg-[#181C1A]'
              : 'border-transparent text-[#5F6D64] dark:text-[#8E9B93] hover:text-[#1E2421] dark:hover:text-white'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>المكتبة</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('templates')}
          className={`flex items-center justify-center gap-1 py-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'templates'
              ? 'border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80] bg-white dark:bg-[#181C1A]'
              : 'border-transparent text-[#5F6D64] dark:text-[#8E9B93] hover:text-[#1E2421] dark:hover:text-white'
          }`}
        >
          <LayoutTemplate className="w-3.5 h-3.5" />
          <span>القوالب</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('scenes')}
          className={`flex items-center justify-center gap-1 py-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'scenes'
              ? 'border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80] bg-white dark:bg-[#181C1A]'
              : 'border-transparent text-[#5F6D64] dark:text-[#8E9B93] hover:text-[#1E2421] dark:hover:text-white'
          }`}
        >
          <ImagePlus className="w-3.5 h-3.5" />
          <span>المشاهد</span>
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* TAB 1: SMART COMPOSER & CONTENT */}
        {activeTab === 'composer' && (
          <div className="space-y-4">
            {/* Tone Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA]">نبرة الصياغة</span>
                <label className="flex items-center gap-1 text-[11px] text-[#5F6D64] dark:text-[#9BA8A0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={design.context.autoFitTypography}
                    onChange={(e) => updateContext({ autoFitTypography: e.target.checked })}
                    className="accent-[#1B7F3A]"
                  />
                  <span>مواءمة الخط تلقائياً</span>
                </label>
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#F2F5F3] rounded-lg">
                {(
                  [
                    { id: 'corporate', label: 'رسمي بالشركة' },
                    { id: 'personal', label: 'اجتماعي دافئ' },
                    { id: 'promotional', label: 'تسويقي' },
                  ] as { id: MessageTone; label: string }[]
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => updateContext({ tone: t.id })}
                    className={`py-1.5 px-1 text-[11px] font-bold rounded-md cursor-pointer whitespace-nowrap ${
                      design.context.tone === t.id
                        ? 'bg-white dark:bg-[#202622] text-[#1B7F3A] shadow-xs'
                        : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Multi-Product & Multi-Weight Catalog (Products Mode) */}
            {design.mode === 'products' && productCatalog.length > 0 && (() => {
              const fullContextText = `${design.headline.text} ${design.subheadline.text} ${design.body.text} ${design.featureStrip.text}`;
              const textSync = detectProductTypeFromText(fullContextText, productCatalog);
              const isEggCurrently =
                design.product.presetId === 'egg-tray' ||
                design.product.presetId === 'egg-bowl' ||
                textSync.productType === 'eggs' ||
                (Boolean(design.product.customUrl) && design.product.customUrl!.includes('IMG-20261214'));

              const selectedByUser = productCatalog.find((p) => p.id === selectedCatalogId);
              const selectedMatchesCanvas =
                selectedByUser &&
                (selectedByUser.presetId === design.product.presetId ||
                  (design.product.customUrl &&
                    (selectedByUser.customImageUrl === design.product.customUrl ||
                      getDedicatedProductRefImage(selectedByUser)?.url === design.product.customUrl)));

              const activeProduct =
                (selectedMatchesCanvas ? selectedByUser : undefined) ||
                (isEggCurrently
                  ? productCatalog.find((p) => p.categoryType === 'eggs')
                  : undefined) ||
                textSync.matchedProduct ||
                productCatalog.find((p) => p.presetId === design.product.presetId) ||
                productCatalog.find((p) => design.headline.text.includes(p.name) || design.body.text.includes(p.name)) ||
                selectedByUser ||
                productCatalog[0];
              const currentWeight = design.weightBadge.text;

              const activeGroup = resolveProductGroup(activeProduct);
              const activeGroupMeta = PRODUCT_CATEGORY_GROUPS.find((g) => g.id === activeGroup);
              const dedicatedRef = getDedicatedProductRefImage(activeProduct);
              const visibleGroups = PRODUCT_CATEGORY_GROUPS.filter(
                (g) => catalogGroupFilter === 'all' || catalogGroupFilter === g.id
              );

              return (
                <div className="p-3 rounded-xl bg-[#F3FBF5] dark:bg-[#1A261E] border border-[#CBE6D2] dark:border-[#2C4735] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#1B7F3A] dark:text-[#4ADE80]">
                      تصنيف المنتجات والعبوات
                    </span>
                    {onOpenCatalogSettings && (
                      <button
                        type="button"
                        onClick={onOpenCatalogSettings}
                        className="text-[11px] font-bold text-[#1B7F3A] dark:text-[#4ADE80] hover:underline cursor-pointer"
                      >
                        تعديل الكتالوج
                      </button>
                    )}
                  </div>

                  {/* شريط حالة التنسيق الذكي بين النص والنوع والعبوة */}
                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/85 dark:bg-[#151D17] border border-[#C2E4CA] dark:border-[#2C4834] text-[11px] font-bold text-[#1B7F3A] dark:text-[#4ADE80]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {activeGroupMeta
                          ? `التصنيف: ${activeGroupMeta.label} (${activeProduct.name})`
                          : `التنسيق الذكي: ${activeProduct.name}`}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#5F6D64] dark:text-[#9BA8A0] shrink-0">
                      {design.product.customUrl
                        ? 'صورة خاصة'
                        : getPresetShortLabel(design.product.presetId)}
                    </span>
                  </div>

                  {/* بطاقتا المعاينة السريعة: شكل العبوة المصمم + صورة المنتج الحقيقية */}
                  <div className={`grid gap-1.5 ${dedicatedRef ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateDesign((prev) => ({
                          ...prev,
                          product: {
                            ...prev.product,
                            visible: true,
                            presetId: activeProduct.presetId || 'chicken-bag',
                            customUrl: null,
                          },
                        }))
                      }
                      className={`flex items-center gap-1.5 p-1.5 rounded-lg text-right border transition-colors cursor-pointer ${
                        !design.product.customUrl
                          ? 'bg-[#1B7F3A] text-white border-[#1B7F3A]'
                          : 'bg-white dark:bg-[#202622] text-[#1E2421] dark:text-[#E8EFEA] border-[#DCE3DE] dark:border-[#343E38] hover:border-[#1B7F3A]'
                      }`}
                    >
                      <ProductPackagingThumbnail
                        presetId={activeProduct.presetId}
                        productName={activeProduct.name}
                        weightLabel={activeProduct.weights[0]}
                        className="w-9 h-9"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-extrabold truncate">شكل العبوة</div>
                        <div
                          className={`text-[9px] font-semibold truncate ${
                            !design.product.customUrl ? 'text-white/85' : 'text-[#5F6D64] dark:text-[#9BA8A0]'
                          }`}
                        >
                          {getPresetShortLabel(activeProduct.presetId)}
                        </div>
                      </div>
                    </button>
                    {dedicatedRef && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDesign((prev) => ({
                            ...prev,
                            product: {
                              ...prev.product,
                              visible: true,
                              presetId: 'custom',
                              customUrl: dedicatedRef.url,
                              originalUrl: dedicatedRef.url,
                            },
                          }))
                        }
                        className={`flex items-center gap-1.5 p-1.5 rounded-lg text-right border transition-colors cursor-pointer ${
                          design.product.customUrl === dedicatedRef.url
                            ? 'bg-[#1B7F3A] text-white border-[#1B7F3A]'
                            : 'bg-white dark:bg-[#202622] text-[#1E2421] dark:text-[#E8EFEA] border-[#DCE3DE] dark:border-[#343E38] hover:border-[#1B7F3A]'
                        }`}
                      >
                        <img
                          src={dedicatedRef.url}
                          alt={dedicatedRef.label}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-md object-cover border border-black/10 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-extrabold truncate">صورة المنتج</div>
                          <div
                            className={`text-[9px] font-semibold truncate ${
                              design.product.customUrl === dedicatedRef.url
                                ? 'text-white/85'
                                : 'text-[#5F6D64] dark:text-[#9BA8A0]'
                            }`}
                          >
                            {dedicatedRef.label}
                          </div>
                        </div>
                      </button>
                    )}
                  </div>

                  {/* أدوات تغيير أو إضافة صورة مرجعية خاصة بالمنتج */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <label
                      title="رفع صورة مرجعية مخصصة لهذا المنتج من جهازك"
                      className="flex-1 min-w-[130px] px-2 py-1.5 rounded-lg border border-[#DCE3DE] dark:border-[#343E38] bg-white dark:bg-[#202622] hover:bg-[#F3FBF5] dark:hover:bg-[#1B2620] hover:border-[#1B7F3A] text-[10.5px] font-bold text-[#1E2421] dark:text-[#E8EFEA] flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80]" />
                      <span>{activeProduct.customImageUrl ? 'تغيير الصورة المرجعية' : 'إضافة صورة مرجعية'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            const dataUrl = typeof reader.result === 'string' ? reader.result : null;
                            if (!dataUrl) return;
                            onUpdateProductInCatalog?.(activeProduct.id, { customImageUrl: dataUrl });
                            onUpdateDesign((prev) => ({
                              ...prev,
                              product: {
                                ...prev.product,
                                visible: true,
                                presetId: 'custom',
                                customUrl: dataUrl,
                                originalUrl: dataUrl,
                                bgRemoved: false,
                              },
                            }));
                          };
                          reader.readAsDataURL(file);
                          e.target.value = '';
                        }}
                      />
                    </label>

                    {activeProduct.customImageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateProductInCatalog?.(activeProduct.id, { customImageUrl: null });
                          const fallbackRef = getDedicatedProductRefImage({
                            ...activeProduct,
                            customImageUrl: null,
                          });
                          onUpdateDesign((prev) => ({
                            ...prev,
                            product: {
                              ...prev.product,
                              visible: true,
                              ...(fallbackRef
                                ? { presetId: 'custom', customUrl: fallbackRef.url, originalUrl: fallbackRef.url }
                                : { presetId: activeProduct.presetId || 'chicken-bag', customUrl: null }),
                            },
                          }));
                        }}
                        title="استعادة الصورة المرجعية الأصلية للمنتج"
                        className="px-2 py-1.5 rounded-lg border border-red-200 dark:border-red-900/40 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 text-[10.5px] font-bold text-[#B91C1C] dark:text-[#F87171] cursor-pointer whitespace-nowrap transition-colors"
                      >
                        استعادة الافتراضية
                      </button>
                    )}

                    {onOpenCatalogSettings && (
                      <button
                        type="button"
                        onClick={onOpenCatalogSettings}
                        title="إدارة كتالوج المنتجات وتعديل صور وعبوات المنتجات"
                        className="px-2 py-1.5 rounded-lg border border-[#DCE3DE] dark:border-[#343E38] bg-[#F8FAF8] dark:bg-[#141716] hover:text-[#1B7F3A] text-[10.5px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] cursor-pointer whitespace-nowrap"
                      >
                        <Settings className="w-3 h-3 inline ml-1" />
                        <span>إدارة الكتالوج</span>
                      </button>
                    )}
                  </div>

                  {/* شريط تصفية التصنيفات حسب النوع */}
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => setCatalogGroupFilter('all')}
                      className={`px-2 py-1 rounded-md text-[10px] font-extrabold border transition-colors cursor-pointer ${
                        catalogGroupFilter === 'all'
                          ? 'bg-[#145D2B] text-white border-[#145D2B]'
                          : 'bg-white/90 dark:bg-[#202622] text-[#5F6D64] dark:text-[#9BA8A0] border-[#DCE3DE] dark:border-[#343E38]'
                      }`}
                    >
                      الكل ({productCatalog.length})
                    </button>
                    {PRODUCT_CATEGORY_GROUPS.map((grp) => {
                      const count = productCatalog.filter(
                        (p) => resolveProductGroup(p) === grp.id
                      ).length;
                      if (count === 0) return null;
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => setCatalogGroupFilter(grp.id)}
                          className={`px-2 py-1 rounded-md text-[10px] font-extrabold border transition-colors cursor-pointer ${
                            catalogGroupFilter === grp.id
                              ? 'bg-[#145D2B] text-white border-[#145D2B]'
                              : 'bg-white/90 dark:bg-[#202622] text-[#5F6D64] dark:text-[#9BA8A0] border-[#DCE3DE] dark:border-[#343E38]'
                          }`}
                        >
                          {grp.emoji} {grp.shortLabel} ({count})
                        </button>
                      );
                    })}
                  </div>

                  {/* عرض المنتجات مصنفة حسب النوع مع صورة أو عبوة خاصة لكل منتج */}
                  <div className="space-y-2.5">
                    {visibleGroups.map((grp) => {
                      const groupProducts = productCatalog.filter(
                        (p) => resolveProductGroup(p) === grp.id
                      );
                      if (groupProducts.length === 0) return null;
                      return (
                        <div key={grp.id} className="space-y-1.5">
                          <div className="flex items-center justify-between text-[10.5px] font-extrabold text-[#1B7F3A] dark:text-[#4ADE80]">
                            <span>
                              {grp.emoji} {grp.label}
                            </span>
                            <span className="text-[9.5px] font-semibold text-[#5F6D64] dark:text-[#9BA8A0]">
                              {groupProducts.length} {groupProducts.length === 1 ? 'صنف' : 'أصناف'}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {groupProducts.map((prod) => {
                              const isSel = activeProduct.id === prod.id;
                              const prodRef = getDedicatedProductRefImage(prod);
                              return (
                                <button
                                  key={prod.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedCatalogId(prod.id);
                                    const nextWeight = prod.weights.includes(currentWeight)
                                      ? currentWeight
                                      : prod.weights[0] || '1000g';
                                    onUpdateDesign((prev) =>
                                      applyCatalogProductToDesign(prev, prod, nextWeight, wordRules)
                                    );
                                  }}
                                  className={`flex items-center gap-2 p-1.5 rounded-lg border text-right transition-all cursor-pointer ${
                                    isSel
                                      ? 'bg-[#1B7F3A] text-white border-[#1B7F3A] shadow-xs'
                                      : 'bg-white dark:bg-[#202622] text-[#1E2421] dark:text-[#E8EFEA] border-[#DCE3DE] dark:border-[#343E38] hover:border-[#1B7F3A]'
                                  }`}
                                >
                                  <div className="relative shrink-0">
                                    <ProductPackagingThumbnail
                                      presetId={prod.presetId}
                                      customImageUrl={prod.customImageUrl}
                                      productName={prod.name}
                                      weightLabel={prod.weights[0]}
                                      className="w-10 h-10"
                                    />
                                    {prodRef && !prod.customImageUrl && (
                                      <img
                                        src={prodRef.url}
                                        alt=""
                                        referrerPolicy="no-referrer"
                                        className="w-4 h-4 rounded object-cover border border-white shadow-xs absolute -bottom-1 -left-1"
                                      />
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="text-[11px] font-extrabold truncate">
                                      {prod.name}
                                    </div>
                                    <div
                                      className={`text-[9px] font-semibold truncate ${
                                        isSel
                                          ? 'text-white/85'
                                          : 'text-[#5F6D64] dark:text-[#9BA8A0]'
                                      }`}
                                    >
                                      {getPresetShortLabel(
                                        prod.presetId,
                                        Boolean(prod.customImageUrl)
                                      )}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {activeProduct && activeProduct.weights.length > 0 && (
                    <div className="space-y-1 pt-1 border-t border-[#D9EDE0] dark:border-[#294032]">
                      <div className="text-[10.5px] font-bold text-[#5F6D64] dark:text-[#9BA8A0]">
                        الأوزان والعبوات المتوفرة لـ «{activeProduct.name}»:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeProduct.weights.map((w) => {
                          const isWSel = currentWeight === w && activeProduct.id === selectedCatalogId;
                          return (
                            <button
                              key={w}
                              type="button"
                              onClick={() => {
                                setSelectedCatalogId(activeProduct.id);
                                onUpdateDesign((prev) =>
                                  applyCatalogProductToDesign(prev, activeProduct, w, wordRules, {
                                    preserveProductPhoto: activeProduct.id === selectedCatalogId,
                                  })
                                );
                              }}
                              className={`px-2 py-1 rounded-md text-[11px] font-extrabold border cursor-pointer tabular-nums transition-colors ${
                                isWSel
                                  ? 'bg-[#F5B800] text-[#141716] border-[#E0A800]'
                                  : 'bg-white dark:bg-[#202622] text-[#1E2421] dark:text-[#E8EFEA] border-[#DCE3DE] dark:border-[#343E38] hover:border-[#F5B800]'
                              }`}
                            >
                              {w}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Dedicated Smart Weddings & Celebrations Module */}
            {design.mode === 'weddings' && (
              <div className="p-3 rounded-xl bg-[#FAF7F0] border border-[#E6D6B8] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#8C6226]">قسم الأعراس والأفراح</span>
                  <span className="text-[11px] font-semibold text-[#5F6D64] dark:text-[#9BA8A0]">
                    {design.context.weddingMode === 'invitation' ? 'دعوة زفاف' : 'تهنئة زفاف'}
                  </span>
                </div>

                {/* Wedding Mode Selector */}
                <div className="grid grid-cols-2 gap-1 p-1 bg-white dark:bg-[#202622] rounded-lg border border-[#E6D6B8]">
                  <button
                    type="button"
                    onClick={() => applyWeddingModeAndCompose('invitation')}
                    className={`py-1.5 px-2 text-xs font-bold rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                      design.context.weddingMode === 'invitation'
                        ? 'bg-[#C89B3C] text-white shadow-xs'
                        : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white'
                    }`}
                  >
                    دعوة زفاف
                  </button>
                  <button
                    type="button"
                    onClick={() => applyWeddingModeAndCompose('congratulation')}
                    className={`py-1.5 px-2 text-xs font-bold rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                      design.context.weddingMode === 'congratulation'
                        ? 'bg-[#1B7F3A] text-white shadow-xs'
                        : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white'
                    }`}
                  >
                    تهنئة زفاف
                  </button>
                </div>

                {/* Groom Name (Always visible in both modes) */}
                <div>
                  <label className="block text-[11px] font-bold text-[#1E2421] dark:text-[#E8EFEA] mb-1">
                    اسم العريس *
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: أحمد الزيلعي"
                    value={design.context.groomName}
                    onChange={(e) => updateContext({ groomName: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                  />
                </div>

                {/* Invitation Mode: Hall/Venue, Day, Date & Optional Host/Families */}
                {design.context.weddingMode === 'invitation' ? (
                  <div className="space-y-2">
                    <div>
                      <label className="block text-[11px] font-bold text-[#1E2421] dark:text-[#E8EFEA] mb-1">
                        اسم القاعة أو الصالة *
                      </label>
                      <input
                        type="text"
                        placeholder="مثال: قاعة السعادة الكبرى"
                        value={design.context.eventLocation}
                        onChange={(e) => updateContext({ eventLocation: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5F6D64] dark:text-[#9BA8A0] mb-1">
                          اليوم *
                        </label>
                        <input
                          type="text"
                          placeholder="الجمعة"
                          value={design.context.eventDay}
                          onChange={(e) => updateContext({ eventDay: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5F6D64] dark:text-[#9BA8A0] mb-1">
                          التاريخ *
                        </label>
                        <input
                          type="text"
                          placeholder="15 جمادى الآخرة"
                          value={design.context.eventDate}
                          onChange={(e) => updateContext({ eventDate: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                        />
                      </div>
                    </div>
                    <input
                      type="text"
                      placeholder="اسم الداعي (اختياري): آل الزيلعي الكرام"
                      value={design.context.hostName}
                      onChange={(e) => updateContext({ hostName: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="أسرة العريس (اختياري)"
                        value={design.context.family1}
                        onChange={(e) => updateContext({ family1: e.target.value })}
                        className="px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                      />
                      <input
                        type="text"
                        placeholder="أسرة العروس (اختياري)"
                        value={design.context.family2}
                        onChange={(e) => updateContext({ family2: e.target.value })}
                        className="px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                      />
                    </div>
                  </div>
                ) : (
                  /* Congratulation Mode: Hall hidden, Date optional, Corporate signature toggle */
                  <div className="space-y-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5F6D64] dark:text-[#9BA8A0] mb-1">
                        التاريخ (اختياري)
                      </label>
                      <input
                        type="text"
                        placeholder="اتركه فارغاً أو أضف التاريخ"
                        value={design.context.eventDate}
                        onChange={(e) => updateContext({ eventDate: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                      />
                    </div>
                    <label className="flex items-center justify-between text-[11px] font-semibold text-[#1E2421] dark:text-[#E8EFEA] cursor-pointer">
                      <span>إظهار توقيع تهنئة الشركة في البطاقة</span>
                      <input
                        type="checkbox"
                        checked={design.context.includeCorporateSignature}
                        onChange={(e) =>
                          updateContext({ includeCorporateSignature: e.target.checked })
                        }
                        className="accent-[#1B7F3A]"
                      />
                    </label>
                  </div>
                )}

                {/* Groom Photo Uploader & Frame Controls */}
                <div className="pt-2 border-t border-[#E6D6B8] dark:border-[#4A3E24] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#1E2421] dark:text-[#E8EFEA]">صورة العريس (إطار ذهبي)</span>
                    <label className="flex items-center gap-1 text-[11px] text-[#5F6D64] dark:text-[#9BA8A0] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={design.groomPhoto?.visible ?? true}
                        onChange={(e) =>
                          onUpdateDesign((prev) => ({
                            ...prev,
                            groomPhoto: {
                              ...(prev.groomPhoto || defaultGroomPhoto),
                              visible: e.target.checked,
                            },
                          }))
                        }
                        className="accent-[#1B7F3A]"
                      />
                      <span>إظهار</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => groomPhotoInputRef.current?.click()}
                      className="flex-1 py-1.5 px-2.5 text-xs font-bold bg-white dark:bg-[#202622] border border-[#C89B3C] text-[#8C6226] dark:text-[#E5B869] rounded-lg hover:bg-[#FFF9EC] dark:hover:bg-[#2A2419] cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{design.groomPhoto?.url ? 'تغيير صورة العريس' : 'رفع صورة العريس'}</span>
                    </button>
                    {design.groomPhoto?.url && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDesign((prev) => ({
                            ...prev,
                            groomPhoto: {
                              ...(prev.groomPhoto || defaultGroomPhoto),
                              url: null,
                            },
                          }))
                        }
                        className="p-1.5 border border-[#DCE3DE] dark:border-[#343E38] text-[#C62828] rounded-lg bg-white dark:bg-[#202622] hover:bg-red-50 cursor-pointer"
                        title="إزالة الصورة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <input
                      ref={groomPhotoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleGroomPhotoUpload}
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10.5px] font-bold text-[#8C6226] dark:text-[#E5B869]">
                      شكل إطار صورة العريس:
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'cutout-fade', label: 'بورتريه متلاشي' },
                          { id: 'royal-pearl', label: 'ملكي باللؤلؤ' },
                          { id: 'emerald-arch', label: 'قوس زمردي' },
                          { id: 'arch', label: 'قوس مقوّس' },
                          { id: 'circle', label: 'دائري ذهبي' },
                          { id: 'octagon-gold', label: 'مثمّن فاخر' },
                        ] as const
                      ).map((frm) => {
                        const isSel = (design.groomPhoto?.frameShape || 'arch') === frm.id;
                        return (
                          <button
                            key={frm.id}
                            type="button"
                            onClick={() =>
                              onUpdateDesign((prev) => ({
                                ...prev,
                                groomPhoto: {
                                  ...(prev.groomPhoto || defaultGroomPhoto),
                                  visible: true,
                                  frameShape: frm.id,
                                },
                              }))
                            }
                            className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-lg border text-[10px] font-bold transition-colors cursor-pointer ${
                              isSel
                                ? 'bg-[#1B7F3A] text-white border-[#1B7F3A]'
                                : 'bg-white dark:bg-[#202622] text-[#1E2421] dark:text-[#E8EFEA] border-[#DCE3DE] dark:border-[#343E38] hover:border-[#C89B3C]'
                            }`}
                          >
                            <span
                              className={`inline-block w-5 h-5 border-2 ${
                                isSel ? 'border-white bg-white/20' : 'border-[#C89B3C] bg-[#FAF0DF]'
                              }`}
                              style={{
                                borderRadius:
                                  frm.id === 'circle' || frm.id === 'royal-pearl'
                                    ? '9999px'
                                    : frm.id === 'octagon-gold'
                                      ? '4px'
                                      : frm.id === 'cutout-fade'
                                        ? '6px 6px 2px 2px'
                                        : '9999px 9999px 4px 4px',
                                borderStyle: frm.id === 'royal-pearl' ? 'dotted' : frm.id === 'cutout-fade' ? 'dashed' : 'solid',
                                backgroundColor: frm.id === 'emerald-arch' ? '#103B24' : undefined,
                              }}
                            />
                            <span className="truncate max-w-full">{frm.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {design.groomPhoto?.url && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-[11px] text-[#5F6D64] dark:text-[#9BA8A0]">
                        <span>تقريب الصورة</span>
                        <span className="tabular-nums">
                          {Math.round((design.groomPhoto.zoom || 1) * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={2.4}
                        step={0.05}
                        value={design.groomPhoto.zoom}
                        onChange={(e) =>
                          onUpdateDesign((prev) => ({
                            ...prev,
                            groomPhoto: {
                              ...(prev.groomPhoto || defaultGroomPhoto),
                              zoom: Number(e.target.value),
                            },
                          }))
                        }
                        className="w-full accent-[#C89B3C]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <div className="text-[10px] text-[#5F6D64] dark:text-[#9BA8A0]">تحريك أفقي</div>
                          <input
                            type="range"
                            min={-80}
                            max={80}
                            value={design.groomPhoto.panX}
                            onChange={(e) =>
                              onUpdateDesign((prev) => ({
                                ...prev,
                                groomPhoto: {
                                  ...(prev.groomPhoto || defaultGroomPhoto),
                                  panX: Number(e.target.value),
                                },
                              }))
                            }
                            className="w-full accent-[#C89B3C]"
                          />
                        </div>
                        <div>
                          <div className="text-[10px] text-[#5F6D64] dark:text-[#9BA8A0]">تحريك عمودي</div>
                          <input
                            type="range"
                            min={-80}
                            max={80}
                            value={design.groomPhoto.panY}
                            onChange={(e) =>
                              onUpdateDesign((prev) => ({
                                ...prev,
                                groomPhoto: {
                                  ...(prev.groomPhoto || defaultGroomPhoto),
                                  panY: Number(e.target.value),
                                },
                              }))
                            }
                            className="w-full accent-[#C89B3C]"
                          />
                        </div>
                      </div>
                      <label className="flex items-center justify-between text-[11px] text-[#1E2421] dark:text-[#E8EFEA] cursor-pointer">
                        <span>تظليل ناعم للحواف (Vignette)</span>
                        <input
                          type="checkbox"
                          checked={design.groomPhoto.vignette}
                          onChange={(e) =>
                            onUpdateDesign((prev) => ({
                              ...prev,
                              groomPhoto: {
                                ...(prev.groomPhoto || defaultGroomPhoto),
                                vignette: e.target.checked,
                              },
                            }))
                          }
                          className="accent-[#C89B3C]"
                        />
                      </label>
                    </div>
                  )}
                </div>

                {/* Instant Apply to Design Button */}
                <button
                  type="button"
                  onClick={() => applyWeddingModeAndCompose(design.context.weddingMode)}
                  className="w-full py-1.5 px-3 bg-[#8C6226] text-white text-xs font-bold rounded-lg hover:bg-[#74501E] cursor-pointer whitespace-nowrap"
                >
                  {design.context.weddingMode === 'invitation'
                    ? 'تطبيق نص دعوة الزفاف على البطاقة'
                    : 'تطبيق نص تهنئة الزفاف على البطاقة'}
                </button>
              </div>
            )}

            {design.mode === 'condolences' && (
              <div className="p-3 rounded-xl bg-[#F4F6F5] dark:bg-[#1E2320] border border-[#DCE2DF] dark:border-[#2E3631] space-y-2">
                <div className="text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA]">بيانات الفقيد والأسرة</div>
                <input
                  type="text"
                  placeholder="اسم الفقيد رحمه الله"
                  value={design.context.deceasedName}
                  onChange={(e) => updateContext({ deceasedName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                />
                <input
                  type="text"
                  placeholder="اسم أسرة الفقيد"
                  value={design.context.familyName}
                  onChange={(e) => updateContext({ familyName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                />
              </div>
            )}

            {design.mode === 'eids' && (
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#5F6D64] dark:text-[#9BA8A0]">الجهة الموجه لها التهنئة</label>
                <input
                  type="text"
                  placeholder="عملائنا وشركاءنا الكرام"
                  value={design.context.recipientName}
                  onChange={(e) => updateContext({ recipientName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                />
              </div>
            )}

            {/* Offline Algorithmic Smart Composer CTA */}
            <div className="p-3 rounded-xl bg-[#F3FBF5] dark:bg-[#1E2B23] border border-[#1B7F3A]/20 space-y-2">
              <button
                type="button"
                onClick={handleAlgorithmicCompose}
                className="w-full py-2 px-3 bg-[#1B7F3A] text-white text-xs font-bold rounded-lg hover:bg-[#15642D] transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>تركيب رسالة ذكية (دون إنترنت)</span>
              </button>

              {aiAvailable && isOnline && (
                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="كلمات مفتاحية للتوليد الذكي..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                  />
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleAiGenerate}
                    className="px-2.5 py-1.5 bg-[#1E2421] text-white text-xs font-bold rounded-lg hover:bg-[#313B35] cursor-pointer disabled:opacity-50 flex items-center gap-1 whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#F5B800]" />
                    <span>{aiLoading ? '...' : 'AI'}</span>
                  </button>
                </div>
              )}

              {composerNotice && (
                <p className="text-[11px] text-[#1B7F3A] font-medium">{composerNotice}</p>
              )}
            </div>

            {/* Quick Contextual Photo Scenes for Friday / Yemen Landmarks / Eids */}
            {modePhotoScenes.length > 0 && (
              <div className="p-3 rounded-xl bg-[#FAFBF9] dark:bg-[#202622] border border-[#E2E8E4] dark:border-[#2E3631] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA]">
                    {design.mode === 'friday'
                      ? 'صور المساجد والمصحف والمسبحة'
                      : design.mode === 'yemen_national'
                        ? 'صور المعالم التاريخية اليمنية'
                        : 'خلفيات مصوّرة مناسبة للقسم'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('scenes')}
                    className="text-[11px] font-bold text-[#1B7F3A] dark:text-[#4ADE80] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    عرض الكل
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {modePhotoScenes.slice(0, 3).map((scene) => {
                    const isSelected =
                      !design.background.customUrl && design.background.presetScene === scene.id;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => handleApplyPhotoScene(scene)}
                        className={`group relative overflow-hidden rounded-lg border text-right transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#1B7F3A] ring-2 ring-[#1B7F3A]/30'
                            : 'border-[#DCE3DE] dark:border-[#343E38] hover:border-[#1B7F3A]/60'
                        }`}
                      >
                        <div className="aspect-square w-full overflow-hidden bg-[#162019]">
                          <img
                            src={scene.imageUrl}
                            alt={scene.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="px-1.5 py-1 bg-white dark:bg-[#1A201C] text-[10px] font-bold text-[#1E2421] dark:text-[#E8EFEA] truncate">
                          {scene.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Direct Layer Text Editors */}
            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-[#1E2421] dark:text-[#E8EFEA] mb-1">
                  العنوان الرئيسي
                </label>
                <input
                  type="text"
                  value={design.headline.text}
                  onFocus={() => onSelectLayer('headline')}
                  onChange={(e) =>
                    onUpdateDesign((prev) => ({
                      ...prev,
                      headline: { ...prev.headline, text: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[#1E2421] dark:text-[#E8EFEA]">العنوان الفرعي</label>
                  <label className="flex items-center gap-1 text-[11px] text-[#5F6D64] dark:text-[#9BA8A0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={design.subheadline.visible}
                      onChange={(e) =>
                        onUpdateDesign((prev) => ({
                          ...prev,
                          subheadline: { ...prev.subheadline, visible: e.target.checked },
                        }))
                      }
                      className="accent-[#1B7F3A]"
                    />
                    <span>إظهار</span>
                  </label>
                </div>
                <input
                  type="text"
                  value={design.subheadline.text}
                  onFocus={() => onSelectLayer('subheadline')}
                  onChange={(e) =>
                    onUpdateDesign((prev) => ({
                      ...prev,
                      subheadline: { ...prev.subheadline, text: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[#1E2421] dark:text-[#E8EFEA]">النص الأساسي / الحديث / الدعوة</label>
                  <label className="flex items-center gap-1 text-[11px] text-[#5F6D64] dark:text-[#9BA8A0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={design.body.visible}
                      onChange={(e) =>
                        onUpdateDesign((prev) => ({
                          ...prev,
                          body: { ...prev.body, visible: e.target.checked },
                        }))
                      }
                      className="accent-[#1B7F3A]"
                    />
                    <span>إظهار</span>
                  </label>
                </div>
                <textarea
                  rows={4}
                  value={design.body.text}
                  onFocus={() => onSelectLayer('body')}
                  onChange={(e) =>
                    onUpdateDesign((prev) => ({
                      ...prev,
                      body: { ...prev.body, text: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg focus:outline-none focus:border-[#1B7F3A] leading-relaxed"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[#1E2421] dark:text-[#E8EFEA]">الشريط السفلي / الختام</label>
                  <label className="flex items-center gap-1 text-[11px] text-[#5F6D64] dark:text-[#9BA8A0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={design.featureStrip.visible}
                      onChange={(e) =>
                        onUpdateDesign((prev) => ({
                          ...prev,
                          featureStrip: { ...prev.featureStrip, visible: e.target.checked },
                        }))
                      }
                      className="accent-[#1B7F3A]"
                    />
                    <span>إظهار</span>
                  </label>
                </div>
                <input
                  type="text"
                  value={design.featureStrip.text}
                  onFocus={() => onSelectLayer('featureStrip')}
                  onChange={(e) =>
                    onUpdateDesign((prev) => ({
                      ...prev,
                      featureStrip: { ...prev.featureStrip, text: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
                />
              </div>

              {design.mode === 'products' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-[#1E2421] dark:text-[#E8EFEA]">وسم الوزن / العرض</label>
                    <label className="flex items-center gap-1 text-[11px] text-[#5F6D64] dark:text-[#9BA8A0] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={design.weightBadge.visible}
                        onChange={(e) =>
                          onUpdateDesign((prev) => ({
                            ...prev,
                            weightBadge: { ...prev.weightBadge, visible: e.target.checked },
                          }))
                        }
                        className="accent-[#1B7F3A]"
                      />
                      <span>إظهار</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="1000g"
                      value={design.weightBadge.text}
                      onChange={(e) => {
                        const nextWeight = applyWordRules(e.target.value, wordRules);
                        onUpdateDesign((prev) => {
                          const prevWeight = prev.weightBadge.text;
                          const prevCopy = prev.product.packagingCopy ?? DEFAULT_PACKAGING_COPY;
                          const autoSubtext =
                            prev.weightBadge.subtext === 'وزن صافي' ||
                            prev.weightBadge.subtext === 'الوزن الصافي' ||
                            prev.weightBadge.subtext === 'العبوة المتوفرة'
                              ? /\d+\s*(g|kg|جم|كجم)/i.test(nextWeight)
                                ? 'الوزن الصافي'
                                : 'العبوة المتوفرة'
                              : prev.weightBadge.subtext;
                          return {
                            ...prev,
                            weightBadge: {
                              ...prev.weightBadge,
                              text: nextWeight,
                              subtext: autoSubtext,
                            },
                            product: {
                              ...prev.product,
                              packagingCopy: {
                                ...prevCopy,
                                enabled: true,
                                weightLabel: nextWeight,
                              },
                            },
                            featureStrip:
                              prevWeight &&
                              prev.featureStrip.text.includes(prevWeight) &&
                              nextWeight.trim()
                                ? {
                                    ...prev.featureStrip,
                                    text: prev.featureStrip.text.split(prevWeight).join(nextWeight),
                                  }
                                : prev.featureStrip,
                          };
                        });
                      }}
                      className="px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="وزن صافي"
                      value={design.weightBadge.subtext}
                      onChange={(e) =>
                        onUpdateDesign((prev) => ({
                          ...prev,
                          weightBadge: { ...prev.weightBadge, subtext: e.target.value },
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg"
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onOpenCaptionModal}
                className="w-full py-2 px-3 bg-[#FAFBF9] dark:bg-[#202622] border border-[#DCE3DE] dark:border-[#343E38] text-[#1E2421] dark:text-[#E8EFEA] text-xs font-bold rounded-lg hover:bg-[#EFF3F0] cursor-pointer"
              >
                نسخ منشور الواتساب والسوشيال ميديا
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: SEARCHABLE INDEXEDDB LIBRARY + FAVORITES + ONLINE SYNC */}
        {activeTab === 'library' && (
          <div className="space-y-3">
            {/* Search & Favorites Filter */}
            <div className="flex gap-1.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#64736A] dark:text-[#8E9B93] absolute right-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث في المكتبة..."
                  className="w-full pr-8 pl-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
                />
              </div>
              <button
                type="button"
                onClick={() => setOnlyFavorites((f) => !f)}
                title="عرض المفضلة فقط"
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer flex items-center gap-1 ${
                  onlyFavorites
                    ? 'border-[#F5B800] bg-[#FFFBEB] dark:bg-[#2C2410] text-[#9A6B00] dark:text-[#FCD34D]'
                    : 'border-[#DCE3DE] dark:border-[#343E38] text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-[#F5F7F5] dark:hover:bg-[#202622]'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-[#F5B800] text-[#F5B800]' : ''}`} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={subCategoryFilter}
                onChange={(e) => setSubCategoryFilter(e.target.value)}
                className="flex-1 px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
              >
                <option value="all">كل الأقسام ({modeLibrary.length})</option>
                {subCategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={isSyncing}
                onClick={onSyncLibrary}
                className="px-2.5 py-1.5 text-[11px] font-bold border border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80] rounded-lg hover:bg-[#F3FBF5] dark:hover:bg-[#1E2B23] cursor-pointer flex items-center gap-1 whitespace-nowrap disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>تحديث المكتبة</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {filteredLibrary.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#64736A] dark:text-[#8E9B93]">
                  لا توجد نتائج مطابقة للبحث في هذا القسم.
                </div>
              ) : (
                filteredLibrary.map((item) => {
                  const previewTexts = buildFilteredLibraryTexts(item);
                  const isEditingThis = editingLibId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl border border-[#E2E8E4] dark:border-[#2E3631] bg-white dark:bg-[#202622] space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA]">
                            {applyWordRules(item.title, wordRules)}
                          </div>
                          <div className="text-[11px] text-[#64736A] dark:text-[#8E9B93]">
                            {item.subCategory}
                            {item.attribution ? ` · ${item.attribution}` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(item.id)}
                          className="p-1 cursor-pointer text-[#64736A] dark:text-[#8E9B93] hover:text-[#F5B800]"
                          title="إضافة للمفضلة"
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              item.isFavorite ? 'fill-[#F5B800] text-[#F5B800]' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {isEditingThis ? (
                        <div className="space-y-2 p-2.5 rounded-lg bg-[#FAFBF9] dark:bg-[#202622] border border-[#CBE6D2]">
                          <input
                            type="text"
                            value={editingDraft.headline}
                            onChange={(e) =>
                              setEditingDraft((d) => ({ ...d, headline: e.target.value }))
                            }
                            placeholder="العنوان الرئيسي"
                            className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                          />
                          <textarea
                            rows={3}
                            value={editingDraft.body}
                            onChange={(e) =>
                              setEditingDraft((d) => ({ ...d, body: e.target.value }))
                            }
                            placeholder="النص الأساسي"
                            className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622] leading-relaxed"
                          />
                          <input
                            type="text"
                            value={editingDraft.closing}
                            onChange={(e) =>
                              setEditingDraft((d) => ({ ...d, closing: e.target.value }))
                            }
                            placeholder="الختام / الشريط السفلي"
                            className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingLibId(null)}
                              className="px-2.5 py-1 text-[11px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] cursor-pointer"
                            >
                              إلغاء
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                applyLibraryTextsToCanvas(editingDraft);
                                setEditingLibId(null);
                              }}
                              className="px-3 py-1 text-[11px] font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" />
                              <span>تطبيق النص المعدّل</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-xs text-[#37413B] leading-relaxed">
                            {previewTexts.body}
                          </p>
                          <div className="flex items-center justify-between pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingDraft(previewTexts);
                                setEditingLibId(item.id);
                              }}
                              className="text-[11px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white flex items-center gap-1 cursor-pointer"
                            >
                              <PenLine className="w-3 h-3" />
                              <span>تعديل قبل التطبيق</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => applyLibraryMessage(item)}
                              className="text-xs font-bold text-[#1B7F3A] hover:underline underline-offset-4 cursor-pointer"
                            >
                              تطبيق على التصميم
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ADAPTIVE TEMPLATES & CUSTOM TEMPLATES */}
        {activeTab === 'templates' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={onSaveCustomTemplate}
              className="w-full py-2 px-3 border border-dashed border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80] text-xs font-bold rounded-xl hover:bg-[#F3FBF5] dark:hover:bg-[#1E2B23] cursor-pointer flex items-center justify-center gap-1.5"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>حفظ التصميم الحالي كقالب مخصص</span>
            </button>

            {modeCustomTemplates.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-[#5F6D64] dark:text-[#9BA8A0]">قوالبك المخصصة</h3>
                {modeCustomTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="p-3 rounded-xl border border-[#E2E8E4] dark:border-[#2E3631] bg-[#FAFBF9] dark:bg-[#202622] flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectTemplate(tpl)}
                      className="flex-1 text-right cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA]">{tpl.name}</div>
                      <div className="text-[11px] text-[#64736A] dark:text-[#8E9B93]">{tpl.description}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomTemplate(tpl.id)}
                      className="p-1.5 text-[#C62828] hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-[#5F6D64] dark:text-[#9BA8A0]">
                قوالب {CATEGORY_META[design.mode].shortLabel}
              </h3>
              {builtInTemplates.map((tpl) => {
                const isSelected = design.templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onSelectTemplate(tpl)}
                    className={`w-full text-right p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#1B7F3A] bg-[#F3FBF5] dark:bg-[#1E2B23]'
                        : 'border-[#E2E8E4] dark:border-[#2E3631] bg-white dark:bg-[#202622] hover:border-[#1B7F3A]/45'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA]">{tpl.name}</span>
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: tpl.previewAccent }}
                      />
                    </div>
                    <p className="text-[11px] text-[#5F6D64] dark:text-[#9BA8A0] leading-relaxed">{tpl.description}</p>
                  </button>
                );
              })}
            </div>
            {/* Smart v2.0.0 Design Presets */}
            {designPresets.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#E2E8E4] dark:border-[#2E3631]">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#5F6D64] dark:text-[#9BA8A0]">
                    أنماط التصميم الذكية (v2.0)
                  </h3>
                  <span className="text-[10px] font-semibold text-[#64736A] dark:text-[#8E9B93]">
                    لوحة ألوان + خط + مقاس
                  </span>
                </div>
                {[...designPresets]
                  .sort((a, b) => Number(b.category === design.mode) - Number(a.category === design.mode))
                  .map((preset) => {
                    const isCurrentCategory = preset.category === design.mode;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onApplyDesignPreset(preset)}
                        className={`w-full text-right p-3 rounded-xl border transition-all cursor-pointer ${
                          isCurrentCategory
                            ? 'border-[#1B7F3A]/45 bg-[#F8FCF9] dark:bg-[#1C2720] hover:border-[#1B7F3A]'
                            : 'border-[#E2E8E4] dark:border-[#2E3631] bg-white dark:bg-[#202622] hover:border-[#1B7F3A]/45'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA]">{preset.name}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/10"
                              style={{ backgroundColor: preset.palette.primary }}
                            />
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/10"
                              style={{ backgroundColor: preset.palette.accent }}
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#5F6D64] dark:text-[#9BA8A0] gap-2">
                          <span className="truncate">
                            {CATEGORY_META[preset.category].shortLabel} · {preset.badgeLabel}
                          </span>
                          <span className="tabular-nums shrink-0">
                            {ASPECT_RATIOS[preset.aspectRatio].subtitle} · {preset.fontFamily}
                          </span>
                        </div>
                      </button>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PROCEDURAL SCENE GENERATOR, MEDIA UPLOADS & SAVED ASSETS */}
        {activeTab === 'scenes' && (
          <div className="space-y-4">
            {/* Curated Real Photo Scenes: Mosques, Quran & Tasbih, Yemen Historical Landmarks */}
            <div className="p-3 rounded-xl bg-[#FAFBF9] dark:bg-[#202622] border border-[#E2E8E4] dark:border-[#2E3631] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA]">
                    صور ومشاهد مصوّرة جاهزة
                  </h3>
                  <p className="text-[10px] text-[#64736A] dark:text-[#8E9B93]">
                    مساجد ومصحف ومسبحة للجمعة ومعالم يمنية تاريخية
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllPhotoScenes((v) => !v)}
                  className="px-2 py-1 text-[10px] font-bold rounded-md border border-[#DCE3DE] dark:border-[#343E38] bg-white dark:bg-[#191F1B] text-[#1B7F3A] dark:text-[#4ADE80] cursor-pointer whitespace-nowrap"
                >
                  {showAllPhotoScenes ? 'المقترح للقسم' : `كل الصور (${PHOTO_SCENE_CATALOG.length})`}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {displayedPhotoScenes.map((scene) => {
                  const isSelected =
                    !design.background.customUrl && design.background.presetScene === scene.id;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => handleApplyPhotoScene(scene)}
                      className={`group overflow-hidden rounded-xl border text-right transition-all cursor-pointer bg-white dark:bg-[#191F1B] ${
                        isSelected
                          ? 'border-[#1B7F3A] ring-2 ring-[#1B7F3A]/25'
                          : 'border-[#DCE3DE] dark:border-[#343E38] hover:border-[#1B7F3A]/60'
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#162019]">
                        <img
                          src={scene.imageUrl}
                          alt={scene.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        {isSelected && (
                          <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#1B7F3A] text-white text-[9px] font-bold shadow">
                            <Check className="w-2.5 h-2.5" />
                            <span>مُفعّلة</span>
                          </span>
                        )}
                      </div>
                      <div className="p-2 space-y-0.5">
                        <div className="text-[11px] font-bold text-[#1E2421] dark:text-[#E8EFEA] truncate">
                          {scene.title}
                        </div>
                        <div className="text-[9.5px] font-medium text-[#64736A] dark:text-[#8E9B93] truncate">
                          {scene.categoryTag}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Procedural Scene Studio */}
            <div className="p-3 rounded-xl bg-[#FAFBF9] dark:bg-[#202622] border border-[#E2E8E4] dark:border-[#2E3631] space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA]">توليد خلفية أو مشهد</h3>
                <span className="text-[10px] text-[#64736A] dark:text-[#8E9B93]">توليد محلي فوري</span>
              </div>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={scenePrompt}
                  onChange={(e) => setScenePrompt(e.target.value)}
                  placeholder="وصف المشهد (مثال: فوانيس ذهبية، طاولة إفطار)"
                  className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                />
                <button
                  type="button"
                  onClick={() => handleGenerateScene(scenePrompt)}
                  className="px-3 py-1.5 bg-[#1B7F3A] text-white text-xs font-bold rounded-lg hover:bg-[#15642D] cursor-pointer whitespace-nowrap"
                >
                  إنشاء
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#5F6D64] dark:text-[#9BA8A0]">اقتراحات سريعة للقسم:</div>
                <div className="flex flex-wrap gap-1.5">
                  {modeScenePresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setScenePrompt(preset.prompt);
                        handleGenerateScene(preset.prompt, preset.motif);
                      }}
                      className="px-2.5 py-1 text-[11px] font-bold border border-[#DCE3DE] dark:border-[#343E38] bg-white dark:bg-[#202622] text-[#1E2421] dark:text-[#E8EFEA] rounded-lg hover:border-[#1B7F3A] hover:text-[#1B7F3A] cursor-pointer"
                    >
                      {preset.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Built-in Scene Presets & Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#5F6D64] dark:text-[#9BA8A0]">
                المشاهد المدمجة والمرجعية
              </label>
              <select
                value={design.background.presetScene}
                onChange={(e) =>
                  onUpdateDesign((prev) => ({
                    ...prev,
                    background: {
                      ...prev.background,
                      customUrl: null,
                      presetScene: e.target.value as ScenePresetId,
                    },
                  }))
                }
                className="w-full px-3 py-2 text-xs font-semibold border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
              >
                {SCENE_OPTIONS.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.label}
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => bgInputRef.current?.click()}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold border border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80] rounded-lg hover:bg-[#F3FBF5] dark:hover:bg-[#1E2B23] cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>رفع خلفية</span>
                </button>
                {design.background.customUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        background: { ...prev.background, customUrl: null },
                      }))
                    }
                    className="px-2.5 py-2 text-xs border border-[#DCE3DE] dark:border-[#343E38] text-[#C62828] rounded-lg hover:bg-red-50 cursor-pointer"
                    title="استعادة المشهد"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <input
                ref={bgInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload(e, 'background')}
              />
            </div>

            {/* Product Image Uploader */}
            <div className="space-y-2 pt-2 border-t border-[#E2E8E4] dark:border-[#2E3631]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#5F6D64] dark:text-[#9BA8A0]">طبقة المنتج</span>
                <label className="flex items-center gap-1 text-[11px] text-[#5F6D64] dark:text-[#9BA8A0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={design.product.visible}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        product: { ...prev.product, visible: e.target.checked },
                      }))
                    }
                    className="accent-[#1B7F3A]"
                  />
                  <span>إظهار</span>
                </label>
              </div>
              <select
                value={design.product.presetId}
                onChange={(e) => {
                  const val = e.target.value as ProductPresetId;
                  onUpdateDesign((prev) => ({
                    ...prev,
                    product: {
                      ...prev.product,
                      visible: val !== 'none',
                      presetId: val,
                      customUrl: val === 'custom' ? prev.product.customUrl : null,
                    },
                  }));
                }}
                className="w-full px-3 py-2 text-xs font-semibold border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
              >
                <option value="chicken-bag">عبوة دجاج مجمد كلاسيك (أخضر/أبيض)</option>
                <option value="chicken-gold-bag">عبوة دجاج مجمد ذهبي فاخر 1500g</option>
                <option value="chicken-dome-bag">عبوة دجاج طازج مقوسة بنافذة</option>
                <option value="chilled-chicken-whole">دجاج مبرد مذبوح بدون كيس</option>
                <option value="chicken-breasts-bag">عبوة صدور دجاج</option>
                <option value="chicken-thighs-bag">عبوة فخوذ دجاج</option>
                <option value="chicken-wings-bag">عبوة أجنحة دجاج</option>
                <option value="chicken-fillet-pack">عبوة مسحب شرائح</option>
                <option value="chicken-cylinder">أسطوانة دقة دجاج (مفروم)</option>
                <option value="liver-cylinder">أسطوانة كبدة دجاج</option>
                <option value="chicken-tray">طبق كبدة دجاج مغلف</option>
                <option value="egg-tray">طبق بيض 30 بيضة</option>
                <option value="egg-bowl">سلة بيض الزيلعي</option>
                <option value="custom">صورة منتج حقيقية / مرفوعة</option>
                <option value="none">بدون صورة منتج</option>
              </select>

              {/* أزرار التبديل السريع بين العبوات المصنفة حسب النوع */}
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {[
                  { id: 'chicken-bag' as const, label: 'كيس مجمد كلاسيك', group: 'دجاج كامل' },
                  { id: 'chicken-gold-bag' as const, label: 'كيس ذهبي 1500g', group: 'دجاج كامل' },
                  { id: 'chicken-dome-bag' as const, label: 'عبوة طازج مقوسة', group: 'دجاج كامل' },
                  { id: 'chilled-chicken-whole' as const, label: 'مبرد بدون كيس', group: 'دجاج كامل' },
                  { id: 'chicken-breasts-bag' as const, label: 'عبوة صدور', group: 'قطع الدجاج' },
                  { id: 'chicken-thighs-bag' as const, label: 'عبوة فخوذ', group: 'قطع الدجاج' },
                  { id: 'chicken-wings-bag' as const, label: 'عبوة أجنحة', group: 'قطع الدجاج' },
                  { id: 'chicken-fillet-pack' as const, label: 'عبوة مسحب', group: 'قطع الدجاج' },
                  { id: 'chicken-cylinder' as const, label: 'دقة دجاج (مفروم)', group: 'مفروم وأحشاء' },
                  { id: 'liver-cylinder' as const, label: 'أسطوانة كبدة', group: 'مفروم وأحشاء' },
                  { id: 'chicken-tray' as const, label: 'طبق كبدة دجاج', group: 'مفروم وأحشاء' },
                  { id: 'egg-tray' as const, label: 'طبق 30 بيضة', group: 'البيض الطازج' },
                ].map((shape) => {
                  const isActiveShape = design.product.presetId === shape.id && !design.product.customUrl;
                  return (
                    <button
                      key={shape.id}
                      type="button"
                      onClick={() => {
                        onUpdateDesign((prev) => ({
                          ...prev,
                          product: {
                            ...prev.product,
                            visible: true,
                            presetId: shape.id,
                            customUrl: null,
                          },
                        }));
                      }}
                      className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-right transition-colors cursor-pointer ${
                        isActiveShape
                          ? 'bg-[#1B7F3A] text-white border-[#1B7F3A]'
                          : 'bg-white dark:bg-[#202622] text-[#1E2421] dark:text-[#E8EFEA] border-[#DCE3DE] dark:border-[#343E38] hover:border-[#1B7F3A]'
                      }`}
                    >
                      <ProductPackagingThumbnail
                        presetId={shape.id}
                        productName={shape.label}
                        className="w-8 h-8"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[10.5px] font-extrabold truncate">{shape.label}</div>
                        <div
                          className={`text-[8.5px] font-semibold truncate ${
                            isActiveShape ? 'text-white/80' : 'text-[#5F6D64] dark:text-[#9BA8A0]'
                          }`}
                        >
                          {shape.group}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* صور منتجات الزيلعي الحقيقية */}
              <div className="pt-1.5 space-y-1">
                <div className="text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0]">
                  صور أرشيف منتجات الزيلعي الحقيقية:
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    {
                      label: 'كيس الدجاج',
                      url: '/assets/aistudio/IMG_________________a3c355f8.jpg',
                    },
                    {
                      label: 'تشكيلة العبوات',
                      url: '/assets/aistudio/IMG_________________07042a3a.jpg',
                    },
                    {
                      label: 'ذهبي وقطع',
                      url: '/assets/aistudio/IMG-20261028-WA0005_7961ecd1.jpg',
                    },
                    {
                      label: 'دجاج مبرد',
                      url: '/assets/aistudio/IMG-20261031-WA0004_af873931.jpg',
                    },
                    {
                      label: 'دقة دجاج',
                      url: '/assets/aistudio/IMG-20261113-WA0001_f79473f8.jpg',
                    },
                    {
                      label: 'بيض طازج',
                      url: '/assets/aistudio/IMG-20261214-WA0007_588565f2.jpg',
                    },
                    {
                      label: 'دجاج مجمد',
                      url: '/assets/aistudio/IMG-20261123-WA0015_79986b56.jpg',
                    },
                    {
                      label: 'استوديو مطبخ',
                      url: zailaiChickenKitchenImg,
                    },
                  ].map((item) => (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => {
                        onUpdateDesign((prev) => ({
                          ...prev,
                          product: {
                            ...prev.product,
                            visible: true,
                            presetId: 'custom',
                            customUrl: item.url,
                            originalUrl: item.url,
                          },
                        }));
                      }}
                      className={`flex flex-col items-center gap-1 p-1 rounded-lg border text-center transition-all cursor-pointer ${
                        design.product.customUrl === item.url
                          ? 'border-[#1B7F3A] bg-[#1B7F3A]/10 ring-1 ring-[#1B7F3A]'
                          : 'border-[#DCE3DE] dark:border-[#343E38] hover:border-[#1B7F3A]'
                      }`}
                    >
                      <img
                        src={item.url}
                        alt={item.label}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-square object-cover rounded"
                      />
                      <span className="text-[9.5px] font-bold truncate max-w-full">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => productInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold border border-[#DCE3DE] dark:border-[#343E38] text-[#1E2421] dark:text-[#E8EFEA] rounded-lg hover:bg-[#F5F7F5] dark:hover:bg-[#202622] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>رفع صورة منتج (PNG / JPG)</span>
              </button>
              <input
                ref={productInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload(e, 'product')}
              />

              {design.product.visible && design.product.presetId !== 'none' && (
                <ProductEnhancerPanel
                  product={design.product}
                  aiAvailable={aiAvailable}
                  wordRules={wordRules}
                  onUpdateDesign={onUpdateDesign}
                  onSaveAsset={onSaveAsset}
                />
              )}
            </div>

            {/* Saved Generated & Uploaded Assets */}
            {savedAssets.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#E2E8E4] dark:border-[#2E3631]">
                <h4 className="text-xs font-bold text-[#5F6D64] dark:text-[#9BA8A0]">
                  الأصول المحفوظة ({savedAssets.length})
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {savedAssets.map((asset) => (
                    <div
                      key={asset.id}
                      className="group relative border border-[#E2E8E4] dark:border-[#2E3631] rounded-lg overflow-hidden aspect-square bg-[#F5F7F5] dark:bg-[#141716]"
                    >
                      <img
                        src={asset.dataUrl}
                        alt={asset.name}
                        className="w-full h-full object-cover cursor-pointer"
                        onClick={() => {
                          onUpdateDesign((prev) =>
                            asset.kind === 'product'
                              ? {
                                  ...prev,
                                  product: {
                                    ...prev.product,
                                    visible: true,
                                    presetId: 'custom',
                                    customUrl: asset.dataUrl,
                                    originalUrl: asset.dataUrl,
                                    bgRemoved: false,
                                  },
                                }
                              : {
                                  ...prev,
                                  background: { ...prev.background, customUrl: asset.dataUrl },
                                }
                          );
                          if (asset.kind === 'product') {
                            onSelectLayer('productImage');
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => onDeleteAsset(asset.id)}
                        className="absolute top-1 left-1 p-1 rounded bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
