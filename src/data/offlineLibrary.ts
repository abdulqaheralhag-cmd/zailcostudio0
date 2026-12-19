import {
  BrandKit,
  DynamicContext,
  LibraryMessageItem,
  LibraryPools,
  MessageTone,
  StudioMode,
  WordFilterRule,
} from '../types/studio';
import { applyWordRules, loadWordFilterRulesSync } from '../utils/wordFilter';

export const DEFAULT_REMOTE_LIBRARY_URL =
  'https://cdn.jsdelivr.net/gh/abdulqaheralhag-cmd/zailcostudio0@main/public/zailco-library.json';

export const FALLBACK_REMOTE_LIBRARY_URL =
  'https://raw.githubusercontent.com/abdulqaheralhag-cmd/zailcostudio0/main/public/zailco-library.json';

export const DEFAULT_BRAND_KIT: BrandKit = {
  companyName: 'شركة الزيلعي للصناعات الزراعية المتنوعة',
  primaryColor: '#1B7F3A',
  secondaryColor: '#F5B800',
  darkColor: '#1E2421',
  tollFreeLabel: 'الرقم المجاني',
  tollFreeNumber: '8000323',
  facebook: 'alzailaizailco',
  instagram: 'zailco00',
  whatsapp: '780555905',
  customLogoUrl: null,
  remoteSyncUrl: DEFAULT_REMOTE_LIBRARY_URL,
  targetNumbers: [],
  webhookUrl: '',
};

export const DEFAULT_CONTEXT: DynamicContext = {
  tone: 'corporate',
  weddingMode: 'invitation',
  includeCorporateSignature: true,
  groomName: 'أحمد الزيلعي',
  brideName: 'كريمة آل منصور',
  hostName: 'آل الزيلعي الكرام',
  family1: 'آل الزيلعي',
  family2: 'آل منصور',
  eventDay: 'الجمعة',
  eventDate: '15 جمادى الآخرة',
  eventLocation: 'قاعة السعادة الكبرى',
  deceasedName: 'المرحوم بإذن الله الحاج فلان',
  familyName: 'آل الفقيد الكرام',
  recipientName: 'عملائنا وشركائنا الكرام',
  autoFitTypography: true,
};

export const SEED_LIBRARY_MESSAGES: LibraryMessageItem[] = [
  // 1. Friday & Religious (Verified Hadiths + Prayers)
  {
    id: 'fri-hadith-best-day',
    category: 'friday',
    subCategory: 'أحاديث الجمعة الصحيحة',
    title: 'خير يوم طلعت عليه الشمس',
    opening: 'جمعة مباركة عامرة بذكر الله',
    coreText:
      'قال رسول الله ﷺ: «خَيْرُ يَوْمٍ طَلَعَتْ عَلَيْهِ الشَّمْسُ يَوْمُ الْجُمُعَةِ؛ فِيهِ خُلِقَ آدَمُ، وَفِيهِ أُدْخِلَ الْجَنَّةَ، وَفِيهِ أُخْرِجَ مِنْهَا، وَلَا تَقُومُ السَّاعَةُ إِلَّا فِي يَوْمِ الْجُمُعَةِ».',
    closing: 'تقبّل الله طاعاتكم وبارك في جمعتكم',
    attribution: 'رواه صحيح مسلم',
    hashtags: ['#جمعة_مباركة', '#حديث_شريف', '#الزيلعي'],
    isFavorite: true,
    createdAt: 1700000001000,
  },
  {
    id: 'fri-hadith-response-hour',
    category: 'friday',
    subCategory: 'أحاديث الجمعة الصحيحة',
    title: 'ساعة الاستجابة يوم الجمعة',
    opening: 'جمعة طيبة مباركة',
    coreText:
      'قال رسول الله ﷺ: «فِي الْجُمُعَةِ سَاعَةٌ لَا يُوَافِقُهَا عَبْدٌ مُسْلِمٌ قَائِمٌ يُصَلِّي، يَسْأَلُ اللَّهَ خَيْرًا إِلَّا أَعْطَاهُ».',
    closing: 'أكثروا من الدعاء والصلاة على النبي ﷺ',
    attribution: 'متفق عليه (البخاري ومسلم)',
    hashtags: ['#ساعة_استجابة', '#يوم_الجمعة', '#صحيح_البخاري'],
    isFavorite: false,
    createdAt: 1700000002000,
  },
  {
    id: 'fri-hadith-salawat',
    category: 'friday',
    subCategory: 'أحاديث الجمعة الصحيحة',
    title: 'فضل الصلاة على النبي ﷺ',
    opening: 'اللهم صلِّ وسلم على نبينا محمد',
    coreText:
      'قال رسول الله ﷺ: «إِنَّ مِنْ أَفْضَلِ أَيَّامِكُمْ يَوْمَ الْجُمُعَةِ، فَأَكْثِرُوا عَلَيَّ مِنَ الصَّلَاةِ فِيهِ، فَإِنَّ صَلَاتَكُمْ مَعْرُوضَةٌ عَلَيَّ».',
    closing: 'طابت جمعتكم بالصلاة على الحبيب المصطفى',
    attribution: 'رواه أبو داود وصححه الألباني',
    hashtags: ['#اللهم_صل_على_محمد', '#الجمعة'],
    isFavorite: false,
    createdAt: 1700000003000,
  },
  {
    id: 'fri-hadith-kahf',
    category: 'friday',
    subCategory: 'أحاديث الجمعة الصحيحة',
    title: 'نور سورة الكهف',
    opening: 'جمعة عامرة بنور القرآن',
    coreText:
      'قال رسول الله ﷺ: «مَنْ قَرَأَ سُورَةَ الْكَهْفِ فِي يَوْمِ الْجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الْجُمُعَتَيْنِ».',
    closing: 'نور الله قلوبكم بالإيمان واليقين',
    attribution: 'رواه الحاكم وصححه الألباني',
    hashtags: ['#سورة_الكهف', '#جمعة_مباركة'],
    isFavorite: false,
    createdAt: 1700000004000,
  },
  {
    id: 'fri-dua-rajab',
    category: 'friday',
    subCategory: 'جمعة رجب وأدعية مأثورة',
    title: 'دعاء جمعة رجب — السكينة والفرج',
    opening: 'جمعة رجب المباركة',
    coreText:
      'اللهم في جمعة رجب، أنزل على قلوبنا السكينة، واغفر ذنوبنا، واشرح صدورنا، ويسّر أمورنا يا أكرم الأكرمين.',
    closing: 'نسأل الله لنا ولكم القبول والبركة',
    attribution: 'دعاء مأثور',
    hashtags: ['#جمعة_رجب', '#دعاء_الجمعة', '#الزيلعي'],
    isFavorite: true,
    createdAt: 1700000005000,
  },
  {
    id: 'fri-dua-halal-rizq',
    category: 'friday',
    subCategory: 'جمعة رجب وأدعية مأثورة',
    title: 'دعاء الكفاية بالرزق الحلال',
    opening: 'جمعة مباركة',
    coreText:
      'اللهم اكفنا بحلالك عن حرامك، وأغننا بفضلك عمن سواك، ويسّر لنا كل عسير، وبارك لنا في أعمارنا وأهلنا وأموالنا.',
    closing: 'بارك الله لكم في أعمالكم وأرزاقكم',
    attribution: 'مقتبس من السنة النبوية (رواه الترمذي)',
    hashtags: ['#جمعة_مباركة', '#دعاء_الرزق'],
    isFavorite: true,
    createdAt: 1700000006000,
  },

  // 2. Yemeni National Holidays
  {
    id: 'yem-sep-26',
    category: 'yemen_national',
    subCategory: 'ثورة 26 سبتمبر',
    title: 'تهنئة ثورة 26 سبتمبر المجيدة',
    opening: '26 سبتمبر المجيد',
    coreText:
      'نحتفي بذكرى ثورة السادس والعشرين من سبتمبر المجيدة، رمز الانعتاق وبداية فجر الحرية والجمهورية والعمل الوطني المخلص من أجل يمنٍ مزدهر.',
    closing: 'كل عام واليمن وأهله في عزّ وأمان ورفعة',
    hashtags: ['#26_سبتمبر', '#اليمن', '#ذكرى_الثورة'],
    isFavorite: true,
    createdAt: 1700000007000,
  },
  {
    id: 'yem-oct-14',
    category: 'yemen_national',
    subCategory: 'ثورة 14 أكتوبر',
    title: 'تهنئة ثورة 14 أكتوبر المجيدة',
    opening: '14 أكتوبر المجيد',
    coreText:
      'في ذكرى ثورة الرابع عشر من أكتوبر الخالدة، نستذكر تضحيات الأحرار وإرادة الشعب اليمني الصلبة في سبيل الحرية والكرامة والنهضة.',
    closing: 'دام عزك يا وطن وأدام الله علينا نعمة الاستقرار',
    hashtags: ['#14_أكتوبر', '#اليمن', '#الأعياد_الوطنية'],
    isFavorite: false,
    createdAt: 1700000008000,
  },
  {
    id: 'yem-nov-30',
    category: 'yemen_national',
    subCategory: 'عيد الجلاء 30 نوفمبر',
    title: 'عيد الجلاء الوطني 30 نوفمبر',
    opening: 'عيد الاستقلال 30 نوفمبر',
    coreText:
      'تهنئة وطنية خالصة بمناسبة عيد الجلاء الثلاثين من نوفمبر، يوم السيادة والاستقلال الوطني وبناء اقتصادٍ منتج بسواعد أبناء الوطن.',
    closing: 'عيد استقلال مجيد لكل أبناء شعبنا الكريم',
    hashtags: ['#30_نوفمبر', '#عيد_الجلاء', '#اليمن'],
    isFavorite: false,
    createdAt: 1700000009000,
  },
  {
    id: 'yem-may-22',
    category: 'yemen_national',
    subCategory: 'عيد الوحدة 22 مايو',
    title: 'عيد الوحدة اليمنية 22 مايو',
    opening: 'عيد الوحدة 22 مايو',
    coreText:
      'بمناسبة الذكرى الوطنية للثاني والعشرين من مايو، نجدد التزامنا بالعمل والإنتاج الزراعي الوطني لخدمة جميع أبناء الوطن في كل المحافظات.',
    closing: 'حفظ الله اليمن وأهله وأدام عليه الخير والنماء',
    hashtags: ['#22_مايو', '#الوحدة_اليمنية', '#الزيلعي'],
    isFavorite: false,
    createdAt: 1700000010000,
  },

  // 3. Religious Eids
  {
    id: 'eid-fitr-corp',
    category: 'eids',
    subCategory: 'عيد الفطر المبارك',
    title: 'تهنئة عيد الفطر الرسمية',
    opening: 'عيد فطر مبارك',
    coreText:
      'تتقدم {companyName} إلى {recipientName} بأسمى آيات التهاني والتبريكات بمناسبة حلول عيد الفطر المبارك، تقبل الله منا ومنكم صالح الأعمال.',
    closing: 'عساكم من عواده وكل عام وأنتم بخير',
    hashtags: ['#عيد_الفطر', '#عيد_مبارك', '#كل_عام_وأنتم_بخير'],
    isFavorite: true,
    createdAt: 1700000011000,
  },
  {
    id: 'eid-fitr-schedule',
    category: 'eids',
    subCategory: 'عيد الفطر المبارك',
    title: 'إعلان مواعيد العمل في عيد الفطر',
    opening: 'عيدكم مبارك — مواعيد الدوام',
    coreText:
      'يسعدنا تهنئتكم بحلول عيد الفطر المبارك، ونحيطكم علماً بأن فروعنا ومراكز التوزيع ستستأنف استقبال طلباتكم ابتداءً من رابع أيام العيد.',
    closing: 'تقبل الله طاعتكم وأسعد أوقاتكم',
    hashtags: ['#مواعيد_العيد', '#عيد_الفطر', '#الزيلعي'],
    isFavorite: false,
    createdAt: 1700000012000,
  },
  {
    id: 'eid-adha-corp',
    category: 'eids',
    subCategory: 'عيد الأضحى المبارك',
    title: 'تهنئة عيد الأضحى المبارك',
    opening: 'عيد أضحى مبارك',
    coreText:
      'بمناسبة حلول عيد الأضحى المبارك، نهنئ {recipientName} سائلين المولى عز وجل أن يعيده علينا وعليكم باليمن والخير والبركات.',
    closing: 'كل عام وأنتم إلى الله أقرب وبأتم الصحة والعافية',
    hashtags: ['#عيد_الأضحى', '#أضحى_مبارك'],
    isFavorite: true,
    createdAt: 1700000013000,
  },

  // 4. Weddings & Celebrations
  {
    id: 'wed-invite-01',
    category: 'weddings',
    subCategory: 'دعوات زفاف وأفراح',
    title: 'دعوة كريمة لحضور حفل زفاف',
    opening: 'دعوة زفاف كريمة',
    coreText:
      'تتشرف أسرتا {family_1} و{family_2} بدعوتكم لحضور حفل زفاف نجلهم {groom_name}، وذلك يوم {event_day} الموافق {event_date} في {venue}. بحضوركم تكتمل الفرحة.',
    closing: 'بحضوركم تكتمل فرحتنا ودامت دياركم عامرة بالأفراح',
    hashtags: ['#دعوة_زفاف', '#فرح', '#عرس'],
    isFavorite: true,
    createdAt: 1700000014000,
  },
  {
    id: 'wed-congrats-01',
    category: 'weddings',
    subCategory: 'تهاني الزواج',
    title: 'مباركة زواج للعريس',
    opening: 'ألف مبارك للعروسين',
    coreText:
      'نبارك للأخ {groom_name} زواجه الميمون، ونسأل الله أن يجمع بينهما على خير، ويرزقهما الذرية الصالحة والحياة السعيدة المستقرة.',
    closing: 'ألف مبروك، وحياة زوجية سعيدة ملؤها المودة والسكينة',
    attribution: 'تهاني الزواج',
    hashtags: ['#مباركة_زواج', '#تهنئة_زواج', '#أفراح'],
    isFavorite: true,
    createdAt: 1700000015000,
  },
  {
    id: 'wed-family-joy',
    category: 'weddings',
    subCategory: 'أفراح وتبريكات عائلية',
    title: 'تهنئة بالخطوبة أو عقد القران',
    opening: 'تهنئة قلبية بالسعادة والفرح',
    coreText:
      'بقلوب يملؤها السرور، نهنئ {groom_name} وأسرة {family_1} بمناسبة عقد القران المبارك، سائلين الله أن يتمم لهما على خير ويسعدهما.',
    closing: 'ألف مبروك وعقبال الفرحة الكبرى',
    hashtags: ['#أفراحنا', '#تهنئة_عائلية'],
    isFavorite: false,
    createdAt: 1700000016000,
  },

  // 5. Condolences & Sympathy
  {
    id: 'cond-official-01',
    category: 'condolences',
    subCategory: 'تعازي ومواساة رسمية',
    title: 'تعزية ومواساة في وفاة فقيد',
    opening: 'إنا لله وإنا إليه راجعون',
    coreText:
      'ببالغ الحزن والأسى، نتقدم بخالص التعازي وصادق المواساة إلى أسرة {family_name} في وفاة المغفور له بإذن الله {deceased_name}، سائلين الله أن يتغمده بواسع رحمته ويسكنه فسيح جناته.',
    closing: 'أعظم الله أجركم، وأحسن عزاءكم، وغفر لميتكم',
    attribution: 'التعازي والمواساة',
    hashtags: ['#تعزية', '#مواساة', '#إنا_لله_وإنا_إليه_راجعون'],
    isFavorite: true,
    createdAt: 1700000017000,
  },
  {
    id: 'cond-personal-01',
    category: 'condolences',
    subCategory: 'تعازي ومواساة شخصية',
    title: 'مواساة ودعاء للفقيد',
    opening: 'اللهم ارحمه واغفر له',
    coreText:
      'اللهم اغفر لـ {deceased_name} وارحمه، وعافه واعفُ عنه، وأكرم نزله، ووسّع مدخله، واجعل قبره روضة من رياض الجنة، واربط على قلوب أهله {family_name} بالصبر والسلوان.',
    closing: 'رحم الله الفقيد بواسع رحمته، وألهم أهله وذويه الصبر والسلوان',
    attribution: 'دعاء مأثور للميت (رواه مسلم)',
    hashtags: ['#دعاء_للميت', '#مواساة', '#تعزية'],
    isFavorite: true,
    createdAt: 1700000018000,
  },

  // 6. Product Ads
  {
    id: 'prod-chicken-authentic',
    category: 'products',
    subCategory: 'الدجاج المجمد',
    title: 'دجاج الزيلعي — الطعم البلدي الأصيل',
    opening: 'دجاج الزيلعي',
    coreText: 'الطعم البلدي الأصيل — تغذية نباتية 100% لمائدة صحية كل يوم.',
    closing: 'بلدي 100% | مذبوح باليد | مغذى نباتياً | درجة أولى',
    hashtags: ['#دجاج_الزيلعي', '#بلدي_100', '#جودة_تستحق_الثقة'],
    isFavorite: true,
    createdAt: 1700000020000,
  },
  {
    id: 'prod-eggs-fresh',
    category: 'products',
    subCategory: 'البيض الطازج',
    title: 'كل صباح يستحق بداية أجمل',
    opening: 'كل صباح.. يستحق بداية أجمل',
    coreText: 'بيض الزيلعي الطازج اختيار يليق بمائدتكم كل صباح، غني بالقيمة الغذائية ومفروز بعناية.',
    closing: 'إنتاج يومي طازج | فرز آلي دقيق',
    hashtags: ['#بيض_الزيلعي', '#طازج_يومياً', '#فطور_صحي'],
    isFavorite: true,
    createdAt: 1700000021000,
  },
  {
    id: 'prod-quality-family',
    category: 'products',
    subCategory: 'الدجاج المجمد',
    title: 'جودة تستحق الثقة ومذاق لا يقاوم',
    opening: 'جودة تستحق الثقة',
    coreText: 'دجاج الزيلعي المجمد درجة أولى 1000g، معبأ وفق أعلى معايير السلامة الغذائية لمائدة العائلة.',
    closing: 'درجة أولى | تغذية نباتية 100%',
    hashtags: ['#شركة_الزيلعي', '#مائدة_الأسرة'],
    isFavorite: false,
    createdAt: 1700000022000,
  },
  {
    id: 'service-24-7',
    category: 'products',
    subCategory: 'خدمة العملاء والدوام',
    title: 'دوامنا على مدار 24 ساعة ومتواجدون كل يوم',
    opening: 'دوامنا على مدار 24 ساعة.. متواجدون كل يوم لخدمتكم',
    coreText: 'نعمل على مدار الساعة طوال أيام الأسبوع لتلبية احتياجاتكم وتوفير أجود منتجات الدجاج والبيض الطازج لمائدتكم في أي وقت.',
    closing: 'خدمة مستمرة 24/7 | للتواصل عبر الرقم المجاني {tollFree}',
    hashtags: ['#24_ساعة', '#خدمة_دائمة', '#الزيلعي'],
    isFavorite: true,
    createdAt: 1700000022700,
  },
  {
    id: 'service-eid-branches',
    category: 'eids',
    subCategory: 'مواعيد الأعياد',
    title: 'فروعنا مفتوحة في جميع الأيام وحتى في صباح العيد',
    opening: 'حتى في صباح العيد.. نحن معكم',
    coreText: 'فروعنا ونقاط التوزيع مفتوحة في جميع الأيام وحتى في صباح العيد المبارك لنكون دائماً بالقرب منكم ونشارككم فرحة العيد بأجود المنتجات الطازجة.',
    closing: 'كل عام وأنتم بخير | فروعنا مفتوحة طوال إجازة العيد',
    hashtags: ['#صباح_العيد', '#فروعنا_مفتوحة', '#عيد_مبارك'],
    isFavorite: true,
    createdAt: 1700000022800,
  },
  {
    id: 'prod-breasts-fresh',
    category: 'products',
    subCategory: 'صدور دجاج',
    title: 'صدور دجاج الزيلعي — طرية وغنية بالبروتين',
    opening: 'صدور دجاج الزيلعي الطازجة',
    coreText: 'صدور دجاج صافية بدون عظم ولا جلد، طرية وغنية بالبروتين الطبيعي وخيارك الأمثل للوجبات الصحية المتوازنة.',
    closing: 'صافي 100% | خالي من المواد الحافظة | درجة أولى',
    hashtags: ['#صدور_دجاج', '#بروتين_طبيعي', '#أكل_صحي'],
    isFavorite: true,
    createdAt: 1700000022100,
  },
  {
    id: 'prod-fillet-tender',
    category: 'products',
    subCategory: 'مسحب',
    title: 'مسحب الزيلعي — طراوة وقرمشة لا تقاوم',
    opening: 'مسحب دجاج الزيلعي الفاخر',
    coreText: 'شرائح مسحب محضرة من أطرى قطع الدجاج ومتبلة بخبرة لتمنحك مذاقاً شهياً في دقائق معدودة.',
    closing: 'جاهز للطهي | لحم دجاج صافي | بلدي 100%',
    hashtags: ['#مسحب_الزيلعي', '#وجبات_سريعة', '#طعم_لا_يقاوم'],
    isFavorite: true,
    createdAt: 1700000022200,
  },
  {
    id: 'prod-thighs-quality',
    category: 'products',
    subCategory: 'فخوذ دجاج',
    title: 'فخوذ دجاج الزيلعي — النكهة الأصلية لكل طبخة',
    opening: 'أفخاذ وفخوذ دجاج الزيلعي',
    coreText: 'فخوذ دجاج طرية وعصارية مختارة بعناية ومفرومة ومقطعة بنظافة تامة لتزين أطباق الكبسة واليخنات العائلية.',
    closing: 'درجة أولى | طازج يومياً | مذاق بلدي أصيل',
    hashtags: ['#فخوذ_دجاج', '#مطبخ_الأسرة', '#كبسة_دجاج'],
    isFavorite: true,
    createdAt: 1700000022300,
  },
  {
    id: 'prod-minced-recipes',
    category: 'products',
    subCategory: 'مفروم دجاج',
    title: 'مفروم ودقة دجاج الزيلعي — ألف فكرة وفكرة',
    opening: 'مش دقة وبس.. ألف فكرة وفكرة!',
    coreText: 'مفروم دجاج طازج مجمد من أجود لحوم الدجاج المنزوع العظم، منتج واحد ووصفات لا حصر لها على ذوقك.',
    closing: 'مفروم طازج | تغذية نباتية | جودة عالية',
    hashtags: ['#مفروم_دجاج', '#دقة_دجاج', '#وصفات_سهلة'],
    isFavorite: true,
    createdAt: 1700000022400,
  },
  {
    id: 'prod-chilled-daily',
    category: 'products',
    subCategory: 'دجاج مبرد',
    title: 'دجاج الزيلعي المبرد — طزاجة يومية من المزرعة',
    opening: 'دجاج الزيلعي المبرد طازج يومياً',
    coreText: 'يصلكم مبرداً بأحدث التقنيات مباشرة من مزارعنا، ليحافظ على عصارة اللحم وجودته العالية ونكهته الطبيعية.',
    closing: 'طازج ومبرد | غير مجمد | إنتاج اليوم',
    hashtags: ['#دجاج_مبرد', '#طازج_اليوم', '#مزارع_الزيلعي'],
    isFavorite: true,
    createdAt: 1700000022500,
  },
  {
    id: 'prod-eggs-tray-30',
    category: 'products',
    subCategory: 'البيض الطازج',
    title: 'طبق بيض الزيلعي 30 بيضة — القيمة والبركة',
    opening: 'طبق بيض الزيلعي الطازج (30 بيضة)',
    coreText: 'بيض مزارع بلدي طازج يومياً، فرز دقيق ونظافة فائقة لتبدأ صباح عائلتك بنشاط وصحة دائمة.',
    closing: 'طبق 30 بيضة | إنتاج يومي طازج | غني بالبروتين',
    hashtags: ['#طبق_بيض', '#بيض_بلدي', '#فطور_العائلة'],
    isFavorite: true,
    createdAt: 1700000022600,
  },

  // --- v2.0.0 Expanded Library Pack (18 New Items Across All Categories) ---
  {
    id: 'fri-hadith-03',
    category: 'friday',
    subCategory: 'أحاديث نبوية',
    title: 'الإكثار من الصلاة على النبي ﷺ يوم الجمعة',
    opening: 'صباح الجمعة ونسائم الطمأنينة والبركة على الجميع:',
    coreText:
      '«إِنَّ مِنْ أَفْضَلِ أَيَّامِكُمْ يَوْمَ الْجُمُعَةِ، فَأَكْثِرُوا عَلَيَّ مِنَ الصَّلَاةِ فِيهِ، فَإِنَّ صَلَاتَكُمْ مَعْرُوضَةٌ عَلَيَّ».',
    closing: 'جمعة عامرة بالخير والطمأنينة.',
    attribution: 'رواه أبو داود',
    hashtags: ['#جمعة', '#الصلاة_على_النبي', '#حديث'],
    isFavorite: false,
    createdAt: 1700000023000,
  },
  {
    id: 'fri-hadith-04',
    category: 'friday',
    subCategory: 'أحاديث نبوية',
    title: 'نور سورة الكهف بين الجمعتين',
    opening: 'نسأل الله أن يكتب لكم في هذا اليوم المبارك راحة البال وسعة الرزق.',
    coreText:
      '«مَنْ قَرَأَ سُورَةَ الْكَهْفِ فِي يَوْمِ الْجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الْجُمُعَتَيْنِ».',
    closing: 'لا تنسوا قراءة سورة الكهف والإكثار من الصلاة على النبي ﷺ.',
    attribution: 'رواه الحاكم والبيهقي',
    hashtags: ['#سورة_الكهف', '#نور', '#جمعة'],
    isFavorite: false,
    createdAt: 1700000024000,
  },
  {
    id: 'fri-dua-02',
    category: 'friday',
    subCategory: 'أدعية ومناجاة',
    title: 'دعاء البركة وسعة الرزق يوم الجمعة',
    opening: 'في يوم الجمعة المبارك، نرجو الله لكم قبولًا وعافية وبركة في الأهل والمال.',
    coreText:
      'اللهم في يوم الجمعة المبارك بارك لنا في أوقاتنا وأهلنا وأعمالنا، واكتب لنا من واسع فضلك رزقًا حلالًا طيبًا مباركًا فيه، ويسّر أمورنا إلى كل خير.',
    closing: 'تقبّل الله طاعاتكم وبارك في جمعتكم وأعمالكم.',
    attribution: 'دعاء يوم الجمعة',
    hashtags: ['#دعاء', '#رزق', '#جمعة'],
    isFavorite: true,
    createdAt: 1700000025000,
  },
  {
    id: 'fri-msg-03',
    category: 'friday',
    subCategory: 'رسائل مؤسسية للجمعة',
    title: 'تهنئة الجمعة من شركة الزيلعي',
    opening: 'جمعة مباركة وطيبة بذكر الله والصلاة على رسوله ﷺ.',
    coreText:
      'تتقدم {companyName} إلى عملائها وشركائها الكرام بأصدق الدعوات بيوم جمعة عامر بالطاعة والقبول والسكينة والبركة الدائمة.',
    closing: 'جمعة عامرة بالخير والطمأنينة.',
    attribution: 'رسالة مؤسسية',
    hashtags: ['#جمعة_مباركة', '#الزيلعي', '#تهنئة'],
    isFavorite: false,
    createdAt: 1700000026000,
  },
  {
    id: 'nat-sep26-02',
    category: 'yemen_national',
    subCategory: 'ثورة 26 سبتمبر',
    title: 'تهنئة شركة الزيلعي بذكرى 26 سبتمبر',
    opening: 'نفخر في هذه المناسبة الوطنية الغالية بتاريخنا وروح العمل والعطاء:',
    coreText:
      'بمناسبة ذكرى ثورة 26 سبتمبر المجيدة، تتقدم {companyName} بأسمى التهاني لأبناء شعبنا، مجددين العهد بالمساهمة في البناء والأمن الغذائي الوطني.',
    closing: 'ودامت الأيام عامرة بالخير والعمل والبناء.',
    attribution: 'المناسبات الوطنية اليمنية',
    hashtags: ['#26_سبتمبر', '#الزيلعي', '#بناء'],
    isFavorite: true,
    createdAt: 1700000027000,
  },
  {
    id: 'nat-oct14-02',
    category: 'yemen_national',
    subCategory: 'ثورة 14 أكتوبر',
    title: 'تهنئة مؤسسية بعيد ثورة 14 أكتوبر',
    opening: 'تتجدد معاني الاعتزاز والانتماء في ذكرى العيد الوطني المجيد:',
    coreText:
      'في الرابع عشر من أكتوبر، نحتفي بعزيمة الإنسان اليمني وإصراره على النهوض والعمل المنتج؛ كل عام والوطن بخير وازدهار.',
    closing: 'مع خالص التقدير والاعتزاز بالمناسبة الوطنية.',
    attribution: 'المناسبات الوطنية اليمنية',
    hashtags: ['#14_أكتوبر', '#تهنئة_وطنية'],
    isFavorite: false,
    createdAt: 1700000028000,
  },
  {
    id: 'nat-nov30-02',
    category: 'yemen_national',
    subCategory: 'عيد الجلاء 30 نوفمبر',
    title: 'تهنئة عيد الاستقلال 30 نوفمبر',
    opening: 'بمناسبة اليوم الوطني، نشارككم التهنئة ونؤكد استمرار مسيرة العمل والإنتاج:',
    coreText:
      'تحل ذكرى عيد الجلاء المجيد في 30 نوفمبر لتؤكد أن السيادة تُصان بالعمل والإنتاج الوطني المخلص؛ دامت راية الوطن عالية.',
    closing: 'كل عام واليمن وأهله في خير وسلام وعزة.',
    attribution: 'المناسبات الوطنية اليمنية',
    hashtags: ['#30_نوفمبر', '#الاستقلال', '#اليمن'],
    isFavorite: false,
    createdAt: 1700000029000,
  },
  {
    id: 'nat-may22-02',
    category: 'yemen_national',
    subCategory: 'عيد الوحدة 22 مايو',
    title: 'رسالة عطاء وطنية في 22 مايو',
    opening: 'نفخر في هذه المناسبة الوطنية الغالية بتاريخنا وروح العمل والعطاء:',
    coreText:
      'في ذكرى الثاني والعشرين من مايو، نواصل في {companyName} رسالتنا في خدمة المائدة اليمنية بإنتاج وطني عالي الجودة.',
    closing: 'ودامت الأيام عامرة بالخير والعمل والبناء.',
    attribution: 'المناسبات الوطنية اليمنية',
    hashtags: ['#22_مايو', '#صناعة_وطنية', '#الزيلعي'],
    isFavorite: false,
    createdAt: 1700000030000,
  },
  {
    id: 'eid-fitr-02',
    category: 'eids',
    subCategory: 'عيد الفطر المبارك',
    title: 'تهنئة عيد الفطر للعملاء والأسر',
    opening: 'بقلوب عامرة بالبشائر والمودة، نبارك لكم حلول العيد السعيد:',
    coreText:
      'عيد فطر سعيد على {recipientName}، أعاده الله عليكم وعلى أهلكم بالخير واليُمن والبركات، وجعل أيامكم كلها أفراحًا ومسرات.',
    closing: 'عساكم من عواده بالصحة والعافية والمسرات.',
    attribution: 'الأعياد الدينية',
    hashtags: ['#عيد_الفطر', '#عساكم_من_عواده'],
    isFavorite: true,
    createdAt: 1700000031000,
  },
  {
    id: 'eid-adha-02',
    category: 'eids',
    subCategory: 'عيد الأضحى المبارك',
    title: 'تهنئة عيد الأضحى ودعاء القبول',
    opening: 'أجمل التهاني وأعطر التبريكات بمناسبة حلول العيد المبارك:',
    coreText:
      'أضحى مبارك سعيد! تقبل الله طاعاتكم وأدام عليكم نعمة الصحة والعافية ولمّ الشمل، مع أطيب تحيات أسرة {companyName}.',
    closing: 'أعاده الله علينا وعليكم بالخير واليُمن والبركات.',
    attribution: 'الأعياد الدينية',
    hashtags: ['#عيد_الأضحى', '#الزيلعي'],
    isFavorite: false,
    createdAt: 1700000032000,
  },
  {
    id: 'eid-schedule-01',
    category: 'eids',
    subCategory: 'مواعيد الدوام في العيد',
    title: 'تنويه مواعيد العمل واستقبال الطلبات في العيد',
    opening: 'مع إشراقة أيام العيد، نرجو الله أن يجعل أيامكم كلها أفراحًا وأعيادًا.',
    coreText:
      'بمناسبة حلول العيد المبارك، نحيط عملاءنا الكرام علمًا باستئناف العمل واستقبال الطلبات في جميع نقاط التوزيع بدءًا من رابع أيام العيد، وللطوارئ التواصل عبر الرقم {tollFree}.',
    closing: 'نسعد بخدمتكم ونتمنى لكم إجازة وعيدًا مليئًا بالمسرات.',
    attribution: 'الأعياد الدينية',
    hashtags: ['#مواعيد_العيد', '#الدوام', '#خدمة_العملاء'],
    isFavorite: false,
    createdAt: 1700000033000,
  },
  {
    id: 'wed-invite-02',
    category: 'weddings',
    subCategory: 'دعوات زفاف وأفراح',
    title: 'دعوة زفاف أنيقة ومختصرة',
    opening: 'أفراح عامرة بالمسرات والبركة والود الدائم:',
    coreText:
      'تطيب الليالي بوصالكم، ويسر {hostName} دعوتكم لحضور حفل زفاف {groom_name} يوم {event_day} الموافق {event_date} في {venue}. تشريفكم يسعدنا.',
    closing: 'بحضوركم تكتمل فرحتنا ويزدان سرورنا.',
    attribution: 'الأعراس والأفراح',
    hashtags: ['#دعوة_زفاف', '#تشريفكم_يسعدنا'],
    isFavorite: true,
    createdAt: 1700000034000,
  },
  {
    id: 'wed-congrats-02',
    category: 'weddings',
    subCategory: 'تهاني الزواج',
    title: 'تهنئة زفاف رسمية باسم الشركة',
    opening: 'بقلوب تفيض بالسرور، نشارككم بهجة الفرح ونزف أصدق التهاني:',
    coreText:
      'تتقدم إدارة ومنتسبو {companyName} بأجمل التهاني وأصدق التبريكات للعريس الغالي {groom_name} بمناسبة زفافه المبارك، متمنين له حياةً عامرة بالسعادة والتوفيق.',
    closing: 'ألف مبروك، وحياة زوجية سعيدة ملؤها المودة والسكينة.',
    attribution: 'الأعراس والأفراح',
    hashtags: ['#تهنئة_زفاف', '#الزيلعي', '#أفراح'],
    isFavorite: true,
    createdAt: 1700000035000,
  },
  {
    id: 'wed-congrats-03',
    category: 'weddings',
    subCategory: 'تهاني الزواج',
    title: 'مباركة زفاف بالدعاء للعروسين',
    opening: 'بارك الله لهما وبارك عليهما وجمع بينهما في خير:',
    coreText:
      'بارك الله لكما وبارك عليكما وجمع بينكما في خير؛ ألف مبارك للعريس {groom_name} ودامت دياركم عامرة بالأفراح والمسرات.',
    closing: 'دامت أفراحكم عامرة بالمسرات والبركة.',
    attribution: 'الأعراس والأفراح',
    hashtags: ['#بارك_الله_لهما', '#تهنئة_زفاف'],
    isFavorite: false,
    createdAt: 1700000036000,
  },
  {
    id: 'cond-official-02',
    category: 'condolences',
    subCategory: 'تعازي ومواساة رسمية',
    title: 'بيان تعزية رسمي باسم إدارة ومنتسبي الشركة',
    opening: 'إنا لله وإنا إليه راجعون؛ بقلوب مؤمنة بقضاء الله وقدره، نتقدم بخالص التعازي وصادق المواساة.',
    coreText:
      'تنعى إدارة ومنتسبو {companyName} بقلوب راضية بقضاء الله وقدره الفقيد {deceased_name}، وتتقدم لأسرة {family_name} بخالص العزاء والمواساة. إنا لله وإنا إليه راجعون.',
    closing: 'أعظم الله أجركم، وأحسن عزاءكم، وغفر لميتكم.',
    attribution: 'التعازي والمواساة',
    hashtags: ['#بيان_تعزية', '#مواساة', '#رسمي'],
    isFavorite: true,
    createdAt: 1700000037000,
  },
  {
    id: 'cond-dua-02',
    category: 'condolences',
    subCategory: 'تعازي ومواساة شخصية',
    title: 'دعاء الرحمة والثبات للفقيد',
    opening: 'لله ما أخذ وله ما أعطى وكل شيء عنده بأجل مسمى، نسأل الله الصبر والسلوان:',
    coreText:
      'اللهم أبدل {deceased_name} دارًا خيرًا من داره، وأهلًا خيرًا من أهله، وثبّته عند السؤال، واغفر له وتجاوز عنه، وألهم {family_name} جميل الصبر وحسن العزاء.',
    closing: 'رحم الله الفقيد بواسع رحمته، وألهم أهله وذويه الصبر والسلوان.',
    attribution: 'التعازي والمواساة',
    hashtags: ['#دعاء_للمتوفى', '#رحمة', '#مغفرة'],
    isFavorite: false,
    createdAt: 1700000038000,
  },
  {
    id: 'ad-eggs-02',
    category: 'products',
    subCategory: 'البيض الطازج',
    title: 'بيض الزيلعي — فرز يومي ونضارة مضمونة',
    opening: 'اختيارك الأمثل للمائدة اليومية بجودة مضمونة:',
    coreText:
      'بيض الزيلعي الطازج يُجمع ويُفرز يوميًا وفق أعلى معايير النظافة والجودة ليصل إلى مائدة أسرتك غنيًا بالبروتين والفيتامينات.',
    closing: 'للتواصل والطلب والاستفسار عبر الرقم المجاني أو الواتساب.',
    attribution: 'إعلانات المنتجات',
    hashtags: ['#بيض_طازج', '#فرز_آلي', '#تغذية'],
    isFavorite: true,
    createdAt: 1700000039000,
  },
  {
    id: 'ad-chicken-02',
    category: 'products',
    subCategory: 'الدجاج المجمد',
    title: 'دجاج الزيلعي — الطعم البلدي لمائدة العائلة',
    opening: 'من مزارع الزيلعي إليكم مباشرة بطزاجة يومية ومعايير سلامة معتمدة:',
    coreText:
      'اختيار الأسر الباحثة عن الطعم الأصيل والأمان الغذائي: دجاج الزيلعي مغذى تغذية نباتية 100% ومذبوح باليد ومبرد بأحدث التقنيات.',
    closing: 'بلدي 100% | مذبوح باليد | تغذية نباتية متكاملة.',
    attribution: 'إعلانات المنتجات',
    hashtags: ['#دجاج_الزيلعي', '#تغذية_نباتية', '#مذبوح_باليد'],
    isFavorite: true,
    createdAt: 1700000040000,
  },
];

// Built-in Simulated Remote Pack for testing "تحديث المكتبة من الإنترنت"
export const REMOTE_UPDATE_DEMO_PACK: Omit<LibraryMessageItem, 'isFavorite' | 'createdAt'>[] = [
  {
    id: 'sync-pack-fri-1',
    category: 'friday',
    subCategory: 'حزمة التحديث v2.0',
    title: 'دعاء يوم الجمعة للفرج والطمأنينة',
    opening: 'صباح الجمعة ونسائم الطمأنينة والبركة على الجميع:',
    coreText:
      'اللهم في يوم الجمعة ارزقنا قلباً مطمئناً ولساناً ذاكراً، وبارك لنا في أوقاتنا وأعمالنا وأهلنا، واكتب لنا الخير حيث كان.',
    closing: 'جمعة عامرة بالخير والطمأنينة.',
    attribution: 'حزمة التحديث v2.0',
    hashtags: ['#جمعة_مباركة', '#تحديث_المكتبة'],
  },
  {
    id: 'sync-pack-yem-1',
    category: 'yemen_national',
    subCategory: 'حزمة التحديث v2.0',
    title: 'رسالة حب وبناء لليمن',
    opening: 'نفخر في هذه المناسبة الوطنية الغالية بتاريخنا وروح العمل والعطاء:',
    coreText:
      'في كل مناسبة وطنية، نؤمن أن نهضة اليمن تبدأ بالإتقان في العمل والإخلاص في الإنتاج الوطني لخدمة مجتمعنا الكريم.',
    closing: 'ودامت الأيام عامرة بالخير والعمل والبناء.',
    hashtags: ['#اليمن', '#بناء_الوطن'],
  },
  {
    id: 'sync-pack-wed-1',
    category: 'weddings',
    subCategory: 'حزمة التحديث v2.0',
    title: 'دعوة زفاف مختصرة للواتساب',
    opening: 'أفراح عامرة بالمسرات والبركة والود الدائم:',
    coreText:
      'تطيب الليالي بوصالكم، ويسعد {hostName} بدعوتكم لحضور زفاف {groomName} يوم {eventDate} في {eventLocation}.',
    closing: 'بحضوركم تكتمل فرحتنا ويزدان سرورنا.',
    hashtags: ['#أفراح', '#دعوة_زفاف'],
  },
  {
    id: 'sync-pack-cond-1',
    category: 'condolences',
    subCategory: 'حزمة التحديث v2.0',
    title: 'تعزية موجزة بليغة',
    opening: 'إنا لله وإنا إليه راجعون؛ بقلوب مؤمنة بقضاء الله وقدره، نتقدم بخالص التعازي وصادق المواساة.',
    coreText:
      'نشاطر {familyName} الأحزان في وفاة {deceasedName}، سائلين الله أن يربط على قلوبهم ويجعل قبره روضة من رياض الجنة.',
    closing: 'أعظم الله أجركم، وأحسن عزاءكم، وغفر لميتكم.',
    hashtags: ['#تعزية', '#إنا_لله_وإنا_إليه_راجعون'],
  },
];

const OPENING_POOL: Record<StudioMode, Record<MessageTone, string[]>> = {
  products: {
    corporate: [
      'من مزارع الزيلعي إليكم مباشرة بطزاجة يومية ومعايير سلامة معتمدة:',
      'توصي شركة الزيلعي دائماً بـ',
      'جودة تستحق الثقة ومذاق يليق بمائدتكم كل يوم.',
    ],
    personal: [
      'اختيارك الأمثل للمائدة اليومية بجودة مضمونة:',
      'اختيار العائلة الأول',
      'طزاجة تليق بأهلك',
    ],
    promotional: [
      'عرض التوفير والطزاجة',
      'اطلب الآن بأعلى جودة',
      'المنتج الطازج بين يديك',
    ],
  },
  friday: {
    corporate: [
      'في يوم الجمعة المبارك، نرجو الله لكم قبولًا وعافية وبركة في الأهل والمال.',
      'جمعة مباركة وطيبة بذكر الله والصلاة على رسوله ﷺ.',
      'تهنئكم شركة الزيلعي بيوم الجمعة',
    ],
    personal: [
      'نسأل الله أن يكتب لكم في هذا اليوم المبارك راحة البال وسعة الرزق.',
      'صباح الجمعة ونسائم الطمأنينة والبركة على الجميع:',
      'طابت جمعتكم بالسكينة والرحمة والبركة الواسعة.',
    ],
    promotional: [
      'جمعة مباركة ورزق واسع',
      'بركة الجمعة في الرزق الحلال',
      'جمعة خير وبركة',
    ],
  },
  yemen_national: {
    corporate: [
      'نفخر في هذه المناسبة الوطنية الغالية بتاريخنا وروح العمل والعطاء:',
      'تتجدد معاني الاعتزاز والانتماء في ذكرى العيد الوطني المجيد:',
      'بمناسبة اليوم الوطني، نشارككم التهنئة ونؤكد استمرار مسيرة العمل والإنتاج:',
    ],
    personal: [
      'بمناسبة ذكرى العيد الوطني المجيد، نرفع أسمى آيات التهاني والتبريكات.',
      'كل عام ووطننا الحبيب بألف خير',
      'دام عزك يا يمن الإيمان',
    ],
    promotional: [
      'إنتاج وطني نفخر بجودته',
      'معاً لدعم الصناعة الوطنية',
      'نماء وعطاء من أرض اليمن',
    ],
  },
  eids: {
    corporate: [
      'بقلوب عامرة بالبشائر والمودة، نبارك لكم حلول العيد السعيد:',
      'أجمل التهاني وأعطر التبريكات بمناسبة حلول العيد المبارك:',
      'تتقدم إدارة ومنتسبو الشركة بأصدق التهاني بمناسبة حلول العيد المبارك:',
    ],
    personal: [
      'مع إشراقة أيام العيد، نرجو الله أن يجعل أيامكم كلها أفراحًا وأعيادًا.',
      'كل عام وأنتم بخير، وعيدكم مبارك سعيد.',
      'أعاده الله عليكم بالمسرات',
    ],
    promotional: [
      'بهجة العيد مع منتجات الزيلعي',
      'عيد مبارك وعروض مميزة',
      'ضيافة العيد بأجود المنتجات',
    ],
  },
  weddings: {
    corporate: [
      'بقلوب تفيض بالسرور، نشارككم بهجة الفرح ونزف أصدق التهاني:',
      'تتقدم أسرة شركة الزيلعي بالتهاني',
      'أجمل التهاني وأصدق التبريكات بمناسبة الزفاف المبارك.',
    ],
    personal: [
      'بارك الله لهما وبارك عليهما وجمع بينهما في خير:',
      'أفراح عامرة بالمسرات والبركة والود الدائم:',
      'ألف مبروك وبارك الله لكما',
    ],
    promotional: [
      'ليلة فرح لا تُنسى',
      'أجمل التبريكات بهذه المناسبة',
      'سعادة دائمة وأفراح عامرة',
    ],
  },
  condolences: {
    corporate: [
      'إنا لله وإنا إليه راجعون؛ بقلوب مؤمنة بقضاء الله وقدره، نتقدم بخالص التعازي وصادق المواساة.',
      'بيان تعزية ومواساة',
      'خالص التعازي باسم الشركة',
    ],
    personal: [
      'ببالغ الحزن والأسى، نشارككم مصابكم الجلل، ونسأل الله للفقيد الرحمة والمغفرة:',
      'لله ما أخذ وله ما أعطى وكل شيء عنده بأجل مسمى، نسأل الله الصبر والسلوان:',
      'عظّم الله أجركم وأحسن عزاءكم',
    ],
    promotional: [
      'لله ما أخذ وله ما أعطى',
      'خالص المواساة والدعاء',
      'نسأل الله له الرحمة',
    ],
  },
};

const CLOSING_POOL: Record<StudioMode, Record<MessageTone, string[]>> = {
  products: {
    corporate: [
      'معًا نحو جودة غذائية موثوقة في كل بيت.',
      'للتواصل والطلب والاستفسار عبر الرقم المجاني {tollFree} أو الواتساب {whatsapp}.',
    ],
    personal: ['صحة وهناء لمائدتكم كل يوم', 'للتواصل والطلب والاستفسار عبر الرقم المجاني أو الواتساب.'],
    promotional: [
      'بلدي 100% | مذبوح باليد | تغذية نباتية متكاملة.',
      'للطلب الفوري تواصل معنا على {whatsapp}',
    ],
  },
  friday: {
    corporate: [
      'جمعة عامرة بالخير والطمأنينة.',
      'مع أطيب تحيات {companyName}',
      'تقبّل الله طاعاتكم وبارك في جمعتكم وأعمالكم.',
    ],
    personal: [
      'لا تنسوا قراءة سورة الكهف والإكثار من الصلاة على النبي ﷺ.',
      'لا تنسونا من صالح دعائكم في ساعة الاستجابة',
    ],
    promotional: ['بارك الله لكم في أعمالكم وأرزاقكم', 'جمعة طيبة مباركة للجميع'],
  },
  yemen_national: {
    corporate: [
      'ودامت الأيام عامرة بالخير والعمل والبناء.',
      'مع خالص التقدير والاعتزاز بالمناسبة الوطنية.',
      '{companyName} — صناعة وطنية نفخر بها',
    ],
    personal: ['كل عام واليمن وأهله في خير وسلام وعزة.', 'دام عز الوطن ورايته خفاقة'],
    promotional: ['من خيرات أرضنا الطيبة إلى كل بيت يمني', 'جودة وطنية بأعلى المقاييس'],
  },
  eids: {
    corporate: [
      'أعاده الله علينا وعليكم بالخير واليُمن والبركات.',
      'نسعد بخدمتكم ونتمنى لكم إجازة وعيدًا مليئًا بالمسرات.',
      'تقبل الله طاعتكم — {companyName}',
    ],
    personal: ['عساكم من عواده بالصحة والعافية والمسرات.', 'كل عام وأنتم ومن تحبون بخير'],
    promotional: ['خدمتكم تسعدنا دوماً عبر الرقم {tollFree}', 'عيد سعيد ومائدة عامرة بالخير'],
  },
  weddings: {
    corporate: [
      'ألف مبروك، وحياة زوجية سعيدة ملؤها المودة والسكينة.',
      'مع أطيب التهاني من أسرة {companyName}',
    ],
    personal: [
      'دامت أفراحكم عامرة بالمسرات والبركة.',
      'بحضوركم تكتمل فرحتنا ويزدان سرورنا.',
    ],
    promotional: ['ألف مبروك لـ {hostName}', 'سائلين الله لهما حياة مليئة بالمودة'],
  },
  condolences: {
    corporate: [
      'أعظم الله أجركم، وأحسن عزاءكم، وغفر لميتكم.',
      'عن إدارة ومنتسبي {companyName}',
    ],
    personal: [
      'رحم الله الفقيد بواسع رحمته، وألهم أهله وذويه الصبر والسلوان.',
      'لا أراكم الله مكروهًا في عزيز لديكم.',
    ],
    promotional: ['خالص الدعاء بالرحمة والمغفرة', 'لا أراكم الله مكروهاً في عزيز'],
  },
};

export function interpolatePlaceholders(
  text: string,
  context: DynamicContext,
  brand: BrandKit
): string {
  return text
    .replace(/\{companyName\}/g, brand.companyName)
    .replace(/\{tollFree\}/g, brand.tollFreeNumber)
    .replace(/\{whatsapp\}/g, brand.whatsapp)
    .replace(/\{groomName\}|\{groom_name\}/g, context.groomName || 'العريس')
    .replace(/\{brideName\}|\{bride_name\}/g, context.brideName || 'العروس')
    .replace(/\{hostName\}/g, context.hostName || 'الأهل الكرام')
    .replace(/\{family_1\}/g, context.family1 || context.hostName || 'آل الزيلعي')
    .replace(/\{family_2\}/g, context.family2 || 'آل منصور')
    .replace(/\{event_day\}/g, context.eventDay || 'الجمعة')
    .replace(/\{eventDate\}|\{event_date\}/g, context.eventDate || 'في الموعد المحدد')
    .replace(/\{eventLocation\}|\{venue\}/g, context.eventLocation || 'في قاعة الاحتفالات')
    .replace(/\{deceasedName\}|\{deceased_name\}/g, context.deceasedName || 'الفقيد رحمه الله')
    .replace(/\{familyName\}|\{family_name\}/g, context.familyName || 'أسرة الفقيد')
    .replace(/\{recipientName\}/g, context.recipientName || 'الجميع');
}

export function composeWeddingCardText(
  context: DynamicContext,
  brand: BrandKit,
  variantIndex = 0,
  wordRules: WordFilterRule[] = loadWordFilterRulesSync()
): {
  headline: string;
  subheadline: string;
  body: string;
  featureStrip: string;
  hashtags: string[];
} {
  const groom = context.groomName.trim() || 'العريس الغالي';
  const host = context.hostName.trim() || context.family1.trim() || 'الأهل الكرام';
  const familyPair =
    context.family1.trim() && context.family2.trim()
      ? `${context.family1.trim()} و${context.family2.trim()}`
      : host;
  const venue = context.eventLocation.trim() || 'قاعة الاحتفالات';
  const dayPart = context.eventDay.trim() ? `يوم ${context.eventDay.trim()}` : '';
  const datePart = context.eventDate.trim() ? `الموافق ${context.eventDate.trim()}` : '';
  const whenLine = [dayPart, datePart].filter(Boolean).join(' ') || 'في الموعد المحدد';

  if (context.weddingMode === 'congratulation') {
    const formulas = [
      {
        headline: `ألف مبارك زفاف ${groom}`,
        subheadline: 'بارك الله لهما وبارك عليهما وجمع بينهما في خير',
        body: `نتقدم بأصدق التهاني والتبريكات إلى العريس الغالي (${groom}) بمناسبة زفافه الميمون${datePart ? ` (${datePart})` : ''}، سائلين الله له حياةً زوجيةً سعيدةً عامرةً بالمودة والرحمة والسكينة.`,
        strip: context.includeCorporateSignature
          ? `مع أطيب تهاني ${brand.companyName}`
          : 'دامت دياركم عامرة بالأفراح والمسرات',
      },
      {
        headline: 'بارك الله للعروسين',
        subheadline: `تهنئة قلبية للعريس ${groom}`,
        body: `بقلوبٍ يملؤها الفرح والسرور نبارك للأخ العزيز (${groom}) دخوله القفص الذهبي، وندعو الله أن يجمع بينهما على خيرٍ ويرزقهما السعادة الدائمة والذرية الصالحة.`,
        strip: context.includeCorporateSignature
          ? `تهنئة خاصة من أسرة ${brand.companyName}`
          : 'ألف مبروك وعقبال الفرحة الدائمة',
      },
      {
        headline: `تهنئة زفاف سعيدة`,
        subheadline: `للعريس الغالي ${groom}`,
        body: `أسمى آيات التهاني والتبريكات نزفها للعريس (${groom}) بمناسبة الزواج المبارك، بارك الله لكما وبارك عليكما وجمع بينكما في خير وعافية.`,
        strip: context.includeCorporateSignature
          ? `مبارك من أسرة ${brand.companyName}`
          : 'جعل الله أيامكم كلها أفراحاً وسروراً',
      },
    ];
    const picked = formulas[variantIndex % formulas.length];
    return {
      headline: applyWordRules(picked.headline, wordRules),
      subheadline: applyWordRules(picked.subheadline, wordRules),
      body: applyWordRules(picked.body, wordRules),
      featureStrip: applyWordRules(picked.strip, wordRules),
      hashtags: ['#تهنئة_زفاف', '#بارك_الله_لهما', '#أفراح'],
    };
  }

  // Wedding Invitation Mode
  const invites = [
    {
      headline: 'دعوة زفاف كريمة',
      subheadline: `أفراح ${familyPair}`,
      body: `يتشرف ${host} بدعوتكم لحضور حفل زفاف نجلهم الغالي (${groom})، وذلك ${whenLine} في ${venue}. بحضوركم تكتمل فرحتنا ويزدان سرورنا.`,
      strip: `التشريف بحضوركم يسعدنا · ${venue}`,
    },
    {
      headline: `دعوة لحضور حفل زفاف ${groom}`,
      subheadline: 'بارك الله لهما وبارك عليهما وجمع بينهما في خير',
      body: `يسر ${familyPair} دعوتكم لمشاركتهم فرحتهم الغامرة بمناسبة زفاف (${groom})، وذلك ${whenLine} في ${venue}. يا مرحباً بالجميع.`,
      strip: `${whenLine} · ${venue}`,
    },
    {
      headline: 'بطاقة دعوة زفاف',
      subheadline: `حفل زفاف العريس ${groom}`,
      body: `تطيب الليالي بوصالكم وتكتمل البهجة بلقائكم، يتشرف ${host} بدعوتكم لحضور مأدبة وحفل زفاف (${groom}) ${whenLine} في ${venue}.`,
      strip: context.includeCorporateSignature
        ? `مع تحيات ${brand.companyName} · دامت الأفراح`
        : 'بحضوركم تكتمل فرحتنا ودامت دياركم عامرة بالأفراح',
    },
  ];
  const picked = invites[variantIndex % invites.length];
  return {
    headline: applyWordRules(picked.headline, wordRules),
    subheadline: applyWordRules(picked.subheadline, wordRules),
    body: applyWordRules(picked.body, wordRules),
    featureStrip: applyWordRules(picked.strip, wordRules),
    hashtags: ['#دعوة_زفاف', '#أفراح', '#تشرفونا'],
  };
}

const recentComboKeys: string[] = [];

export function composeSmartAlgorithmicMessage(params: {
  mode: StudioMode;
  library: LibraryMessageItem[];
  context: DynamicContext;
  brand: BrandKit;
  extraPools?: LibraryPools;
  wordRules?: WordFilterRule[];
}): {
  headline: string;
  subheadline: string;
  body: string;
  featureStrip: string;
  attribution?: string;
  hashtags: string[];
} {
  const { mode, library, context, brand, extraPools, wordRules = loadWordFilterRulesSync() } = params;

  if (mode === 'weddings') {
    const idx = recentComboKeys.length;
    recentComboKeys.push(`wed|${context.weddingMode}|${idx}`);
    if (recentComboKeys.length > 15) recentComboKeys.shift();
    return composeWeddingCardText(context, brand, idx, wordRules);
  }

  const candidates = library.filter((m) => m.category === mode);
  const pool = candidates.length > 0 ? candidates : SEED_LIBRARY_MESSAGES;
  const openings = Array.from(
    new Set([...OPENING_POOL[mode][context.tone], ...(extraPools?.openings?.[mode] || [])])
  );
  const closings = Array.from(
    new Set([...CLOSING_POOL[mode][context.tone], ...(extraPools?.closings?.[mode] || [])])
  );

  // Try up to 12 combinations to avoid repeating recent outputs
  let chosenMsg = pool[0];
  let chosenOpen = openings[0];
  let chosenClose = closings[0];

  for (let attempt = 0; attempt < 12; attempt++) {
    const m = pool[Math.floor(Math.random() * pool.length)];
    const o = openings[Math.floor(Math.random() * openings.length)];
    const c = closings[Math.floor(Math.random() * closings.length)];
    const comboKey = `${m.id}|${o}|${c}`;
    if (!recentComboKeys.includes(comboKey) || attempt === 11) {
      chosenMsg = m;
      chosenOpen = o;
      chosenClose = c;
      recentComboKeys.push(comboKey);
      if (recentComboKeys.length > 15) recentComboKeys.shift();
      break;
    }
  }

  const headline = applyWordRules(
    interpolatePlaceholders(chosenMsg.opening || chosenOpen, context, brand),
    wordRules
  );
  const subheadline = applyWordRules(interpolatePlaceholders(chosenOpen, context, brand), wordRules);
  const core = applyWordRules(interpolatePlaceholders(chosenMsg.coreText, context, brand), wordRules);
  const closing = applyWordRules(interpolatePlaceholders(chosenClose, context, brand), wordRules);

  const rawBody = chosenMsg.attribution
    ? `${core}\n[${chosenMsg.attribution}]`
    : core;
  const body = applyWordRules(rawBody, wordRules);
  const cleanAttribution = chosenMsg.attribution
    ? applyWordRules(chosenMsg.attribution, wordRules)
    : undefined;

  return {
    headline,
    subheadline: subheadline === headline ? applyWordRules(chosenMsg.title, wordRules) : subheadline,
    body,
    featureStrip: closing,
    attribution: cleanAttribution || undefined,
    hashtags: chosenMsg.hashtags,
  };
}

export function buildSocialCaption(params: {
  mode: StudioMode;
  headline: string;
  subheadline: string;
  body: string;
  featureStrip?: string;
  weightLabel?: string;
  brand: BrandKit;
  includeBrandBlock?: boolean;
  wordRules?: WordFilterRule[];
}): string {
  const {
    mode,
    headline,
    subheadline,
    body,
    featureStrip,
    weightLabel,
    brand,
    includeBrandBlock = true,
    wordRules = loadWordFilterRulesSync(),
  } = params;
  const divider = '━━━━━━━━━━━━━━━';

  const headerPrefix: Record<StudioMode, string> = {
    products: '🌿',
    friday: '🕌',
    yemen_national: '🇾🇪',
    eids: '🌙',
    weddings: '💐',
    condolences: '🤲',
  };

  const cleanHeadline = applyWordRules(headline, wordRules);
  const cleanSubheadline = applyWordRules(subheadline, wordRules);
  const cleanBody = applyWordRules(body, wordRules);
  const cleanFeatureStrip = featureStrip ? applyWordRules(featureStrip, wordRules) : '';
  const cleanWeight = weightLabel ? applyWordRules(weightLabel, wordRules) : '';

  const lines = [
    `${headerPrefix[mode]} ${cleanHeadline}${cleanWeight ? ` (${cleanWeight})` : ''}${cleanSubheadline ? ` — ${cleanSubheadline}` : ''}`,
    '',
    cleanBody,
    cleanFeatureStrip ? `\n• ${cleanFeatureStrip}` : '',
  ];

  if (includeBrandBlock && mode !== 'condolences') {
    lines.push(
      '',
      divider,
      `🏢 ${brand.companyName}`,
      `📞 ${brand.tollFreeLabel}: ${brand.tollFreeNumber}`,
      `📱 واتساب: ${brand.whatsapp}`,
      `📘 فيسبوك: ${brand.facebook}`,
      `📸 إنستغرام: ${brand.instagram}`
    );
  } else if (includeBrandBlock && mode === 'condolences') {
    lines.push('', divider, `${brand.companyName}`);
  }

  const matched = SEED_LIBRARY_MESSAGES.find((m) => m.category === mode);
  if (matched) {
    lines.push('', matched.hashtags.join(' '));
  }

  return applyWordRules(
    lines.filter((l) => l !== undefined).join('\n').replace(/\n{3,}/g, '\n\n'),
    wordRules,
    { preserveParagraphBreaks: true }
  );
}
