import { GroomPhotoConfig, ScenePresetId, StudioMode } from '../types/studio';

/**
 * سجل القوالب والتصاميم المرجعية الداخلية للشركة (سري - للربط التصميمي والهيكلي فقط).
 * تنبيه: لا يُعرض هذا السجل ولا مسارات صوره الأصلية للمستخدمين في الواجهة،
 * وإنما تُستخلص منه الأنماط الهندسية والأطر والألوان لبناء قوالب قابلة للتعديل والتخصيص.
 */
export interface PrivateReferenceBlueprint {
  id: string;
  internalRefAsset: string;
  mode: StudioMode;
  styleArchetype: string;
  mappedScenePreset: ScenePresetId;
  mappedTemplateId: string;
  mappedGroomFrame?: GroomPhotoConfig['frameShape'];
  palette: [string, string, string];
  hiddenFromPublicUi: true;
}

export const PRIVATE_REFERENCE_BLUEPRINTS: ReadonlyArray<PrivateReferenceBlueprint> = [
  // 1. تصاميم الأعراس المرجعية (أشكال إطارات وتكوينات خاصة)
  {
    id: 'ref_wed_sadiq_01',
    internalRefAsset: 'IMG-20260925-WA0003_38aa64b0.jpg',
    mode: 'weddings',
    styleArchetype: 'صادق الفرح — بورتريه يمين متلاشي + شريط اسم ذهبي يسار',
    mappedScenePreset: 'wedding-royal-crest',
    mappedTemplateId: 'wed-zailco-sadiq-alfarah',
    mappedGroomFrame: 'cutout-fade',
    palette: ['#FAF3E4', '#C89B3C', '#8C6226'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_wed_sadiq_02',
    internalRefAsset: 'IMG-20260824-WA0008_9df3f5bf_variant.jpg',
    mode: 'weddings',
    styleArchetype: 'صادق الفرح — خلفية سماوية ذهبية دافئة مع شعارين أسفل اليسار',
    mappedScenePreset: 'wedding-royal-crest',
    mappedTemplateId: 'wed-zailco-sadiq-alfarah',
    mappedGroomFrame: 'cutout-fade',
    palette: ['#E9EEF0', '#C59234', '#26322B'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_wed_royal_pearl',
    internalRefAsset: 'IMG-20260818-WA0025_3cc8c762.jpg',
    mode: 'weddings',
    styleArchetype: 'تهنئة ودعوة ملكية — إطار لؤلؤي دائري + لوحة زمردية جانبية + شعار وطني',
    mappedScenePreset: 'wedding-emerald-eagle',
    mappedTemplateId: 'wed-royal-emerald-frame',
    mappedGroomFrame: 'royal-pearl',
    palette: ['#103B24', '#D4A843', '#F5E7BA'],
    hiddenFromPublicUi: true,
  },

  // 2. تصاميم الجمعة والمولد النبوي المرجعية
  {
    id: 'ref_fri_sunlit_marble',
    internalRefAsset: 'IMG-20260925-WA0004_9df3f5bf.jpg',
    mode: 'friday',
    styleArchetype: 'جمعة مباركة — أقواس رخامية مضيئة يميناً + علامة مائية يساراً',
    mappedScenePreset: 'friday-sunlit-marble',
    mappedTemplateId: 'fri-sunlit-arches',
    palette: ['#EDF4F7', '#1B7F3A', '#F5B800'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_fri_emerald_card',
    internalRefAsset: 'IMG-20260917-WA0045_335722a8.jpg',
    mode: 'friday',
    styleArchetype: 'جمعة مباركة — قوس زمردي حريري وبطاقة مضيئة',
    mappedScenePreset: 'friday-emerald-curve',
    mappedTemplateId: 'fri-emerald-card',
    palette: ['#167A34', '#5CA832', '#FFFFFF'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_fri_terracotta_mist',
    internalRefAsset: 'IMG-20261008-WA0004_ee531c58.jpg',
    mode: 'friday',
    styleArchetype: 'جمعة مباركة — سماء بيضاء نقية ومآذن متلاشية بالضباب',
    mappedScenePreset: 'friday-sunlit-marble',
    mappedTemplateId: 'fri-sunlit-arches',
    palette: ['#FFFFFF', '#1B7F3A', '#E8A825'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_fri_bokeh_mosque',
    internalRefAsset: 'IMG-20261001-WA0019_b65b913b.jpg',
    mode: 'friday',
    styleArchetype: 'جمعة مباركة — إضاءة دافئة وبوكيه مسجد',
    mappedScenePreset: 'mosque-window',
    mappedTemplateId: 'fri-sunlit-arches',
    palette: ['#F7F2E8', '#1B7F3A', '#E09F1F'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_fri_emerald_prayer',
    internalRefAsset: 'IMG-20260910-WA0010_4eda7787.jpg',
    mode: 'friday',
    styleArchetype: 'جمعة مباركة — سجادة خضراء وأعمدة رخامية مضيئة',
    mappedScenePreset: 'friday-emerald-curve',
    mappedTemplateId: 'fri-emerald-card',
    palette: ['#EAF1EC', '#157A36', '#F5B800'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_fri_white_arch_quran',
    internalRefAsset: 'IMG-20260818-WA0020_cfca3196.jpg',
    mode: 'friday',
    styleArchetype: 'طابت جمعتكم — زاوية ذهبية بيضاء نظيفة',
    mappedScenePreset: 'mawlid-white-botanical',
    mappedTemplateId: 'fri-mawlid-botanical',
    palette: ['#FFFFFF', '#167A34', '#A8933A'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_fri_mandala_glow',
    internalRefAsset: 'IMG-20260807-WA0000_a9d4f28c.jpg',
    mode: 'friday',
    styleArchetype: 'جمعة مباركة — هالة زمردية وزخرفة نجمية',
    mappedScenePreset: 'friday-emerald-curve',
    mappedTemplateId: 'fri-emerald-card',
    palette: ['#1E6B33', '#FFFFFF', '#F5B800'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_mawlid_green_dome',
    internalRefAsset: 'IMG-20260904-WA0000_355d62d0.jpg',
    mode: 'friday',
    styleArchetype: 'المولد النبوي — القبة الخضراء وإطار أوراق خضراء',
    mappedScenePreset: 'mawlid-white-botanical',
    mappedTemplateId: 'fri-mawlid-botanical',
    palette: ['#FFFFFF', '#1B7F3A', '#D4A017'],
    hiddenFromPublicUi: true,
  },

  // 3. تصاميم المنتجات وسلسلة الجودة المرجعية
  {
    id: 'ref_prod_quality_shield',
    internalRefAsset: 'IMG-20260925-WA0009_03001702.jpg',
    mode: 'products',
    styleArchetype: 'مفحوص بدقة — درع الجودة الذهبي والمنصة الدائرية و4 مواصفات',
    mappedScenePreset: 'quality-shield-pedestal',
    mappedTemplateId: 'prod-quality-shield',
    palette: ['#F4F6F4', '#1B7F3A', '#C89B3C'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_prod_kitchen_story',
    internalRefAsset: 'IMG-20260915-WA0005_c4ee3c20.jpg',
    mode: 'products',
    styleArchetype: 'قصة مطبخ مشمس — لأن الجودة رحلة وليست مجرد منتج',
    mappedScenePreset: 'sunlit-kitchen',
    mappedTemplateId: 'prod-kitchen-warm',
    palette: ['#FFFDF7', '#1B7F3A', '#F5B800'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_prod_kitchen_wide',
    internalRefAsset: 'IMG-20260915-WA0004_abad26d4.jpg',
    mode: 'products',
    styleArchetype: 'مطبخ دافئ — جودة تبدأ من المزرعة وتصل إلى مائدتك',
    mappedScenePreset: 'sunlit-kitchen',
    mappedTemplateId: 'prod-kitchen-warm',
    palette: ['#FFFDF7', '#1B7F3A', '#F5B800'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_prod_city_taiz',
    internalRefAsset: 'IMG-20261011-WA0024_274f7906.jpg',
    mode: 'products',
    styleArchetype: 'حملة المحافظات — خلفية خضراء وشريط سعر رسمي أصفر',
    mappedScenePreset: 'city-coverage-emerald',
    mappedTemplateId: 'prod-city-campaign',
    palette: ['#1E7A38', '#F5C400', '#FFFFFF'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_journey_01',
    internalRefAsset: 'IMG-20260917-WA0043_db8eec8d.jpg',
    mode: 'products',
    styleArchetype: 'رحلة الجودة 01 — شرائط مائلة خضراء وصفراء شفافة',
    mappedScenePreset: 'journey-geometric-overlay',
    mappedTemplateId: 'prod-quality-journey',
    palette: ['#F9FAF8', '#16A34A', '#EAB308'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_journey_02',
    internalRefAsset: 'IMG-20260917-WA0038_7420d0d2.jpg',
    mode: 'products',
    styleArchetype: 'التربية والرعاية 02 — شريط هندسي يمين أخضر وذهبي',
    mappedScenePreset: 'journey-geometric-overlay',
    mappedTemplateId: 'prod-quality-journey',
    palette: ['#F9FAF8', '#16A34A', '#EAB308'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_journey_03',
    internalRefAsset: 'IMG-20260917-WA0042_f6f49c16.jpg',
    mode: 'products',
    styleArchetype: 'التغذية 03 — زوايا مائلة يساراً بالأصفر والأخضر',
    mappedScenePreset: 'journey-geometric-overlay',
    mappedTemplateId: 'prod-quality-journey',
    palette: ['#F9FAF8', '#16A34A', '#EAB308'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_journey_04',
    internalRefAsset: 'IMG-20260917-WA0039_b8305598.jpg',
    mode: 'products',
    styleArchetype: 'الفحص 04 — تراكب هندسي مائل يميناً',
    mappedScenePreset: 'journey-geometric-overlay',
    mappedTemplateId: 'prod-quality-journey',
    palette: ['#F9FAF8', '#16A34A', '#EAB308'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_journey_05',
    internalRefAsset: 'IMG-20260917-WA0040_36d85945.jpg',
    mode: 'products',
    styleArchetype: 'الإنتاج والتجهيز 05 — شريط مائل سفلي بالأصفر والأخضر',
    mappedScenePreset: 'journey-geometric-overlay',
    mappedTemplateId: 'prod-quality-journey',
    palette: ['#F9FAF8', '#16A34A', '#EAB308'],
    hiddenFromPublicUi: true,
  },
  {
    id: 'ref_journey_06',
    internalRefAsset: 'IMG-20260917-WA0041_80ac6a5f.jpg',
    mode: 'products',
    styleArchetype: 'التخزين والنقل 06 — تدرج هندسي سفلي وزاوية ذهبية',
    mappedScenePreset: 'journey-geometric-overlay',
    mappedTemplateId: 'prod-quality-journey',
    palette: ['#F9FAF8', '#16A34A', '#EAB308'],
    hiddenFromPublicUi: true,
  },
];
