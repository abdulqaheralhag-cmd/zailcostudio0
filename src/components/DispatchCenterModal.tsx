import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  Check,
  Copy,
  ExternalLink,
  PenLine,
  Plus,
  Send,
  Share2,
  Smartphone,
  Trash2,
  Webhook,
  X,
} from 'lucide-react';
import {
  ASPECT_RATIOS,
  AspectRatioId,
  BrandKit,
  CATEGORY_META,
  PreparationRule,
  ReadyDraftItem,
  StudioMode,
} from '../types/studio';
import { POSTER_TEMPLATES } from '../data/templates';
import {
  buildWhatsAppUrl,
  computeNextOccurrence,
  DeviceNotificationState,
  formatLeadTimeLabel,
  getDeviceNotificationPermission,
  normalizeWhatsAppPhone,
  requestDeviceNotificationPermission,
  sendDraftViaWebhook,
  triggerDeviceNotification,
} from '../utils/dispatchEngine';
import { TargetNumbersManager } from './TargetNumbersManager';

type DispatchTab = 'queue' | 'rules' | 'targets';

interface DispatchCenterModalProps {
  open: boolean;
  initialTab?: DispatchTab;
  brand: BrandKit;
  rules: PreparationRule[];
  drafts: ReadyDraftItem[];
  onClose: () => void;
  onUpdateBrand: (nextBrand: BrandKit) => void;
  onSaveRule: (rule: PreparationRule) => void;
  onDeleteRule: (id: string) => void;
  onPrepareDraftNow: (rule: PreparationRule) => void;
  onUpdateDraft: (draft: ReadyDraftItem) => void;
  onDeleteDraft: (id: string) => void;
  onOpenDraftInEditor: (draft: ReadyDraftItem) => void;
  onPrepareWhatsAppStatus: (draft: ReadyDraftItem) => Promise<{
    dataUrl: string;
    copied: boolean;
    canNativeShare: boolean;
    file?: File;
  }>;
  onNotifyToast: (msg: string) => void;
}

export const DispatchCenterModal: React.FC<DispatchCenterModalProps> = ({
  open,
  initialTab = 'queue',
  brand,
  rules,
  drafts,
  onClose,
  onUpdateBrand,
  onSaveRule,
  onDeleteRule,
  onPrepareDraftNow,
  onUpdateDraft,
  onDeleteDraft,
  onOpenDraftInEditor,
  onPrepareWhatsAppStatus,
  onNotifyToast,
}) => {
  const [activeTab, setActiveTab] = useState<DispatchTab>(initialTab);
  const [queueFilter, setQueueFilter] = useState<'ready' | 'sent'>('ready');
  const [selectedPhones, setSelectedPhones] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusGuideDraftId, setStatusGuideDraftId] = useState<string | null>(null);
  const [preparedStatusFiles, setPreparedStatusFiles] = useState<
    Record<string, { dataUrl: string; canNativeShare: boolean; file?: File }>
  >({});
  const [busyDraftId, setBusyDraftId] = useState<string | null>(null);
  const [webhookResult, setWebhookResult] = useState<
    Record<string, { ok: boolean; message: string }>
  >({});
  const [notifPermission, setNotifPermission] = useState<DeviceNotificationState>(() =>
    getDeviceNotificationPermission()
  );

  // Add new custom rule form state
  const [showAddRule, setShowAddRule] = useState(false);
  const [newRuleTitle, setNewRuleTitle] = useState('');
  const [newRuleCategory, setNewRuleCategory] = useState<StudioMode>('eids');
  const [newRuleDate, setNewRuleDate] = useState(() => {
    const d = new Date(Date.now() + 2 * 24 * 3600_000);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}T08:00`;
  });
  const [newRuleLeadHours, setNewRuleLeadHours] = useState<number>(24);
  const [newRuleRatio, setNewRuleRatio] = useState<AspectRatioId>('story');

  const readyDrafts = useMemo(() => drafts.filter((d) => d.status === 'ready'), [drafts]);
  const sentDrafts = useMemo(() => drafts.filter((d) => d.status === 'sent'), [drafts]);
  const displayedDrafts = queueFilter === 'ready' ? readyDrafts : sentDrafts;

  const primaryPhone = useMemo(() => {
    const primary = brand.targetNumbers.find((n) => n.isPrimary) || brand.targetNumbers[0];
    return primary?.phone || '';
  }, [brand.targetNumbers]);

  if (!open) return null;

  const getPhoneForDraft = (draft: ReadyDraftItem) =>
    selectedPhones[draft.id] !== undefined
      ? selectedPhones[draft.id]
      : draft.preferredRecipientPhone || primaryPhone || '';

  const handleCopyCaption = async (draft: ReadyDraftItem) => {
    try {
      await navigator.clipboard.writeText(draft.socialCaption);
      setCopiedId(draft.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onNotifyToast('تعذر النسخ التلقائي، يمكنك تحديد النص ونسخه يدوياً');
    }
  };

  const handlePrepareStatusClick = async (draft: ReadyDraftItem) => {
    setBusyDraftId(draft.id);
    try {
      const result = await onPrepareWhatsAppStatus(draft);
      setPreparedStatusFiles((prev) => ({
        ...prev,
        [draft.id]: {
          dataUrl: result.dataUrl,
          canNativeShare: result.canNativeShare,
          file: result.file,
        },
      }));
      setStatusGuideDraftId(draft.id);

      // Automatically trigger native share sheet on supported mobile/Capacitor devices
      if (result.canNativeShare && result.file && navigator.share) {
        try {
          await navigator.share({
            title: draft.eventTitle,
            text: draft.socialCaption,
            files: [result.file],
          });
        } catch {
          // User cancelled share sheet; downloaded file + guide remain visible
        }
      }
    } finally {
      setBusyDraftId(null);
    }
  };

  const handleNativeShareAgain = async (draft: ReadyDraftItem) => {
    const info = preparedStatusFiles[draft.id];
    if (!info?.file || !navigator.share) return;
    try {
      await navigator.share({
        title: draft.eventTitle,
        text: draft.socialCaption,
        files: [info.file],
      });
    } catch {
      // Ignore cancel
    }
  };

  const handleWebhookDispatch = async (draft: ReadyDraftItem) => {
    setBusyDraftId(draft.id);
    const targetPhone = getPhoneForDraft(draft);
    const res = await sendDraftViaWebhook(brand.webhookUrl, draft, targetPhone);
    setWebhookResult((prev) => ({ ...prev, [draft.id]: res }));
    if (res.ok) {
      onUpdateDraft({
        ...draft,
        status: 'sent',
        isNewUnread: false,
        sentTo: Array.from(
          new Set([...(draft.sentTo || []), normalizeWhatsAppPhone(targetPhone)])
        ),
      });
    }
    setBusyDraftId(null);
  };

  const handleRequestNotifications = async () => {
    const perm = await requestDeviceNotificationPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      await triggerDeviceNotification(
        'تم تفعيل تنبيهات استوديو الزيلعي',
        'سيتم إشعارك فور تجهيز مسودات المناسبات والجمعة تلقائياً.'
      );
      onNotifyToast('تم تفعيل إشعارات المتصفح / الجهاز بنجاح');
    } else if (perm === 'denied') {
      onNotifyToast('تم رفض الإشعارات من إعدادات المتصفح');
    } else {
      onNotifyToast('المتصفح الحالي لا يدعم إشعارات النظام');
    }
  };

  const handleAddCustomRule = () => {
    if (!newRuleTitle.trim()) return;
    const tpl =
      POSTER_TEMPLATES.find((t) => t.mode === newRuleCategory) || POSTER_TEMPLATES[0];
    const rule: PreparationRule = {
      id: `rule_custom_${Date.now()}`,
      title: newRuleTitle.trim(),
      category: newRuleCategory,
      eventType: 'custom_date',
      customDateIso: newRuleDate,
      leadHours: Math.max(1, Number(newRuleLeadHours) || 24),
      recommendedAspectRatio: newRuleRatio,
      templateId: tpl.id,
      enabled: true,
    };
    onSaveRule(rule);
    setNewRuleTitle('');
    setShowAddRule(false);
    onNotifyToast('تمت إضافة قاعدة التذكير والتجهيز المسبق');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white dark:bg-[#181C1A] rounded-2xl border border-[#E2E8E4] dark:border-[#2A312D] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col text-[#1E2421] dark:text-[#E8EFEA]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2E8E4] dark:border-[#2A312D] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-extrabold text-[#1E2421] dark:text-[#E8EFEA] truncate">
              مركز التنبيهات والتجهيز المسبق والإرسال (واتساب)
            </h2>
            <p className="text-xs text-[#5F6D64] dark:text-[#9BA8A0] tabular-nums mt-0.5">
              جاهز للنشر: {readyDrafts.length} · تم الإرسال: {sentDrafts.length} · القواعد النشطة:{' '}
              {rules.filter((r) => r.enabled).length}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-[#F5F7F5] dark:hover:bg-[#242B27] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tabs */}
        <div className="px-6 pt-3 pb-2 border-b border-[#EEF2EF] dark:border-[#242B27] bg-[#FAFBF9] dark:bg-[#141716] flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('queue')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'queue'
                ? 'bg-[#1B7F3A] text-white'
                : 'text-[#4B5850] dark:text-[#9BA8A0] hover:bg-[#EFF3F0] dark:hover:bg-[#222925]'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span className="tabular-nums">جاهز للنشر ({readyDrafts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rules')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'rules'
                ? 'bg-[#1B7F3A] text-white'
                : 'text-[#4B5850] hover:bg-[#EFF3F0]'
            }`}
          >
            <BellRing className="w-3.5 h-3.5" />
            <span className="tabular-nums">قواعد التجهيز المسبق ({rules.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('targets')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'targets'
                ? 'bg-[#1B7F3A] text-white'
                : 'text-[#4B5850] hover:bg-[#EFF3F0]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="tabular-nums">
              أرقام الإرسال والبوابة ({brand.targetNumbers.length})
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* TAB 1: READY TO PUBLISH QUEUE */}
          {activeTab === 'queue' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 bg-[#F2F5F3] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setQueueFilter('ready')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer tabular-nums ${
                      queueFilter === 'ready'
                        ? 'bg-white text-[#1B7F3A] shadow-xs'
                        : 'text-[#5F6D64]'
                    }`}
                  >
                    قيد الانتظار ({readyDrafts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setQueueFilter('sent')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer tabular-nums ${
                      queueFilter === 'sent'
                        ? 'bg-white text-[#1B7F3A] shadow-xs'
                        : 'text-[#5F6D64]'
                    }`}
                  >
                    تم الإرسال ({sentDrafts.length})
                  </button>
                </div>

                {rules.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const fridayRule =
                        rules.find((r) => r.eventType === 'weekly_friday') || rules[0];
                      onPrepareDraftNow(fridayRule);
                      setQueueFilter('ready');
                    }}
                    className="px-3 py-1.5 text-xs font-bold border border-[#1B7F3A] text-[#1B7F3A] rounded-lg hover:bg-[#F3FBF5] cursor-pointer whitespace-nowrap"
                  >
                    + تجهيز مسودة فورية للقادم
                  </button>
                )}
              </div>

              {displayedDrafts.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-[#DCE3DE] rounded-xl space-y-2.5">
                  <p className="text-sm font-bold text-[#1E2421]">
                    {queueFilter === 'ready'
                      ? 'لا توجد مسودات في قائمة الانتظار حالياً'
                      : 'لم يتم إرسال أي مسودة بعد'}
                  </p>
                  <p className="text-xs text-[#5F6D64] max-w-md mx-auto">
                    يتم تجهيز المسودات تلقائياً عند دخول موعد المناسبة ضمن نافذة التنبيه، أو يمكنك تجهيز مسودة فورية من تبويب قواعد التجهيز المسبق.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('rules')}
                    className="px-4 py-2 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer"
                  >
                    استعراض قواعد المناسبات
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedDrafts.map((draft) => {
                    const selectedPhone = getPhoneForDraft(draft);
                    const waUrl = buildWhatsAppUrl(selectedPhone, draft.socialCaption);
                    const eventDateFormatted = new Date(draft.eventDateIso).toLocaleDateString(
                      'ar-EG',
                      {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric',
                      }
                    );
                    const statusInfo = preparedStatusFiles[draft.id];
                    const whRes = webhookResult[draft.id];

                    return (
                      <div
                        key={draft.id}
                        className="p-4 rounded-xl border border-[#DCE3DE] dark:border-[#2E3631] bg-white dark:bg-[#1E2320] space-y-3"
                      >
                        {/* Unboxed Metadata Line */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="space-y-0.5 min-w-0">
                            <div className="text-[11px] font-semibold text-[#5F6D64] dark:text-[#9BA8A0] tabular-nums">
                              {CATEGORY_META[draft.category].shortLabel} · {eventDateFormatted} ·{' '}
                              {ASPECT_RATIOS[draft.aspectRatio].label} (
                              {ASPECT_RATIOS[draft.aspectRatio].subtitle})
                              {draft.status === 'sent' && ' · تم الإرسال'}
                            </div>
                            <h3 className="text-sm font-extrabold text-[#1E2421] dark:text-[#E8EFEA]">
                              {draft.eventTitle}
                            </h3>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onOpenDraftInEditor(draft)}
                              className="px-2.5 py-1.5 text-xs font-bold border border-[#DCE3DE] dark:border-[#343E38] text-[#1E2421] dark:text-[#E8EFEA] rounded-lg hover:bg-[#F5F7F5] dark:hover:bg-[#272F2A] cursor-pointer flex items-center gap-1 whitespace-nowrap"
                            >
                              <PenLine className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80]" />
                              <span>تعديل في اللوحة</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteDraft(draft.id)}
                              title="حذف المسودة"
                              className="p-1.5 rounded-lg text-[#C62828] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Poster Text Summary */}
                        <div className="p-3 rounded-lg bg-[#F7F9F7] dark:bg-[#141716] border border-[#EEF2EF] dark:border-[#2A312D] text-xs space-y-1">
                          <div className="font-extrabold text-[#1B7F3A] dark:text-[#4ADE80]">
                            نص البوستر: {draft.posterText.headline}
                            {draft.posterText.subheadline
                              ? ` — ${draft.posterText.subheadline}`
                              : ''}
                          </div>
                          <p className="text-[#2B332F] dark:text-[#C5D1CA] whitespace-pre-line leading-relaxed">
                            {draft.posterText.body}
                          </p>
                        </div>

                        {/* Editable Caption */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold text-[#4B5850] dark:text-[#9BA8A0]">
                              نص المنشور المرافق للواتساب (قابل للتعديل):
                            </label>
                            <button
                              type="button"
                              onClick={() => handleCopyCaption(draft)}
                              className="text-[11px] font-bold text-[#1B7F3A] dark:text-[#4ADE80] hover:underline cursor-pointer flex items-center gap-1"
                            >
                              {copiedId === draft.id ? (
                                <Check className="w-3 h-3" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              <span>{copiedId === draft.id ? 'تم النسخ' : 'نسخ النص'}</span>
                            </button>
                          </div>
                          <textarea
                            rows={4}
                            value={draft.socialCaption}
                            onChange={(e) =>
                              onUpdateDraft({
                                ...draft,
                                socialCaption: e.target.value,
                                isNewUnread: false,
                              })
                            }
                            className="w-full p-2.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg focus:outline-none focus:border-[#1B7F3A] bg-[#FAFBF9] dark:bg-[#141716] text-[#1E2421] dark:text-[#E8EFEA] leading-relaxed"
                          />
                        </div>

                        {/* Target Recipient + One-Click Dispatch Actions */}
                        <div className="pt-1 flex flex-wrap items-center gap-2">
                          {brand.targetNumbers.length > 0 ? (
                            <div className="flex items-center gap-1.5">
                              <select
                                value={
                                  brand.targetNumbers.some((num) => num.phone === selectedPhone)
                                    ? selectedPhone
                                    : '__custom__'
                                }
                                onChange={(e) => {
                                  if (e.target.value !== '__custom__') {
                                    setSelectedPhones((prev) => ({
                                      ...prev,
                                      [draft.id]: e.target.value,
                                    }));
                                  }
                                }}
                                className="px-2.5 py-2 text-xs font-bold border border-[#DCE3DE] rounded-lg bg-white text-[#1E2421] focus:outline-none focus:border-[#1B7F3A] tabular-nums max-w-[170px]"
                              >
                                {brand.targetNumbers.map((num) => (
                                  <option key={num.id} value={num.phone}>
                                    {num.label} ({normalizeWhatsAppPhone(num.phone)})
                                  </option>
                                ))}
                                <option value="__custom__">رقم يدوي...</option>
                              </select>
                              <input
                                type="tel"
                                dir="ltr"
                                placeholder="الرقم المستهدف..."
                                value={selectedPhone}
                                onChange={(e) =>
                                  setSelectedPhones((prev) => ({
                                    ...prev,
                                    [draft.id]: e.target.value,
                                  }))
                                }
                                className="w-36 px-2.5 py-2 text-xs font-bold border border-[#DCE3DE] rounded-lg bg-white text-[#1E2421] focus:outline-none focus:border-[#1B7F3A] tabular-nums"
                              />
                            </div>
                          ) : (
                            <input
                              type="tel"
                              dir="ltr"
                              placeholder="أدخل رقم الواتساب المستهدف (مثال: 967xxxxxxxxx)"
                              value={selectedPhone}
                              onChange={(e) =>
                                setSelectedPhones((prev) => ({
                                  ...prev,
                                  [draft.id]: e.target.value,
                                }))
                              }
                              className="w-64 px-3 py-2 text-xs font-bold border border-[#DCE3DE] rounded-lg bg-white text-[#1E2421] focus:outline-none focus:border-[#1B7F3A] tabular-nums"
                            />
                          )}

                          <a
                            href={selectedPhone.trim() ? waUrl : undefined}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => {
                              if (!selectedPhone.trim()) {
                                e.preventDefault();
                                onNotifyToast('يرجى إدخال رقم الواتساب المستهدف أولاً');
                                return;
                              }
                              onUpdateDraft({
                                ...draft,
                                status: 'sent',
                                isNewUnread: false,
                                sentTo: Array.from(
                                  new Set([
                                    ...(draft.sentTo || []),
                                    normalizeWhatsAppPhone(selectedPhone),
                                  ])
                                ),
                              });
                            }}
                            className={`px-3.5 py-2 text-xs font-bold text-white rounded-lg flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                              selectedPhone.trim()
                                ? 'bg-[#1B7F3A] hover:bg-[#15642D] cursor-pointer'
                                : 'bg-gray-400 cursor-not-allowed opacity-75'
                            }`}
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>فتح واتساب لرقم محدد</span>
                          </a>

                          <button
                            type="button"
                            disabled={busyDraftId === draft.id}
                            onClick={() => handlePrepareStatusClick(draft)}
                            className="px-3.5 py-2 text-xs font-bold bg-[#1E2421] text-white rounded-lg hover:bg-[#313B35] cursor-pointer flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                          >
                            <Smartphone className="w-3.5 h-3.5 text-[#F5B800]" />
                            <span>
                              {busyDraftId === draft.id
                                ? 'جاري التجهيز...'
                                : 'تجهيز لحالة واتساب (1080x1920)'}
                            </span>
                          </button>

                          {brand.webhookUrl.trim() && (
                            <button
                              type="button"
                              disabled={busyDraftId === draft.id}
                              onClick={() => handleWebhookDispatch(draft)}
                              className="px-3 py-2 text-xs font-bold border border-[#DCE3DE] text-[#1E2421] rounded-lg hover:bg-[#F5F7F5] cursor-pointer flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                            >
                              <Webhook className="w-3.5 h-3.5 text-[#1B7F3A]" />
                              <span>إرسال عبر البوابة (Webhook)</span>
                            </button>
                          )}
                        </div>

                        {/* WhatsApp Status 1080x1920 Guide & Native Share */}
                        {statusGuideDraftId === draft.id && statusInfo && (
                          <div className="p-3 rounded-lg bg-[#F3FBF5] border border-[#CBE6D2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={statusInfo.dataUrl}
                                alt="معاينة حالة واتساب 1080×1920"
                                className="w-10 h-16 object-cover rounded border border-[#CBE6D2] shrink-0"
                              />
                              <div className="text-xs text-[#1E2421] space-y-0.5">
                                <div className="font-extrabold text-[#1B7F3A]">
                                  تم تجهيز وتنزيل صورة الحالة (1080×1920) ونسخ النص المرافق
                                </div>
                                <div className="text-[11px] text-[#4B5850] leading-relaxed">
                                  افتح واتساب ← المستجدات (الحالة) ← اختر الصورة المنزّلة وألصق النص في التعليق.
                                </div>
                              </div>
                            </div>
                            {statusInfo.canNativeShare && (
                              <button
                                type="button"
                                onClick={() => handleNativeShareAgain(draft)}
                                className="px-3 py-1.5 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                                <span>مشاركة مباشرة (صورة + نص)</span>
                              </button>
                            )}
                          </div>
                        )}

                        {whRes && (
                          <p
                            className={`text-xs font-bold ${
                              whRes.ok ? 'text-[#1B7F3A]' : 'text-[#C62828]'
                            }`}
                          >
                            {whRes.message}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PRE-EVENT PREPARATION RULES */}
          {activeTab === 'rules' && (
            <div className="space-y-4">
              {/* Browser / Capacitor Notification Permission Box */}
              <div className="p-3.5 rounded-xl bg-[#F6F8F6] border border-[#E2E8E4] flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E2421]">
                    <Bell className="w-4 h-4 text-[#1B7F3A]" />
                    <span>إشعارات المتصفح والجهاز (Web / Capacitor)</span>
                  </div>
                  <p className="text-[11px] text-[#5F6D64]">
                    الحالة الحالية:{' '}
                    {notifPermission === 'granted'
                      ? 'مفعّلة — تصلك تنبيهات تلقائية عند تجهيز كل مسودة'
                      : notifPermission === 'denied'
                        ? 'محظورة من إعدادات المتصفح'
                        : notifPermission === 'default'
                          ? 'بانتظار السماح بالإشعارات'
                          : 'غير مدعومة في هذا المتصفح'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {notifPermission !== 'granted' ? (
                    <button
                      type="button"
                      onClick={handleRequestNotifications}
                      className="px-3.5 py-2 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer whitespace-nowrap"
                    >
                      تفعيل الإشعارات
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        triggerDeviceNotification(
                          'تجربة تنبيه الزيلعي',
                          'نظام التذكير المسبق يعمل بنجاح وجاهز لتجهيز مسودات المناسبات.'
                        )
                      }
                      className="px-3 py-1.5 text-xs font-bold border border-[#DCE3DE] bg-white text-[#1E2421] rounded-lg hover:bg-[#EFF3F0] cursor-pointer whitespace-nowrap"
                    >
                      إرسال إشعار تجريبي
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowAddRule((s) => !s)}
                    className="px-3 py-2 text-xs font-bold bg-[#1E2421] text-white rounded-lg hover:bg-[#313B35] cursor-pointer flex items-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة مناسبة مخصصة</span>
                  </button>
                </div>
              </div>

              {/* Add Custom Event Rule Form */}
              {showAddRule && (
                <div className="p-4 rounded-xl border border-[#CBE6D2] bg-[#F3FBF5] space-y-3">
                  <div className="text-xs font-extrabold text-[#1E2421]">
                    إضافة قاعدة تذكير وتجهيز مسبق لمناسبة جديدة
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <input
                      type="text"
                      placeholder="اسم المناسبة (مثال: إطلاق عرض رمضان)"
                      value={newRuleTitle}
                      onChange={(e) => setNewRuleTitle(e.target.value)}
                      className="px-3 py-2 text-xs border border-[#DCE3DE] rounded-lg bg-white"
                    />
                    <select
                      value={newRuleCategory}
                      onChange={(e) => setNewRuleCategory(e.target.value as StudioMode)}
                      className="px-3 py-2 text-xs border border-[#DCE3DE] rounded-lg bg-white"
                    >
                      {(Object.keys(CATEGORY_META) as StudioMode[]).map((m) => (
                        <option key={m} value={m}>
                          {CATEGORY_META[m].shortLabel}
                        </option>
                      ))}
                    </select>
                    <input
                      type="datetime-local"
                      dir="ltr"
                      value={newRuleDate}
                      onChange={(e) => setNewRuleDate(e.target.value)}
                      className="px-3 py-2 text-xs border border-[#DCE3DE] rounded-lg bg-white tabular-nums"
                    />
                    <div className="flex items-center gap-1.5">
                      <select
                        value={newRuleLeadHours}
                        onChange={(e) => setNewRuleLeadHours(Number(e.target.value))}
                        className="flex-1 px-2.5 py-2 text-xs border border-[#DCE3DE] rounded-lg bg-white tabular-nums"
                      >
                        <option value={12}>قبل 12 ساعة</option>
                        <option value={24}>قبل 24 ساعة</option>
                        <option value={48}>قبل يومين</option>
                        <option value={72}>قبل 3 أيام</option>
                        <option value={168}>قبل 7 أيام</option>
                      </select>
                      <select
                        value={newRuleRatio}
                        onChange={(e) => setNewRuleRatio(e.target.value as AspectRatioId)}
                        className="flex-1 px-2.5 py-2 text-xs border border-[#DCE3DE] rounded-lg bg-white"
                      >
                        <option value="story">حالة 1080×1920</option>
                        <option value="portrait">بوستر 1080×1350</option>
                        <option value="square">مربع 1080×1080</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddRule(false)}
                      className="px-3 py-1.5 text-xs font-bold text-[#5F6D64] cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="button"
                      onClick={handleAddCustomRule}
                      className="px-4 py-1.5 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer"
                    >
                      حفظ القاعدة
                    </button>
                  </div>
                </div>
              )}

              {/* Rules List */}
              <div className="space-y-2.5">
                {rules.map((rule) => {
                  const occ = computeNextOccurrence(rule);
                  const daysLeft = Math.max(0, Math.floor(occ.hoursRemaining / 24));
                  const hrsLeft = Math.max(0, Math.round(occ.hoursRemaining % 24));

                  return (
                    <div
                      key={rule.id}
                      className="p-3.5 rounded-xl border border-[#E2E8E4] bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={rule.enabled}
                            onChange={(e) =>
                              onSaveRule({ ...rule, enabled: e.target.checked })
                            }
                            className="w-4 h-4 accent-[#1B7F3A] cursor-pointer"
                          />
                          <span className="text-xs font-extrabold text-[#1E2421] truncate">
                            {rule.title}
                          </span>
                          <span className="text-[11px] font-semibold text-[#5F6D64] whitespace-nowrap">
                            · {CATEGORY_META[rule.category].shortLabel}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#5F6D64] tabular-nums pr-6">
                          الموعد القادم:{' '}
                          {occ.date.toLocaleDateString('ar-EG', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}{' '}
                          · المتبقي: {daysLeft} يوم و {hrsLeft} ساعة · التجهيز قبل{' '}
                          {formatLeadTimeLabel(rule.leadHours)}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 pr-6 lg:pr-0">
                        {rule.eventType === 'custom_date' && (
                          <input
                            type="datetime-local"
                            dir="ltr"
                            value={rule.customDateIso || ''}
                            onChange={(e) =>
                              onSaveRule({
                                ...rule,
                                customDateIso: e.target.value,
                                lastTriggeredForEventKey: undefined,
                              })
                            }
                            className="px-2 py-1.5 text-[11px] border border-[#DCE3DE] rounded-lg tabular-nums"
                          />
                        )}

                        <select
                          value={rule.leadHours}
                          onChange={(e) =>
                            onSaveRule({
                              ...rule,
                              leadHours: Number(e.target.value),
                            })
                          }
                          className="px-2 py-1.5 text-[11px] font-bold border border-[#DCE3DE] rounded-lg bg-[#FAFBF9] tabular-nums"
                        >
                          <option value={12}>قبل 12 ساعة</option>
                          <option value={18}>قبل 18 ساعة</option>
                          <option value={24}>قبل 24 ساعة</option>
                          <option value={36}>قبل 36 ساعة</option>
                          <option value={48}>قبل 48 ساعة (يومان)</option>
                          <option value={72}>قبل 3 أيام</option>
                          <option value={120}>قبل 5 أيام</option>
                          <option value={168}>قبل 7 أيام</option>
                        </select>

                        <select
                          value={rule.recommendedAspectRatio}
                          onChange={(e) =>
                            onSaveRule({
                              ...rule,
                              recommendedAspectRatio: e.target.value as AspectRatioId,
                            })
                          }
                          className="px-2 py-1.5 text-[11px] font-bold border border-[#DCE3DE] rounded-lg bg-[#FAFBF9]"
                        >
                          <option value="story">حالة 1080×1920</option>
                          <option value="portrait">منشور 1080×1350</option>
                          <option value="square">مربع 1080×1080</option>
                        </select>

                        {brand.targetNumbers.length > 0 && (
                          <select
                            value={rule.recipientId || ''}
                            onChange={(e) =>
                              onSaveRule({
                                ...rule,
                                recipientId: e.target.value || undefined,
                              })
                            }
                            className="px-2 py-1.5 text-[11px] font-bold border border-[#DCE3DE] rounded-lg bg-[#FAFBF9]"
                          >
                            <option value="">المستلم الافتراضي</option>
                            {brand.targetNumbers.map((num) => (
                              <option key={num.id} value={num.id}>
                                {num.label}
                              </option>
                            ))}
                          </select>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            onPrepareDraftNow(rule);
                            setActiveTab('queue');
                            setQueueFilter('ready');
                          }}
                          className="px-2.5 py-1.5 text-[11px] font-bold bg-[#F3FBF5] border border-[#CBE6D2] text-[#1B7F3A] rounded-lg hover:bg-[#E4F6E9] cursor-pointer whitespace-nowrap"
                        >
                          تجهيز مسودة الآن
                        </button>

                        {rule.id.startsWith('rule_custom_') && (
                          <button
                            type="button"
                            onClick={() => onDeleteRule(rule.id)}
                            title="حذف القاعدة"
                            className="p-1.5 rounded-lg text-[#C62828] hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: TARGET NUMBERS & WEBHOOK */}
          {activeTab === 'targets' && (
            <TargetNumbersManager brand={brand} onChange={onUpdateBrand} />
          )}
        </div>
      </div>
    </div>
  );
};
