import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Filter,
  FolderOpen,
  Globe,
  KeyRound,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  buildSocialCaption,
  DEFAULT_BRAND_KIT,
  DEFAULT_REMOTE_LIBRARY_URL,
  FALLBACK_REMOTE_LIBRARY_URL,
} from '../data/offlineLibrary';
import {
  DEFAULT_PRODUCT_CATALOG,
  inferPresetAndGroupFromName,
  PRODUCT_CATEGORY_GROUPS,
  PRODUCT_PRESET_OPTIONS,
  resolveProductGroup,
} from '../data/productCatalog';
import {
  ASPECT_RATIOS,
  BrandKit,
  CatalogProduct,
  PosterDesign,
  ProductCategoryGroup,
  ProductPresetId,
  SavedDesignItem,
  WordFilterRule,
} from '../types/studio';
import { buildWhatsAppUrl, normalizeWhatsAppPhone } from '../utils/dispatchEngine';
import { OFFICIAL_ZAILCO_LOGO_URL } from '../utils/lockedLogo';
import {
  applyRemoteLibraryPack,
  buildJsDelivrLibraryUrl,
  buildRemotePackPreview,
  clearRemoteLibraryMeta,
  exportZailcoLibraryPackJson,
  fetchAndValidateRemoteLibraryPack,
  getRemoteLibraryBackupInfo,
  loadRemoteLibraryMeta,
  RemoteLibraryBackupInfo,
  RemoteLibraryMeta,
  RemotePackPreview,
  RemoteSyncMode,
  restoreLibraryBackup,
  ValidatedRemotePack,
} from '../utils/storage';
import {
  applyWordRules,
  DEFAULT_WORD_FILTER_RULES,
  sanitizeBrandKit,
  sanitizeCatalogProduct,
} from '../utils/wordFilter';
import { ProductPackagingThumbnail, ZailaiLogoMark } from './BrandAssets';
import { DailyMarketingPanel } from './DailyMarketingPanel';
import { TargetNumbersManager } from './TargetNumbersManager';
import { DeveloperCard } from './DeveloperCard';

/* 1. Brand Kit Settings, Catalog & Backup Modal */
export const BrandSettingsModal: React.FC<{
  open: boolean;
  brand: BrandKit;
  wordRules: WordFilterRule[];
  productCatalog?: CatalogProduct[];
  settingsPin?: string;
  onClose: () => void;
  onSaveBrand: (brand: BrandKit) => void;
  onSaveWordRules: (rules: WordFilterRule[]) => void;
  onSaveProductCatalog?: (catalog: CatalogProduct[]) => void;
  onSaveSettingsPin?: (pin: string) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onRemoteLibraryApplied?: () => Promise<void> | void;
}> = ({
  open,
  brand,
  wordRules,
  productCatalog = DEFAULT_PRODUCT_CATALOG,
  settingsPin = '',
  onClose,
  onSaveBrand,
  onSaveWordRules,
  onSaveProductCatalog,
  onSaveSettingsPin,
  onExportBackup,
  onImportBackup,
  onRemoteLibraryApplied,
}) => {
  const [draft, setDraft] = useState<BrandKit>(brand);
  const [draftRules, setDraftRules] = useState<WordFilterRule[]>(wordRules);
  const [draftCatalog, setDraftCatalog] = useState<CatalogProduct[]>(productCatalog);
  const [draftPin, setDraftPin] = useState<string>(settingsPin);
  const [newProdName, setNewProdName] = useState('');
  const [newProdWeights, setNewProdWeights] = useState('500g, 1000g');
  const [newProdTagline, setNewProdTagline] = useState('');
  const [newProdGroup, setNewProdGroup] = useState<ProductCategoryGroup>('chicken_cuts');
  const [newProdPreset, setNewProdPreset] = useState<ProductPresetId>('chicken-bag');
  const [newBlocked, setNewBlocked] = useState('');
  const [newReplacement, setNewReplacement] = useState('');
  const [logoImgFailed, setLogoImgFailed] = useState(false);
  const [remoteSyncMode, setRemoteSyncMode] = useState<RemoteSyncMode>('merge');
  const [applyRemoteBrandInfo, setApplyRemoteBrandInfo] = useState(false);
  const [isTestingRemote, setIsTestingRemote] = useState(false);
  const [remoteMeta, setRemoteMeta] = useState<RemoteLibraryMeta | null>(() =>
    loadRemoteLibraryMeta()
  );
  const [remoteBackupInfo, setRemoteBackupInfo] = useState<RemoteLibraryBackupInfo | null>(() =>
    getRemoteLibraryBackupInfo()
  );
  const [pendingPreview, setPendingPreview] = useState<{
    pack: ValidatedRemotePack;
    preview: RemotePackPreview;
  } | null>(null);
  const [replaceConfirmed, setReplaceConfirmed] = useState(false);
  const [remoteFeedback, setRemoteFeedback] = useState<{
    kind: 'success' | 'info' | 'error';
    text: string;
  } | null>(null);
  const [ghUser, setGhUser] = useState('');
  const [ghRepo, setGhRepo] = useState('');
  const [exportPackVersion, setExportPackVersion] = useState(
    () => loadRemoteLibraryMeta()?.version || '2.1.0'
  );
  const [isExportingPack, setIsExportingPack] = useState(false);
  const [copiedCdnUrl, setCopiedCdnUrl] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const generatedCdnUrl = buildJsDelivrLibraryUrl(ghUser, ghRepo);
  const hasInvalidGhInput =
    Boolean(ghUser.trim() || ghRepo.trim()) &&
    Boolean(ghUser.trim() && ghRepo.trim()) &&
    !generatedCdnUrl;

  const formatBackupTime = (ms: number) => {
    try {
      return new Date(ms).toLocaleString('ar-YE', {
        dateStyle: 'short',
        timeStyle: 'short',
      });
    } catch {
      return new Date(ms).toISOString().slice(0, 16).replace('T', ' ');
    }
  };

  const handleTestAndPreviewRemote = async () => {
    if (!draft.remoteSyncUrl.trim()) {
      setRemoteFeedback({
        kind: 'info',
        text: 'أدخل رابط JSON حقيقي أولاً',
      });
      return;
    }
    setIsTestingRemote(true);
    setRemoteFeedback(null);
    setPendingPreview(null);
    setReplaceConfirmed(false);
    try {
      const pack = await fetchAndValidateRemoteLibraryPack(draft.remoteSyncUrl);
      const preview = await buildRemotePackPreview(pack);
      setPendingPreview({ pack, preview });
      setRemoteFeedback({
        kind: pack.upToDate ? 'info' : 'success',
        text: pack.upToDate
          ? `تم فحص الحزمة (v${pack.version}) بنجاح وهي مطابقة لآخر إصدار مثبّت. راجع المعاينة أدناه قبل إعادة التطبيق إن رغبت.`
          : `تم الفحص الأمني للمحتوى بنجاح! راجع تفاصيل الحزمة (v${pack.version}) أدناه ثم اضغط «تطبيق التحديث الآن».`,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'تعذر الاتصال بالرابط البعيد. تظل المكتبة المحلية تعمل بأمان.';
      setRemoteFeedback({ kind: 'error', text: msg });
    } finally {
      setIsTestingRemote(false);
    }
  };

  const handleConfirmApplyRemote = async () => {
    if (!pendingPreview) return;
    if (remoteSyncMode === 'replace' && !replaceConfirmed) {
      setRemoteFeedback({
        kind: 'error',
        text: 'يرجى تحديد مربع تأكيد الاستبدال أولاً، أو اختيار «دمج آمن مع المكتبة الحالية».',
      });
      return;
    }

    setIsTestingRemote(true);
    setRemoteFeedback(null);
    try {
      const { pack } = pendingPreview;
      const result = await applyRemoteLibraryPack(pack, {
        mode: remoteSyncMode,
        forceApply: true,
      });

      if (applyRemoteBrandInfo) {
        setDraft((prev) => ({
          ...prev,
          companyName: pack.brand || prev.companyName,
          whatsapp: pack.whatsapp || prev.whatsapp,
          tollFreeNumber: pack.tollFree || prev.tollFreeNumber,
          facebook: pack.social?.facebook || prev.facebook,
          instagram: pack.social?.instagram || prev.instagram,
          primaryColor: pack.theme?.primaryColor || prev.primaryColor,
          secondaryColor: pack.theme?.secondaryColor || prev.secondaryColor,
          darkColor: pack.theme?.darkColor || prev.darkColor,
        }));
      }

      setPendingPreview(null);
      setReplaceConfirmed(false);
      setRemoteMeta(loadRemoteLibraryMeta());
      setRemoteBackupInfo(getRemoteLibraryBackupInfo());
      await onRemoteLibraryApplied?.();

      const modeLabel = remoteSyncMode === 'replace' ? 'استبدال' : 'دمج آمن';
      setRemoteFeedback({
        kind: 'success',
        text: `تم تطبيق ${result.sourceLabel} بنجاح (${modeLabel}) مع حفظ نسخة احتياطية تلقائية: ${result.totalImported} عنصراً${result.addedCount > 0 ? `، جديد ${result.addedCount}` : ''}${result.updatedCount > 0 ? `، محدّث ${result.updatedCount}` : ''}${result.assetsCount > 0 ? `، و${result.assetsCount} صورة HTTPS` : ''}.`,
      });
    } catch (err) {
      setRemoteFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'تعذر تطبيق حزمة التحديث.',
      });
    } finally {
      setIsTestingRemote(false);
    }
  };

  const handleRestorePreviousBackup = async () => {
    setIsTestingRemote(true);
    setRemoteFeedback(null);
    setPendingPreview(null);
    try {
      const res = await restoreLibraryBackup();
      if (res.restoredBrand) {
        setDraft(res.restoredBrand);
        onSaveBrand(res.restoredBrand);
      }
      setRemoteMeta(loadRemoteLibraryMeta());
      await onRemoteLibraryApplied?.();
      setRemoteFeedback({
        kind: 'success',
        text: `تمت استعادة آخر نسخة احتياطية بنجاح (${res.restoredCount} عنصراً${res.restoredBrand ? ' مع إعدادات الهوية' : ''}).`,
      });
    } catch (err) {
      setRemoteFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'تعذرت استعادة النسخة الاحتياطية.',
      });
    } finally {
      setIsTestingRemote(false);
    }
  };

  const handleCopyCdnUrl = async () => {
    if (!generatedCdnUrl) return;
    setExportFeedback(null);
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(generatedCdnUrl);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = generatedCdnUrl;
        ta.setAttribute('readonly', 'true');
        ta.className = 'fixed -top-full opacity-0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedCdnUrl(true);
      window.setTimeout(() => setCopiedCdnUrl(false), 2000);
    } else {
      setExportFeedback({
        kind: 'error',
        text: 'تعذر النسخ التلقائي — يمكنك تحديد الرابط يدوياً ونسخه.',
      });
    }
  };

  const handleUseCdnUrl = () => {
    if (!generatedCdnUrl) return;
    setDraft((prev) => ({ ...prev, remoteSyncUrl: generatedCdnUrl }));
    setPendingPreview(null);
    setRemoteFeedback({
      kind: 'info',
      text: 'تم وضع رابط cdn.jsdelivr.net في الحقل. بعد رفع zailco-library.json إلى فرع main اضغط «اختبار وجلب ومعاينة».',
    });
  };

  const handleDownloadLibraryPack = async () => {
    setIsExportingPack(true);
    setExportFeedback(null);
    try {
      const result = await exportZailcoLibraryPackJson(draft, {
        version: exportPackVersion,
      });
      const blob = new Blob([result.json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'zailco-library.json';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportFeedback({
        kind: 'success',
        text: `تم تصدير zailco-library.json بنجاح (${result.itemCount} عنصراً · v${result.version}) — نظيف وخالٍ من أي مفاتيح API أو أسرار.`,
      });
    } catch (err) {
      setExportFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'تعذر تصدير ملف حزمة المكتبة.',
      });
    } finally {
      setIsExportingPack(false);
    }
  };

  const handleAddCatalogProduct = () => {
    const name = newProdName.trim();
    if (!name) return;
    const weights = newProdWeights
      .split(/[,،]/)
      .map((w) => w.trim())
      .filter(Boolean);
    const nextItem: CatalogProduct = {
      id: `cat_${Date.now()}`,
      name,
      englishName: name,
      defaultTagline: newProdTagline.trim() || `${name} الزيلعي — جودة طازجة يومياً`,
      weights: weights.length > 0 ? weights : ['1000g'],
      presetId: newProdPreset,
      badgePrimary: newProdGroup === 'eggs' ? 'بلدي 100%' : 'طازج 100%',
      customImageUrl: null,
      categoryType: newProdGroup === 'eggs' ? 'eggs' : 'chicken',
      productGroup: newProdGroup,
    };
    setDraftCatalog((prev) => [...prev, nextItem]);
    setNewProdName('');
    setNewProdTagline('');
  };

  const handleCatalogPhotoUpload = (productId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const url = reader.result;
        setDraftCatalog((prev) =>
          prev.map((p) => (p.id === productId ? { ...p, customImageUrl: url } : p))
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddWordRule = () => {
    const blocked = newBlocked.trim();
    if (!blocked) return;
    setDraftRules((prev) => [
      ...prev,
      {
        id: `wf_${Date.now()}`,
        blocked,
        replacement: newReplacement.trim(),
        enabled: true,
      },
    ]);
    setNewBlocked('');
    setNewReplacement('');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, customLogoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-[#E2E8E4] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8E4]">
          <h2 className="text-base font-extrabold text-[#1E2421]">
            إعدادات الهوية البصرية والنسخ الاحتياطي
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5F6D64] hover:bg-[#F5F7F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Logo Preview & Upload */}
          <div className="flex items-center gap-4 pb-5 border-b border-[#EEF2EF]">
            {draft.customLogoUrl ? (
              <img
                src={draft.customLogoUrl}
                alt="شعار الشركة"
                className="w-20 h-20 rounded-xl object-contain border border-[#DCE3DE] bg-white p-1.5"
              />
            ) : !logoImgFailed ? (
              <img
                src={OFFICIAL_ZAILCO_LOGO_URL}
                alt="شعار الشركة الرسمي"
                onError={() => setLogoImgFailed(true)}
                className="w-20 h-20 rounded-xl object-contain border border-[#DCE3DE] bg-white p-1.5"
              />
            ) : (
              <ZailaiLogoMark size={80} />
            )}
            <div className="space-y-2">
              <div className="text-sm font-bold text-[#1E2421]">
                الشعار الرسمي للشركة (محمي ومقفّل تلقائياً)
              </div>
              <p className="text-[11px] text-[#5F6D64]">
                يظل الشعار ثابتاً ومحفوظاً بأبعاده وألوانه الأصلية عند تبديل القوالب أو الفئات أو فلاتر الخلفية، ولا يتغير إلا من هنا.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="px-3 py-1.5 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>تغيير الشعار</span>
                </button>
                {draft.customLogoUrl && (
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, customLogoUrl: null }))}
                    className="px-3 py-1.5 text-xs font-bold border border-[#DCE3DE] text-[#1E2421] rounded-lg hover:bg-[#F5F7F5] cursor-pointer"
                  >
                    استعادة الشعار الرسمي المعتمد
                  </button>
                )}
              </div>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </div>
          </div>

          {/* Company & Contact Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#1E2421] mb-1">اسم الشركة</label>
              <input
                type="text"
                value={draft.companyName}
                onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E2421] mb-1">عنوان الرقم المجاني</label>
              <input
                type="text"
                value={draft.tollFreeLabel}
                onChange={(e) => setDraft({ ...draft, tollFreeLabel: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E2421] mb-1">الرقم المجاني</label>
              <input
                type="text"
                dir="ltr"
                value={draft.tollFreeNumber}
                onChange={(e) => setDraft({ ...draft, tollFreeNumber: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E2421] mb-1">حساب فيسبوك</label>
              <input
                type="text"
                dir="ltr"
                value={draft.facebook}
                onChange={(e) => setDraft({ ...draft, facebook: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E2421] mb-1">حساب إنستغرام</label>
              <input
                type="text"
                dir="ltr"
                value={draft.instagram}
                onChange={(e) => setDraft({ ...draft, instagram: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E2421] mb-1">رقم الواتساب</label>
              <input
                type="text"
                dir="ltr"
                value={draft.whatsapp}
                onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A] tabular-nums"
              />
            </div>

            <div className="md:col-span-2 rounded-xl border border-[#DCE3DE] bg-[#F8FAF8] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E2421]">
                  <Globe className="w-4 h-4 text-[#1B7F3A]" />
                  <span>رابط تحديث المكتبة عن بُعد (JSON Pack اختياري — HTTPS فقط)</span>
                </label>
                {remoteMeta && (
                  <span className="text-[10px] font-bold text-[#1B7F3A] bg-[#E9F6EE] px-2 py-0.5 rounded-full">
                    آخر إصدار: v{remoteMeta.version} ({remoteMeta.itemCount} عنصر)
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  dir="ltr"
                  placeholder={DEFAULT_REMOTE_LIBRARY_URL}
                  value={draft.remoteSyncUrl}
                  onChange={(e) => {
                    setDraft({ ...draft, remoteSyncUrl: e.target.value });
                    if (remoteFeedback) setRemoteFeedback(null);
                    if (pendingPreview) setPendingPreview(null);
                  }}
                  className="flex-1 px-3 py-2 text-xs bg-white border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
                />
                <button
                  type="button"
                  disabled={isTestingRemote || !draft.remoteSyncUrl.trim()}
                  onClick={handleTestAndPreviewRemote}
                  title={!draft.remoteSyncUrl.trim() ? 'أدخل رابط JSON حقيقي أولاً' : 'اختبار وجلب ومعاينة الحزمة'}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTestingRemote ? 'animate-spin' : ''}`} />
                  <span>{isTestingRemote ? 'جاري الفحص...' : 'اختبار وجلب ومعاينة'}</span>
                </button>
              </div>
              {!draft.remoteSyncUrl.trim() && (
                <p className="text-[11px] font-semibold text-[#5F6D64]">
                  أدخل رابط JSON حقيقي أولاً — الرابط الافتراضي المعتمد:{' '}
                  <span dir="ltr" className="font-mono text-[#1B7F3A] break-all">
                    {DEFAULT_REMOTE_LIBRARY_URL}
                  </span>
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 text-[10px]">
                <button
                  type="button"
                  disabled={draft.remoteSyncUrl.trim() === DEFAULT_REMOTE_LIBRARY_URL}
                  onClick={() => {
                    setDraft({ ...draft, remoteSyncUrl: DEFAULT_REMOTE_LIBRARY_URL });
                    setPendingPreview(null);
                    setRemoteFeedback({
                      kind: 'info',
                      text: 'تم تعيين رابط jsDelivr الافتراضي الأساسي. اضغط «اختبار وجلب ومعاينة» للفحص.',
                    });
                  }}
                  className="px-2.5 py-1 rounded-md font-bold border border-[#B8DEC3] bg-[#E9F6EE] text-[#14532D] hover:bg-[#DCF1E3] disabled:opacity-50 disabled:cursor-default cursor-pointer"
                >
                  الرابط الأساسي (jsDelivr)
                </button>
                <button
                  type="button"
                  disabled={draft.remoteSyncUrl.trim() === FALLBACK_REMOTE_LIBRARY_URL}
                  onClick={() => {
                    setDraft({ ...draft, remoteSyncUrl: FALLBACK_REMOTE_LIBRARY_URL });
                    setPendingPreview(null);
                    setRemoteFeedback({
                      kind: 'info',
                      text: 'تم التبديل إلى رابط GitHub Raw الاحتياطي. اضغط «اختبار وجلب ومعاينة» للفحص.',
                    });
                  }}
                  className="px-2.5 py-1 rounded-md font-bold border border-[#DCE3DE] bg-white text-[#4B5850] hover:bg-[#F5F7F5] disabled:opacity-50 disabled:cursor-default cursor-pointer"
                >
                  البديل الاحتياطي (GitHub Raw)
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-1 p-0.5 bg-white border border-[#DCE3DE] rounded-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setRemoteSyncMode('merge');
                      setReplaceConfirmed(false);
                    }}
                    className={`px-2.5 py-1 rounded-md font-bold cursor-pointer transition-colors ${
                      remoteSyncMode === 'merge'
                        ? 'bg-[#1B7F3A] text-white'
                        : 'text-[#5F6D64] hover:text-[#1E2421]'
                    }`}
                  >
                    دمج آمن مع المكتبة الحالية
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRemoteSyncMode('replace');
                      setReplaceConfirmed(false);
                    }}
                    className={`px-2.5 py-1 rounded-md font-bold cursor-pointer transition-colors ${
                      remoteSyncMode === 'replace'
                        ? 'bg-[#B45309] text-white'
                        : 'text-[#5F6D64] hover:text-[#1E2421]'
                    }`}
                  >
                    استبدال بعد تأكيد
                  </button>
                </div>

                <label className="flex items-center gap-1.5 font-semibold text-[#4B5850] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyRemoteBrandInfo}
                    onChange={(e) => setApplyRemoteBrandInfo(e.target.checked)}
                    className="accent-[#1B7F3A]"
                  />
                  <span>تطبيق الهوية والألوان من الملف إن وُجدت</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#5F6D64]">
                <span>
                  الحقل اختياري — يقبل روابط <strong>https://</strong> فقط (يوصى بـ <span dir="ltr" className="font-mono">cdn.jsdelivr.net</span>، ويدعم <span dir="ltr" className="font-mono">raw.githubusercontent.com</span>). تُرفض صفحات <span dir="ltr" className="font-mono">text/html</span> والمفاتيح السرية تلقائياً.
                </span>
                {remoteBackupInfo && (
                  <button
                    type="button"
                    disabled={isTestingRemote}
                    onClick={handleRestorePreviousBackup}
                    className="inline-flex items-center gap-1 font-bold text-[#1B7F3A] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>
                      استعادة آخر نسخة احتياطية ({remoteBackupInfo.itemCount} عنصر · {formatBackupTime(remoteBackupInfo.savedAt)})
                    </span>
                  </button>
                )}
              </div>

              {pendingPreview && (
                <div className="rounded-xl border border-[#CBE6D2] bg-white p-3 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF2EF] pb-2">
                    <div className="font-extrabold text-[#1E2421]">
                      معاينة الحزمة قبل التطبيق: {pendingPreview.pack.brand || 'حزمة الزيلعي'} (v{pendingPreview.pack.version})
                    </div>
                    <span className="text-[10px] font-mono text-[#5F6D64]" dir="ltr">
                      {pendingPreview.pack.schema}
                      {pendingPreview.pack.updatedAt ? ` · ${pendingPreview.pack.updatedAt}` : ''}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    <div className="rounded-lg bg-[#F2FAF4] p-2">
                      <div className="text-sm font-black text-[#1B7F3A] tabular-nums">
                        +{pendingPreview.preview.addedCount}
                      </div>
                      <div className="text-[10px] text-[#4B5850]">جديد</div>
                    </div>
                    <div className="rounded-lg bg-[#EFF6FF] p-2">
                      <div className="text-sm font-black text-[#1D4ED8] tabular-nums">
                        {pendingPreview.preview.updatedCount}
                      </div>
                      <div className="text-[10px] text-[#4B5850]">محدّث</div>
                    </div>
                    <div className="rounded-lg bg-[#F4F6F5] p-2">
                      <div className="text-sm font-black text-[#4B5850] tabular-nums">
                        {pendingPreview.preview.unchangedCount}
                      </div>
                      <div className="text-[10px] text-[#5F6D64]">مطابق</div>
                    </div>
                    <div className="rounded-lg bg-[#FFFBEB] p-2">
                      <div className="text-sm font-black text-[#B45309] tabular-nums">
                        {pendingPreview.preview.validImageCount}
                      </div>
                      <div className="text-[10px] text-[#4B5850]">صور HTTPS</div>
                    </div>
                  </div>

                  {pendingPreview.preview.warnings.length > 0 && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] text-amber-900 space-y-1">
                      {pendingPreview.preview.warnings.map((w, i) => (
                        <div key={i} className="flex items-start gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {remoteSyncMode === 'replace' && (
                    <label className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50/70 p-2 text-[11px] font-bold text-amber-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={replaceConfirmed}
                        onChange={(e) => setReplaceConfirmed(e.target.checked)}
                        className="mt-0.5 accent-[#B45309]"
                      />
                      <span>
                        أؤكد استبدال المكتبة الحالية بالكامل بهذه الحزمة (سيتم حفظ نسخة احتياطية للمكتبة والإعدادات تلقائياً قبل الاستبدال).
                      </span>
                    </label>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isTestingRemote}
                      onClick={() => {
                        setPendingPreview(null);
                        setReplaceConfirmed(false);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[#DCE3DE] text-[#4B5850] text-[11px] font-bold hover:bg-[#F5F7F5] cursor-pointer"
                    >
                      إلغاء المعاينة
                    </button>
                    <button
                      type="button"
                      disabled={isTestingRemote || (remoteSyncMode === 'replace' && !replaceConfirmed)}
                      onClick={handleConfirmApplyRemote}
                      className="px-3.5 py-1.5 rounded-lg bg-[#1B7F3A] text-white text-[11px] font-bold hover:bg-[#15642D] disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>
                        {remoteSyncMode === 'replace'
                          ? 'تأكيد الاستبدال وتطبيق التحديث'
                          : 'تطبيق التحديث الآن (دمج آمن)'}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {remoteFeedback && (
                <div
                  className={`flex flex-wrap items-start justify-between gap-2 rounded-lg border px-3 py-2 text-[11px] font-semibold ${
                    remoteFeedback.kind === 'success'
                      ? 'bg-[#ECFDF3] border-[#A7E3BE] text-[#14532D]'
                      : remoteFeedback.kind === 'info'
                        ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]'
                        : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  }`}
                >
                  <div className="flex items-start gap-1.5 min-w-0 flex-1">
                    {remoteFeedback.kind === 'success' ? (
                      <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    )}
                    <span className="leading-relaxed">{remoteFeedback.text}</span>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-[#D4E6D9] bg-white p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-[#1E2421] flex items-center gap-1.5">
                    <Download className="w-3.5 h-3.5 text-[#1B7F3A]" />
                    <span>مولّد حزمة المكتبة (Export JSON Pack)</span>
                  </div>
                  <span className="text-[10px] font-bold text-[#1B7F3A] bg-[#E9F6EE] px-2 py-0.5 rounded-full">
                    خالٍ من المفاتيح والأسرار
                  </span>
                </div>

                <p className="text-[11px] text-[#5F6D64] leading-relaxed">
                  يصدّر المكتبة الحالية (منتجات الدواجن وقوالب المناسبات والتهاني) إلى ملف{' '}
                  <span dir="ltr" className="font-mono font-bold text-[#1E2421]">zailco-library.json</span>{' '}
                  جاهز للرفع على GitHub، ويولّد رابط{' '}
                  <span dir="ltr" className="font-mono font-bold text-[#1B7F3A]">cdn.jsdelivr.net</span>{' '}
                  المباشر تلقائياً.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-[#4B5850] mb-1">
                      اسم مستخدم GitHub
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="USER"
                      value={ghUser}
                      onChange={(e) => {
                        setGhUser(e.target.value);
                        setCopiedCdnUrl(false);
                      }}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#F8FAF8] border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#4B5850] mb-1">
                      اسم المستودع (Repo)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="REPO"
                      value={ghRepo}
                      onChange={(e) => {
                        setGhRepo(e.target.value);
                        setCopiedCdnUrl(false);
                      }}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#F8FAF8] border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#4B5850] mb-1">
                      رقم الإصدار (Version)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="2.1.0"
                      value={exportPackVersion}
                      onChange={(e) => setExportPackVersion(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#F8FAF8] border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A] font-mono tabular-nums"
                    />
                  </div>
                </div>

                <div className="rounded-lg bg-[#F5F8F6] border border-[#E2EAE4] px-2.5 py-2">
                  <div className="text-[10px] font-bold text-[#5F6D64] mb-1">
                    الرابط المباشر المولّد (متوافق مع فحص التطبيق):
                  </div>
                  <div
                    dir="ltr"
                    className={`text-[11px] font-mono break-all select-all ${
                      generatedCdnUrl ? 'text-[#14532D] font-semibold' : 'text-[#7A877F]'
                    }`}
                  >
                    {generatedCdnUrl ||
                      'https://cdn.jsdelivr.net/gh/<USER>/<REPO>@main/zailco-library.json'}
                  </div>
                  {hasInvalidGhInput && (
                    <div className="mt-1 text-[10px] font-semibold text-[#991B1B]">
                      استخدم أحرفاً إنجليزية وأرقاماً وشرطات أو نقاطاً فقط لاسم المستخدم والمستودع.
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!generatedCdnUrl}
                    onClick={handleCopyCdnUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold border border-[#DCE3DE] bg-white text-[#1E2421] rounded-lg hover:bg-[#F5F7F5] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {copiedCdnUrl ? (
                      <Check className="w-3.5 h-3.5 text-[#1B7F3A]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedCdnUrl ? 'تم النسخ' : 'نسخ الرابط'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={!generatedCdnUrl}
                    onClick={handleUseCdnUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold border border-[#B8DEC3] bg-[#E9F6EE] text-[#14532D] rounded-lg hover:bg-[#DCF1E3] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>اعتماد الرابط في الحقل</span>
                  </button>

                  <button
                    type="button"
                    disabled={isExportingPack}
                    onClick={handleDownloadLibraryPack}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] disabled:opacity-50 cursor-pointer sm:ms-auto"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isExportingPack ? 'جاري التصدير...' : 'تحميل zailco-library.json'}</span>
                  </button>
                </div>

                {exportFeedback && (
                  <div
                    className={`flex items-start gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                      exportFeedback.kind === 'success'
                        ? 'bg-[#ECFDF3] border-[#A7E3BE] text-[#14532D]'
                        : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    }`}
                  >
                    {exportFeedback.kind === 'success' ? (
                      <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    )}
                    <span className="leading-relaxed">{exportFeedback.text}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-end gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1E2421] mb-1">اللون الأساسي</label>
                <input
                  type="color"
                  value={draft.primaryColor}
                  onChange={(e) => setDraft({ ...draft, primaryColor: e.target.value })}
                  className="w-12 h-9 rounded border border-[#DCE3DE] cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1E2421] mb-1">اللون الذهبي</label>
                <input
                  type="color"
                  value={draft.secondaryColor}
                  onChange={(e) => setDraft({ ...draft, secondaryColor: e.target.value })}
                  className="w-12 h-9 rounded border border-[#DCE3DE] cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Target Numbers & Optional External Webhook */}
          <div className="pt-4 border-t border-[#EEF2EF]">
            <TargetNumbersManager brand={draft} onChange={setDraft} />
          </div>

          {/* Blocked & Replacement Words Filter Manager (Text Sanitizer & Template Guard) */}
          <div className="pt-4 border-t border-[#EEF2EF] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E2421]">
                <Filter className="w-4 h-4 text-[#1B7F3A]" />
                <span>العبارات الممنوعة وحوكمة النصوص</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDraftRules((prev) => {
                      const existingMap = new Set(
                        prev.map((r) => r.blocked.trim().toLowerCase())
                      );
                      const merged = [...prev];
                      for (const def of DEFAULT_WORD_FILTER_RULES) {
                        if (!existingMap.has(def.blocked.trim().toLowerCase())) {
                          merged.push({ ...def });
                        }
                      }
                      return merged;
                    });
                  }}
                  className="text-[11px] font-bold text-[#1B7F3A] hover:underline cursor-pointer"
                >
                  استعادة قواعد الحظر الافتراضية
                </button>
                <span className="text-[11px] font-semibold text-[#5F6D64] tabular-nums">
                  {draftRules.filter((r) => r.enabled).length} نشطة
                </span>
              </div>
            </div>
            <p className="text-[11px] text-[#5F6D64] leading-relaxed">
              تُحذف وسوم التصنيف وحالة النظام بين الأقواس مثل [إعلانات المنتجات] و[تحديث المكتبة] و[دعاء يوم الجمعة] و[مسودة] و[تجريبي] تلقائياً، إضافةً إلى استبعاد العبارات المحددة أدناه من العناوين والفقرات والبطاقات والهدايا التلقائية والتصدير (اترك البديل فارغاً للحذف التلقائي).
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2">
              <input
                type="text"
                placeholder="كلمة أو عبارة مستبعدة (مثال: بدون أحشاء)"
                value={newBlocked}
                onChange={(e) => setNewBlocked(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddWordRule();
                  }
                }}
                className="px-3 py-1.5 text-xs border border-[#DCE3DE] rounded-lg bg-white"
              />
              <input
                type="text"
                placeholder="النص البديل (اختياري — اتركه فارغاً للحذف)"
                value={newReplacement}
                onChange={(e) => setNewReplacement(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddWordRule();
                  }
                }}
                className="px-3 py-1.5 text-xs border border-[#DCE3DE] rounded-lg bg-white"
              />
              <button
                type="button"
                onClick={handleAddWordRule}
                className="px-3 py-1.5 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة</span>
              </button>
            </div>

            {draftRules.length > 0 && (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {draftRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2 rounded-lg border border-[#E2E8E4] bg-[#FAFBF9]"
                  >
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={(e) =>
                        setDraftRules((prev) =>
                          prev.map((r) =>
                            r.id === rule.id ? { ...r, enabled: e.target.checked } : r
                          )
                        )
                      }
                      className="accent-[#1B7F3A] cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      value={rule.blocked}
                      onChange={(e) =>
                        setDraftRules((prev) =>
                          prev.map((r) =>
                            r.id === rule.id ? { ...r, blocked: e.target.value } : r
                          )
                        )
                      }
                      className="flex-1 min-w-[110px] px-2 py-1 text-xs font-bold border border-[#DCE3DE] rounded bg-white"
                    />
                    <span className="text-[11px] text-[#5F6D64] shrink-0">←</span>
                    <input
                      type="text"
                      placeholder="حذف تلقائي"
                      value={rule.replacement || ''}
                      onChange={(e) =>
                        setDraftRules((prev) =>
                          prev.map((r) =>
                            r.id === rule.id ? { ...r, replacement: e.target.value } : r
                          )
                        )
                      }
                      className="flex-1 min-w-[110px] px-2 py-1 text-xs border border-[#DCE3DE] rounded bg-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraftRules((prev) => prev.filter((r) => r.id !== rule.id))
                      }
                      title="حذف القاعدة"
                      className="p-1 text-[#C62828] hover:bg-red-50 rounded cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Multi-Product & Multi-Weight Catalog Manager */}
          <div className="pt-4 border-t border-[#EEF2EF] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E2421]">
                <Package className="w-4 h-4 text-[#1B7F3A]" />
                <span>تصنيف المنتجات والعبوات والأوزان ({draftCatalog.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setDraftCatalog(DEFAULT_PRODUCT_CATALOG)}
                className="text-[11px] font-bold text-[#1B7F3A] hover:underline cursor-pointer"
              >
                استعادة القائمة الافتراضية
              </button>
            </div>

            <div className="p-2.5 rounded-xl bg-[#F4F8F5] border border-[#DCE6DF] space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="اسم المنتج الجديد (مثال: برجر دجاج)"
                  value={newProdName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewProdName(val);
                    const inferred = inferPresetAndGroupFromName(val);
                    setNewProdGroup(inferred.productGroup);
                    setNewProdPreset(inferred.presetId);
                  }}
                  className="px-2.5 py-1.5 text-xs border border-[#DCE3DE] rounded-lg bg-white"
                />
                <select
                  value={newProdGroup}
                  onChange={(e) => {
                    const grp = e.target.value as ProductCategoryGroup;
                    setNewProdGroup(grp);
                    const firstPreset = PRODUCT_PRESET_OPTIONS.find((o) => o.group === grp);
                    if (firstPreset) setNewProdPreset(firstPreset.id);
                  }}
                  className="px-2.5 py-1.5 text-xs font-bold border border-[#DCE3DE] rounded-lg bg-white"
                >
                  {PRODUCT_CATEGORY_GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.emoji} تصنيف: {g.label}
                    </option>
                  ))}
                </select>
                <select
                  value={newProdPreset}
                  onChange={(e) => setNewProdPreset(e.target.value as ProductPresetId)}
                  className="px-2.5 py-1.5 text-xs font-bold border border-[#DCE3DE] rounded-lg bg-white"
                >
                  {PRODUCT_PRESET_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      عبوة: {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2">
                <input
                  type="text"
                  placeholder="الأوزان مفصولة بفاصلة (500g, 1000g)"
                  value={newProdWeights}
                  onChange={(e) => setNewProdWeights(e.target.value)}
                  className="px-2.5 py-1.5 text-xs border border-[#DCE3DE] rounded-lg bg-white"
                />
                <input
                  type="text"
                  placeholder="الشعار التسويقي المختصر"
                  value={newProdTagline}
                  onChange={(e) => setNewProdTagline(e.target.value)}
                  className="px-2.5 py-1.5 text-xs border border-[#DCE3DE] rounded-lg bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddCatalogProduct}
                  className="px-3 py-1.5 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة للكتالوج</span>
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {draftCatalog.map((prod) => {
                const prodGroup = resolveProductGroup(prod);
                return (
                  <div
                    key={prod.id}
                    className="p-2.5 rounded-xl border border-[#E2E8E4] bg-[#FAFBF9] space-y-2"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <ProductPackagingThumbnail
                        presetId={prod.presetId}
                        customImageUrl={prod.customImageUrl}
                        productName={prod.name}
                        weightLabel={prod.weights[0]}
                        className="w-10 h-10"
                      />
                      <input
                        type="text"
                        value={prod.name}
                        onChange={(e) =>
                          setDraftCatalog((prev) =>
                            prev.map((p) => (p.id === prod.id ? { ...p, name: e.target.value } : p))
                          )
                        }
                        className="w-28 px-2 py-1 text-xs font-bold border border-[#DCE3DE] rounded bg-white"
                      />
                      <select
                        value={prodGroup}
                        onChange={(e) => {
                          const grp = e.target.value as ProductCategoryGroup;
                          setDraftCatalog((prev) =>
                            prev.map((p) =>
                              p.id === prod.id
                                ? {
                                    ...p,
                                    productGroup: grp,
                                    categoryType: grp === 'eggs' ? 'eggs' : 'chicken',
                                  }
                                : p
                            )
                          );
                        }}
                        className="px-2 py-1 text-[11px] font-bold border border-[#DCE3DE] rounded bg-white"
                      >
                        {PRODUCT_CATEGORY_GROUPS.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.emoji} {g.shortLabel}
                          </option>
                        ))}
                      </select>
                      <select
                        value={prod.presetId}
                        onChange={(e) => {
                          const nextPreset = e.target.value as ProductPresetId;
                          setDraftCatalog((prev) =>
                            prev.map((p) =>
                              p.id === prod.id ? { ...p, presetId: nextPreset } : p
                            )
                          );
                        }}
                        className="px-2 py-1 text-[11px] font-bold border border-[#DCE3DE] rounded bg-white"
                      >
                        {PRODUCT_PRESET_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <label className="px-2 py-1 text-[11px] font-bold border border-[#DCE3DE] rounded bg-white hover:bg-[#F3FBF5] cursor-pointer whitespace-nowrap">
                        {prod.customImageUrl ? 'تغيير الصورة' : 'صورة مخصصة'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleCatalogPhotoUpload(prod.id, file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {prod.customImageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraftCatalog((prev) =>
                              prev.map((p) =>
                                p.id === prod.id ? { ...p, customImageUrl: null } : p
                              )
                            )
                          }
                          title="إزالة الصورة المخصصة والعودة لعبوة النوع"
                          className="px-2 py-1 text-[10.5px] font-bold text-[#B91C1C] bg-red-50 border border-red-200 rounded hover:bg-red-100 cursor-pointer whitespace-nowrap"
                        >
                          مسح الصورة
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setDraftCatalog((prev) => prev.filter((p) => p.id !== prod.id))
                        }
                        title="حذف المنتج"
                        className="p-1 text-[#C62828] hover:bg-red-50 rounded cursor-pointer shrink-0 mr-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.4fr] gap-2">
                      <input
                        type="text"
                        value={prod.weights.join('، ')}
                        onChange={(e) => {
                          const nextWeights = e.target.value
                            .split(/[,،]/)
                            .map((w) => w.trim())
                            .filter(Boolean);
                          setDraftCatalog((prev) =>
                            prev.map((p) => (p.id === prod.id ? { ...p, weights: nextWeights } : p))
                          );
                        }}
                        placeholder="الأوزان مفصولة بفاصلة"
                        className="px-2 py-1 text-[11px] border border-[#DCE3DE] rounded bg-white"
                      />
                      <input
                        type="text"
                        value={prod.defaultTagline}
                        onChange={(e) =>
                          setDraftCatalog((prev) =>
                            prev.map((p) =>
                              p.id === prod.id ? { ...p, defaultTagline: e.target.value } : p
                            )
                          )
                        }
                        placeholder="الوصف التسويقي الافتراضي"
                        className="px-2 py-1 text-[11px] border border-[#DCE3DE] rounded bg-white"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Optional Settings PIN Lock */}
          <div className="pt-4 border-t border-[#EEF2EF] space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E2421]">
              <KeyRound className="w-4 h-4 text-[#1B7F3A]" />
              <span>قفل الإعدادات برمز PIN (اختياري)</span>
            </div>
            <p className="text-[11px] text-[#5F6D64]">
              يفتح التطبيق مباشرة للاستخدام الفوري، ويمكنك اختيارياً تعيين رمز PIN لحماية الإعدادات والشعار فقط (اتركه فارغاً لعدم القفل).
            </p>
            <div className="flex items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={12}
                placeholder="أدخل رمز PIN للإعدادات (أو اتركه فارغاً)"
                value={draftPin}
                onChange={(e) => setDraftPin(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs border border-[#DCE3DE] rounded-lg bg-white"
              />
              {draftPin && (
                <button
                  type="button"
                  onClick={() => setDraftPin('')}
                  className="px-3 py-1.5 text-xs font-bold border border-[#DCE3DE] text-[#C62828] rounded-lg hover:bg-red-50 cursor-pointer"
                >
                  إزالة القفل
                </button>
              )}
            </div>
          </div>

          {/* Developer Attribution & Info */}
          <div className="pt-4 border-t border-[#EEF2EF]">
            <DeveloperCard />
          </div>

          {/* Offline Backup & Restore */}
          <div className="p-4 rounded-xl bg-[#F6F8F6] border border-[#E2E8E4] space-y-2.5">
            <div className="text-xs font-bold text-[#1E2421]">
              النسخ الاحتياطي المحلي (JSON)
            </div>
            <p className="text-xs text-[#5F6D64]">
              احفظ نسخة كاملة من إعدادات الهوية والمكتبة والأصول والتصاميم المحفوظة على جهازك أو استعدها في أي وقت.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="px-3 py-1.5 text-xs font-bold bg-white border border-[#DCE3DE] text-[#1E2421] rounded-lg hover:bg-[#EFF3F0] cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-[#1B7F3A]" />
                <span>تصدير نسخة احتياطية</span>
              </button>
              <button
                type="button"
                onClick={() => backupInputRef.current?.click()}
                className="px-3 py-1.5 text-xs font-bold bg-white border border-[#DCE3DE] text-[#1E2421] rounded-lg hover:bg-[#EFF3F0] cursor-pointer flex items-center gap-1.5"
              >
                <FolderOpen className="w-3.5 h-3.5 text-[#1B7F3A]" />
                <span>استيراد نسخة</span>
              </button>
              <input
                ref={backupInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportBackup(file);
                  e.target.value = '';
                }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-[#E2E8E4] bg-[#FAFBF9]">
          <button
            type="button"
            onClick={() => {
              setDraft(DEFAULT_BRAND_KIT);
              clearRemoteLibraryMeta();
              setRemoteMeta(null);
              setPendingPreview(null);
              setReplaceConfirmed(false);
              setRemoteFeedback({
                kind: 'info',
                text: 'تمت استعادة الإعدادات والهوية الأصلية للزيلعي (zailco00 / alzailaizailco / 780555905). اضغط «حفظ الإعدادات» للتثبيت.',
              });
            }}
            className="px-3 py-2 text-xs font-bold text-[#5F6D64] hover:text-[#1E2421] cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة افتراضي الزيلعي</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold border border-[#DCE3DE] text-[#1E2421] rounded-lg hover:bg-[#F5F7F5] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() => {
                const cleanBrand = sanitizeBrandKit(draft, draftRules).brand;
                const cleanCatalog = draftCatalog.map(
                  (p) => sanitizeCatalogProduct(p, draftRules).product
                );
                onSaveBrand(cleanBrand);
                onSaveWordRules(draftRules);
                onSaveProductCatalog?.(cleanCatalog);
                onSaveSettingsPin?.(draftPin);
                onClose();
              }}
              className="px-5 py-2 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer"
            >
              حفظ الإعدادات
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 2. Social Media & WhatsApp Caption Modal */
export const CaptionCompanionModal: React.FC<{
  open: boolean;
  design: PosterDesign;
  brand: BrandKit;
  wordRules: WordFilterRule[];
  aiAvailable: boolean;
  onClose: () => void;
  onPrepareWhatsAppStatus?: (captionText: string) => Promise<void>;
}> = ({ open, design, brand, wordRules, aiAvailable, onClose, onPrepareWhatsAppStatus }) => {
  const [caption, setCaption] = useState(() =>
    buildSocialCaption({
      mode: design.mode,
      headline: design.headline.text,
      subheadline: design.subheadline.visible ? design.subheadline.text : '',
      body: design.body.text,
      featureStrip: design.featureStrip.visible ? design.featureStrip.text : undefined,
      weightLabel:
        design.mode === 'products' && design.weightBadge.visible
          ? design.weightBadge.text
          : undefined,
      brand,
      includeBrandBlock: design.brand.logoVisible || design.brand.socialVisible,
      wordRules,
    })
  );
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [preparingStatus, setPreparingStatus] = useState(false);
  const [targetPhone, setTargetPhone] = useState(() => {
    const primary = brand.targetNumbers.find((n) => n.isPrimary) || brand.targetNumbers[0];
    return primary?.phone || '';
  });
  const [activeTab, setActiveTab] = useState<'daily' | 'companion'>('daily');

  if (!open) return null;

  const filteredCaption = applyWordRules(caption, wordRules);

  const regenerateLocal = () => {
    setCaption(
      buildSocialCaption({
        mode: design.mode,
        headline: design.headline.text,
        subheadline: design.subheadline.visible ? design.subheadline.text : '',
        body: design.body.text,
        featureStrip: design.featureStrip.visible ? design.featureStrip.text : undefined,
        weightLabel:
          design.mode === 'products' && design.weightBadge.visible
            ? design.weightBadge.text
            : undefined,
        brand,
        includeBrandBlock: design.brand.logoVisible || design.brand.socialVisible,
        wordRules,
      })
    );
  };

  const regenerateWithAi = async () => {
    if (!aiAvailable) {
      regenerateLocal();
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: design.mode,
          topic: `${design.headline.text} - ${design.body.text}`,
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
      if (res.ok && json.data?.socialCaption) {
        setCaption(applyWordRules(json.data.socialCaption, wordRules));
      } else {
        regenerateLocal();
      }
    } catch {
      regenerateLocal();
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    try {
      const clean = applyWordRules(caption, wordRules);
      setCaption(clean);
      await navigator.clipboard.writeText(clean);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-2xl border border-[#E2E8E4] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-[#E2E8E4]">
          <h2 className="text-base font-extrabold text-[#1E2421]">
            المحتوى التسويقي اليومي ومرافق واتساب
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5F6D64] hover:bg-[#F5F7F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="shrink-0 px-6 pt-3 pb-2 border-b border-[#EEF2EF] bg-[#FAFBF9] flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('daily')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              activeTab === 'daily'
                ? 'bg-[#1B7F3A] text-white'
                : 'bg-white border border-[#DCE3DE] text-[#4B5850] hover:text-[#1E2421]'
            }`}
          >
            الحزمة اليومية (منشور + إعلان + حالة)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('companion')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              activeTab === 'companion'
                ? 'bg-[#1B7F3A] text-white'
                : 'bg-white border border-[#DCE3DE] text-[#4B5850] hover:text-[#1E2421]'
            }`}
          >
            نص مرافق للتصميم الحالي
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          {activeTab === 'daily' ? (
            <DailyMarketingPanel brand={brand} wordRules={wordRules} />
          ) : (
            <>
              <textarea
                rows={11}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full p-4 text-sm border border-[#DCE3DE] rounded-xl focus:outline-none focus:border-[#1B7F3A] leading-relaxed bg-[#FAFBF9]"
              />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={regenerateLocal}
                className="px-3 py-2 text-xs font-bold border border-[#DCE3DE] text-[#1E2421] rounded-lg hover:bg-[#F5F7F5] cursor-pointer"
              >
                تحديث من التصميم
              </button>
              {aiAvailable && (
                <button
                  type="button"
                  disabled={generating}
                  onClick={regenerateWithAi}
                  className="px-3 py-2 text-xs font-bold bg-[#1E2421] text-white rounded-lg hover:bg-[#313B35] cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F5B800]" />
                  <span>{generating ? 'جاري الصياغة...' : 'صياغة بالذكاء الاصطناعي'}</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="px-5 py-2 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer flex items-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'تم النسخ!' : 'نسخ النص'}</span>
            </button>
          </div>

          {/* Direct WhatsApp Dispatch Bar */}
          <div className="pt-3 border-t border-[#EEF2EF] flex flex-wrap items-center gap-2">
            {brand.targetNumbers.length > 0 ? (
              <div className="flex items-center gap-2 flex-1 min-w-[260px]">
                <select
                  value={
                    brand.targetNumbers.some((n) => n.phone === targetPhone)
                      ? targetPhone
                      : '__custom__'
                  }
                  onChange={(e) => {
                    if (e.target.value !== '__custom__') {
                      setTargetPhone(e.target.value);
                    }
                  }}
                  className="px-2.5 py-2 text-xs font-bold border border-[#DCE3DE] rounded-lg bg-white tabular-nums max-w-[170px]"
                >
                  {brand.targetNumbers.map((n) => (
                    <option key={n.id} value={n.phone}>
                      {n.label} ({normalizeWhatsAppPhone(n.phone)})
                    </option>
                  ))}
                  <option value="__custom__">رقم يدوي مخصص...</option>
                </select>
                <input
                  type="tel"
                  dir="ltr"
                  placeholder="رقم الواتساب المستهدف..."
                  value={targetPhone}
                  onChange={(e) => setTargetPhone(e.target.value)}
                  className="px-3 py-2 text-xs font-bold border border-[#DCE3DE] rounded-lg bg-white tabular-nums flex-1 focus:outline-none focus:border-[#1B7F3A]"
                />
              </div>
            ) : (
              <div className="flex-1 min-w-[240px]">
                <input
                  type="tel"
                  dir="ltr"
                  placeholder="أدخل رقم الواتساب المستهدف للإرسال (مثال: 780555905 أو 967xxxxxxxxx)"
                  value={targetPhone}
                  onChange={(e) => setTargetPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold border border-[#DCE3DE] rounded-lg bg-white tabular-nums focus:outline-none focus:border-[#1B7F3A]"
                />
              </div>
            )}

            <a
              href={targetPhone.trim() ? buildWhatsAppUrl(targetPhone, filteredCaption) : undefined}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!targetPhone.trim()) {
                  e.preventDefault();
                }
              }}
              className={`px-3.5 py-2 text-xs font-bold text-white rounded-lg flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                targetPhone.trim()
                  ? 'bg-[#1B7F3A] hover:bg-[#15642D] cursor-pointer'
                  : 'bg-gray-400 cursor-not-allowed opacity-75'
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>فتح واتساب للرقم المحدد</span>
            </a>

            {onPrepareWhatsAppStatus && (
              <button
                type="button"
                disabled={preparingStatus}
                onClick={async () => {
                  setPreparingStatus(true);
                  try {
                    await onPrepareWhatsAppStatus(filteredCaption);
                  } finally {
                    setPreparingStatus(false);
                  }
                }}
                className="px-3.5 py-2 text-xs font-bold bg-[#1E2421] text-white rounded-lg hover:bg-[#313B35] cursor-pointer flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#F5B800]" />
                <span>
                  {preparingStatus ? 'جاري التجهيز...' : 'تجهيز لحالة واتساب (1080x1920)'}
                </span>
              </button>
            )}
          </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* 3. Saved Designs Modal */
export const SavedDesignsModal: React.FC<{
  open: boolean;
  items: SavedDesignItem[];
  onClose: () => void;
  onLoadItem: (item: SavedDesignItem) => void;
  onDeleteItem: (id: string) => void;
}> = ({ open, items, onClose, onLoadItem, onDeleteItem }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white rounded-2xl border border-[#E2E8E4] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8E4]">
          <h2 className="text-base font-extrabold text-[#1E2421]">
            التصاميم المحفوظة ({items.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5F6D64] hover:bg-[#F5F7F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {items.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <p className="text-sm font-bold text-[#1E2421]">لا توجد تصاميم محفوظة بعد</p>
              <p className="text-xs text-[#5F6D64]">
                اضغط على &quot;حفظ التصميم&quot; من اللوحة الجانبية لحفظ أي بوستر والرجوع إليه لاحقاً دون إنترنت.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="border border-[#E2E8E4] rounded-xl overflow-hidden bg-white flex flex-col"
                >
                  <div className="aspect-square bg-[#F2F5F3] overflow-hidden flex items-center justify-center">
                    {item.thumbnailDataUrl ? (
                      <img
                        src={item.thumbnailDataUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-[#64736A]">معاينة غير متوفرة</span>
                    )}
                  </div>
                  <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-bold text-[#1E2421] truncate">{item.title}</div>
                      <div className="text-[11px] text-[#64736A] tabular-nums">
                        {ASPECT_RATIOS[item.aspectRatio].subtitle} ·{' '}
                        {new Date(item.savedAt).toLocaleDateString('ar-EG')}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadItem(item);
                          onClose();
                        }}
                        className="flex-1 py-1.5 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer"
                      >
                        فتح
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        title="حذف"
                        className="p-1.5 border border-[#DCE3DE] text-[#C62828] rounded-lg hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* 4. Optional Settings PIN Verification Modal */
export const SettingsPinModal: React.FC<{
  open: boolean;
  expectedPin: string;
  onClose: () => void;
  onUnlock: () => void;
}> = ({ open, expectedPin, onClose, onUnlock }) => {
  const [entered, setEntered] = useState('');
  const [error, setError] = useState(false);

  if (!open) return null;

  const submitPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (entered.trim() === expectedPin.trim()) {
      setEntered('');
      setError(false);
      onUnlock();
    } else {
      setError(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={submitPin}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-white rounded-2xl border border-[#E2E8E4] shadow-2xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#1E2421]">
            <KeyRound className="w-4 h-4 text-[#1B7F3A]" />
            <span>إدخال رمز حماية الإعدادات</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[#5F6D64] hover:bg-[#F5F7F5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-[#5F6D64]">
          أدخل رمز PIN لفتح إعدادات الهوية والكتالوج والنسخ الاحتياطي.
        </p>
        <input
          type="password"
          inputMode="numeric"
          autoFocus
          value={entered}
          onChange={(e) => {
            setEntered(e.target.value);
            setError(false);
          }}
          placeholder="رمز PIN"
          className="w-full px-3 py-2 text-sm border border-[#DCE3DE] rounded-xl focus:outline-none focus:border-[#1B7F3A]"
        />
        {error && <p className="text-xs font-bold text-[#C62828]">الرمز غير صحيح، حاول مرة أخرى.</p>}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold border border-[#DCE3DE] rounded-lg cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer"
          >
            فتح الإعدادات
          </button>
        </div>
      </form>
    </div>
  );
};

