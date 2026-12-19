export type StudioMode =
  | 'products'
  | 'friday'
  | 'yemen_national'
  | 'eids'
  | 'weddings'
  | 'condolences';

export type EditorMode = 'quick' | 'studio';

export type MessageTone = 'corporate' | 'personal' | 'promotional';

export type AspectRatioId = 'square' | 'portrait' | 'story';

export type ArabicFontFamily = 'Cairo' | 'Tajawal' | 'Amiri' | 'Aref Ruqaa';

export type TextAlign = 'right' | 'center' | 'left';

export type FilterPreset = 'natural' | 'warm-gold' | 'fresh-crisp' | 'studio-dark';

export type ScenePresetId =
  | 'studio-dark-green'
  | 'duqqa-emerald-arc'
  | 'sunlit-kitchen'
  | 'breakfast-wood'
  | 'quality-shield-pedestal'
  | 'journey-geometric-overlay'
  | 'city-coverage-emerald'
  | 'golden-mosque-lantern'
  | 'mosque-window'
  | 'friday-sunlit-marble'
  | 'friday-emerald-curve'
  | 'mawlid-white-botanical'
  | 'emerald-arabesque'
  | 'eid-festive-gold'
  | 'yemen-patriotic-gold'
  | 'wedding-floral-gold'
  | 'wedding-royal-crest'
  | 'wedding-emerald-eagle'
  | 'condolence-dignified'
  | 'ref-chicken-dark'
  | 'ref-chicken-kitchen'
  | 'studio-chicken-kitchen'
  | 'ref-minced-duqqa'
  | 'ref-eggs-morning'
  | 'ref-friday-mosque'
  | 'ref-friday-rajab'
  | 'photo-friday-mosque-golden'
  | 'photo-friday-quran-tasbih'
  | 'photo-friday-mosque-interior'
  | 'photo-landmark-old-sanaa'
  | 'photo-landmark-dar-alhajar'
  | 'photo-landmark-shibam';

export type ProductPresetId =
  | 'none'
  | 'chicken-bag'
  | 'chicken-gold-bag'
  | 'chilled-chicken-whole'
  | 'chicken-fillet-pack'
  | 'chicken-breasts-bag'
  | 'chicken-thighs-bag'
  | 'chicken-wings-bag'
  | 'chicken-cylinder'
  | 'liver-cylinder'
  | 'egg-tray'
  | 'egg-bowl'
  | 'chicken-dome-bag'
  | 'chicken-tray'
  | 'custom';

export type WeddingMode = 'invitation' | 'congratulation';

export type LayerKey =
  | 'headline'
  | 'subheadline'
  | 'body'
  | 'featureStrip'
  | 'weightBadge'
  | 'productImage'
  | 'groomPhoto'
  | 'logoBlock'
  | 'tollFreeBadge'
  | 'socialBlock';

export type AnyLayerId = LayerKey | `custom_${string}` | 'background';

export type StudioToolId = 'select' | 'hand' | 'text' | 'shape' | 'image' | 'zoom';

export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'soft-light'
  | 'darken'
  | 'lighten';

export interface LayerTransformMeta {
  rotation?: number;
  opacity?: number;
  blendMode?: BlendMode;
  locked?: boolean;
}

export type ShapeVariant =
  | 'rect'
  | 'rounded'
  | 'circle'
  | 'pill'
  | 'badge-star'
  | 'line'
  | 'frame';

export interface CustomCanvasLayer {
  id: `custom_${string}`;
  kind: 'text' | 'shape' | 'image';
  name: string;
  visible: boolean;
  locked: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  blendMode: BlendMode;
  // Text properties
  text?: string;
  fontSize?: number;
  fontFamily?: ArabicFontFamily;
  fontWeight?: number;
  color?: string;
  align?: TextAlign;
  lineHeight?: number;
  letterSpacing?: number;
  shadowEnabled?: boolean;
  shadowBlur?: number;
  shadowColor?: string;
  strokeWidth?: number;
  strokeColor?: string;
  backdropEnabled?: boolean;
  backdropColor?: string;
  backdropOpacity?: number;
  // Shape properties
  shapeVariant?: ShapeVariant;
  fillColor?: string;
  fillGradient?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  shadow?: boolean;
  // Image properties
  imageUrl?: string;
  objectFit?: 'contain' | 'cover';
  flipX?: boolean;
  flipY?: boolean;
  brightness?: number;
  contrast?: number;
  saturate?: number;
  blur?: number;
}

export const DEFAULT_BUILTIN_LAYER_ORDER: LayerKey[] = [
  'productImage',
  'groomPhoto',
  'weightBadge',
  'featureStrip',
  'body',
  'subheadline',
  'headline',
  'socialBlock',
  'tollFreeBadge',
  'logoBlock',
];

export interface AspectRatioSpec {
  id: AspectRatioId;
  label: string;
  subtitle: string;
  width: number;
  height: number;
}

export const ASPECT_RATIOS: Record<AspectRatioId, AspectRatioSpec> = {
  square: {
    id: 'square',
    label: 'مربع',
    subtitle: '1080×1080',
    width: 1080,
    height: 1080,
  },
  portrait: {
    id: 'portrait',
    label: 'بوستر طولي',
    subtitle: '1080×1350',
    width: 1080,
    height: 1350,
  },
  story: {
    id: 'story',
    label: 'حالة واتساب',
    subtitle: '1080×1920',
    width: 1080,
    height: 1920,
  },
};

export const CATEGORY_META: Record<
  StudioMode,
  { label: string; shortLabel: string; description: string }
> = {
  products: {
    label: 'إعلانات المنتجات والعروض',
    shortLabel: 'المنتجات',
    description: 'تصاميم تسويقية للبيض الطازج والدجاج المجمد والعروض',
  },
  friday: {
    label: 'الجمعة والمناسبات الدينية',
    shortLabel: 'الجمعة',
    description: 'أحاديث صحيحة، أدعية مأثورة، جمعة رجب ورمضان',
  },
  yemen_national: {
    label: 'الأعياد الوطنية اليمنية',
    shortLabel: 'الوطنية',
    description: '26 سبتمبر، 14 أكتوبر، 30 نوفمبر، 22 مايو',
  },
  eids: {
    label: 'الأعياد الدينية',
    shortLabel: 'الأعياد',
    description: 'عيد الفطر المبارك وعيد الأضحى ومواعيد الدوام',
  },
  weddings: {
    label: 'مناسبات الأعراس والأفراح',
    shortLabel: 'الأعراس',
    description: 'دعوات الزفاف وتهاني الزواج والمناسبات العائلية',
  },
  condolences: {
    label: 'رسائل التعازي والمواساة',
    shortLabel: 'التعازي',
    description: 'صيغ تعزية ومواساة رسمية وشخصية رصينة',
  },
};

export interface TargetNumberItem {
  id: string;
  label: string;
  phone: string;
  isPrimary?: boolean;
}

export interface BrandKit {
  companyName: string;
  primaryColor: string;
  secondaryColor: string;
  darkColor: string;
  tollFreeLabel: string;
  tollFreeNumber: string;
  facebook: string;
  instagram: string;
  whatsapp: string;
  customLogoUrl: string | null;
  remoteSyncUrl: string;
  targetNumbers: TargetNumberItem[];
  webhookUrl: string;
}

export type PrepEventType = 'weekly_friday' | 'fixed_date' | 'custom_date';

export interface PreparationRule {
  id: string;
  title: string;
  category: StudioMode;
  eventType: PrepEventType;
  monthDay?: string; // MM-DD for fixed holidays
  customDateIso?: string; // YYYY-MM-DDTHH:mm
  leadHours: number;
  recommendedAspectRatio: AspectRatioId;
  templateId: string;
  recipientId?: string;
  enabled: boolean;
  lastTriggeredForEventKey?: string;
}

export interface ReadyDraftItem {
  id: string;
  ruleId?: string;
  eventKey?: string;
  eventTitle: string;
  eventDateIso: string;
  category: StudioMode;
  templateId: string;
  aspectRatio: AspectRatioId;
  scenePreset: ScenePresetId;
  posterText: {
    headline: string;
    subheadline: string;
    body: string;
    featureStrip: string;
  };
  socialCaption: string;
  preferredRecipientPhone?: string;
  preferredRecipientLabel?: string;
  status: 'ready' | 'sent';
  createdAt: number;
  sentTo?: string[];
  isNewUnread?: boolean;
  isDailyGift?: boolean;
  styleToneLabel?: 'فاخر' | 'إعلاني' | 'تسويقي';
  productCatalogId?: string;
  productPresetId?: ProductPresetId;
  productWeight?: string;
  productCustomImageUrl?: string | null;
}

export interface DynamicContext {
  tone: MessageTone;
  weddingMode: WeddingMode;
  includeCorporateSignature: boolean;
  groomName: string;
  brideName: string;
  hostName: string;
  family1: string;
  family2: string;
  eventDay: string;
  eventDate: string;
  eventLocation: string;
  deceasedName: string;
  familyName: string;
  recipientName: string;
  autoFitTypography: boolean;
}

export interface TextLayerConfig {
  id: 'headline' | 'subheadline' | 'body';
  label: string;
  visible: boolean;
  text: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
  fontFamily: ArabicFontFamily;
  fontWeight: number;
  color: string;
  align: TextAlign;
  lineHeight: number;
  letterSpacing?: number;
  shadowEnabled: boolean;
  shadowBlur: number;
  shadowColor: string;
  strokeWidth: number;
  strokeColor: string;
  backdropEnabled: boolean;
  backdropColor: string;
  backdropOpacity: number;
}

export interface FeatureStripConfig {
  visible: boolean;
  text: string;
  x: number;
  y: number;
  width: number;
  bgColor: string;
  textColor: string;
  fontSize: number;
  styleVariant: 'banner' | 'card' | 'underline';
}

export interface WeightBadgeConfig {
  visible: boolean;
  text: string;
  subtext: string;
  x: number;
  y: number;
  bgColor: string;
  textColor: string;
  scale: number;
}

export interface WordRule {
  blocked: string;
  replacement?: string;
}

export interface WordFilterRule extends WordRule {
  id: string;
  enabled: boolean;
}

export interface ProductPackagingCopy {
  enabled: boolean;
  brandTitle: string;
  englishTitle: string;
  badgePrimary: string;
  productType: string;
  tagline: string;
  englishTagline: string;
  weightLabel: string;
  weightBadgeShape?: 'circle' | 'pill' | 'square';
  badge1: string;
  badge2: string;
  badge3: string;
  overlayOnCustomImage?: boolean;
}

export const DEFAULT_PACKAGING_COPY: ProductPackagingCopy = {
  enabled: true,
  brandTitle: 'الزيلعي',
  englishTitle: 'Zailai',
  badgePrimary: 'بلدي 100%',
  productType: 'دجاج مجمّد · Frozen Chicken',
  tagline: 'دجاج مجمد بدون أحشاء',
  englishTagline: 'Whole chicken without giblets',
  weightLabel: '1000g',
  weightBadgeShape: 'circle',
  badge1: 'مغذي نباتياً',
  badge2: 'درجة أولى',
  badge3: 'مذبوح باليد',
  overlayOnCustomImage: false,
};

export type ProductEmblemPresetId =
  | 'chicken-default'
  | 'chicken-classic'
  | 'egg-crest'
  | 'company-crest'
  | 'custom'
  | 'none';

export interface ProductEmblemConfig {
  visible: boolean;
  preset: ProductEmblemPresetId;
  customUrl: string | null;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity: number;
  primaryColor: string;
  secondaryColor: string;
  tintCustomImage?: boolean;
  hueRotate?: number;
  showOnCustomProduct?: boolean;
}

export const DEFAULT_PRODUCT_EMBLEM: ProductEmblemConfig = {
  visible: true,
  preset: 'chicken-default',
  customUrl: null,
  x: 0,
  y: 0,
  scale: 1,
  rotation: 0,
  opacity: 100,
  primaryColor: '#D91E18',
  secondaryColor: '#16A34A',
  tintCustomImage: false,
  hueRotate: 0,
  showOnCustomProduct: false,
};

export interface ProductPackagingColors {
  bagBaseColor: string;
  stripePrimaryColor: string;
  stripeSecondaryColor: string;
  brandTitleColor: string;
  englishTitleColor: string;
  badgePrimaryColor: string;
  weightBadgeColor: string;
  badge1Color: string;
  badge2Color: string;
  badge3Color: string;
}

export const DEFAULT_PACKAGING_COLORS: ProductPackagingColors = {
  bagBaseColor: '#FFFFFF',
  stripePrimaryColor: '#16A34A',
  stripeSecondaryColor: '#FACC15',
  brandTitleColor: '#0B3D91',
  englishTitleColor: '#0B3D91',
  badgePrimaryColor: '#16A34A',
  weightBadgeColor: '#D91E18',
  badge1Color: '#16A34A',
  badge2Color: '#EAB308',
  badge3Color: '#0B3D91',
};

export interface ProductLayerConfig {
  visible: boolean;
  presetId: ProductPresetId;
  customUrl: string | null;
  originalUrl?: string | null;
  x: number;
  y: number;
  scale: number;
  brightness: number;
  contrast: number;
  saturate?: number;
  hueRotate?: number;
  sharpness?: number;
  shadow: boolean;
  softBackdrop?: boolean;
  groundedShadow?: boolean;
  autoPolished?: boolean;
  bgRemoved?: boolean;
  bgTolerance?: number;
  packagingCopy?: ProductPackagingCopy;
  emblem?: ProductEmblemConfig;
  packagingColors?: ProductPackagingColors;
}

export interface BrandPlacementConfig {
  logoVisible: boolean;
  logoX: number;
  logoY: number;
  logoScale: number;
  logoTextColor: string;
  tollFreeVisible: boolean;
  tollFreeX: number;
  tollFreeY: number;
  tollFreeScale: number;
  tollFreeLabelColor: string;
  socialVisible: boolean;
  socialX: number;
  socialY: number;
  socialScale: number;
  socialTextColor: string;
  socialScrimEnabled: boolean;
}

export interface BackgroundConfig {
  presetScene: ScenePresetId;
  customUrl: string | null;
  baseColor: string;
  accentColor: string;
  brightness: number;
  contrast: number;
  saturate: number;
  blur: number;
  filterPreset: FilterPreset;
  topScrimOpacity: number;
  bottomScrimOpacity: number;
  scrimColor: string;
}

export interface GroomPhotoConfig {
  visible: boolean;
  url: string | null;
  frameShape:
    | 'circle'
    | 'arch'
    | 'royal-pearl'
    | 'cutout-fade'
    | 'emerald-arch'
    | 'octagon-gold';
  x: number;
  y: number;
  size: number;
  zoom: number;
  panX: number;
  panY: number;
  vignette: boolean;
}

export type MotionPresetId =
  | 'none'
  | 'calm-spiritual'
  | 'golden-celebration'
  | 'product-showcase'
  | 'ken-burns-gentle';

export interface MotionConfig {
  enabled: boolean;
  preset: MotionPresetId;
  durationSec: 5 | 8 | 10;
  ambientGlow: boolean;
}

export interface PosterDesign {
  id: string;
  name: string;
  mode: StudioMode;
  templateId: string;
  aspectRatio: AspectRatioId;
  layoutPresetId?: string;
  context: DynamicContext;
  background: BackgroundConfig;
  product: ProductLayerConfig;
  groomPhoto?: GroomPhotoConfig;
  motion?: MotionConfig;
  headline: TextLayerConfig;
  subheadline: TextLayerConfig;
  body: TextLayerConfig;
  featureStrip: FeatureStripConfig;
  weightBadge: WeightBadgeConfig;
  brand: BrandPlacementConfig;
  customLayers?: CustomCanvasLayer[];
  layerOrder?: string[];
  layerMeta?: Record<string, LayerTransformMeta>;
  updatedAt: number;
}

export interface PosterTemplate {
  id: string;
  name: string;
  description: string;
  mode: StudioMode;
  previewAccent: string;
  isCustom?: boolean;
  design: Omit<PosterDesign, 'id' | 'updatedAt'>;
}

export interface LibraryMessageItem {
  id: string;
  category: StudioMode;
  subCategory: string;
  title: string;
  opening: string;
  coreText: string;
  closing: string;
  attribution?: string;
  hashtags: string[];
  isFavorite: boolean;
  isUserAdded?: boolean;
  createdAt: number;
}

export interface SavedDesignItem {
  id: string;
  title: string;
  mode: StudioMode;
  aspectRatio: AspectRatioId;
  thumbnailDataUrl?: string;
  design: PosterDesign;
  savedAt: number;
}

export interface SavedAssetItem {
  id: string;
  name: string;
  kind: 'background' | 'product' | 'generated';
  dataUrl: string;
  createdAt: number;
}

export interface DesignPresetPalette {
  primary: string;
  accent: string;
  surfaceScrim: string;
  textPrimary: string;
  textHighlight: string;
}

export interface DesignPreset {
  id: string;
  name: string;
  category: StudioMode;
  aspectRatio: AspectRatioId;
  palette: DesignPresetPalette;
  fontFamily: ArabicFontFamily;
  badgeLabel: string;
}

export interface LibraryPools {
  openings: Partial<Record<StudioMode, string[]>>;
  closings: Partial<Record<StudioMode, string[]>>;
}

export type ProductCategoryGroup =
  | 'whole_chicken'
  | 'chicken_cuts'
  | 'minced_offal'
  | 'eggs';

export interface CatalogProduct {
  id: string;
  name: string;
  englishName: string;
  defaultTagline: string;
  weights: string[];
  presetId: ProductPresetId;
  badgePrimary: string;
  customImageUrl?: string | null;
  categoryType?: 'chicken' | 'eggs';
  productGroup?: ProductCategoryGroup;
}
