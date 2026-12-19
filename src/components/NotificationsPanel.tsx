import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  CalendarClock,
  Check,
  CheckCheck,
  ExternalLink,
  Gift,
  PenLine,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ASPECT_RATIOS,
  CATEGORY_META,
  PreparationRule,
  ReadyDraftItem,
} from '../types/studio';
import { ProductPackagingThumbnail } from './BrandAssets';
import {
  computeNextOccurrence,
  DeviceNotificationState,
  getDeviceNotificationPermission,
  requestDeviceNotificationPermission,
  triggerDeviceNotification,
} from '../utils/dispatchEngine';

export type NotificationFilterTab = 'all' | 'gifts' | 'unread' | 'ready' | 'upcoming';

interface NotificationsPanelProps {
  drafts: ReadyDraftItem[];
  dailyGifts?: ReadyDraftItem[];
  rules: PreparationRule[];
  compact?: boolean;
  initialTab?: NotificationFilterTab;
  onMarkDraftRead: (draft: ReadyDraftItem) => void;
  onMarkAllRead: () => void;
  onClearReadOrSent: () => void;
  onDeleteDraft: (id: string) => void;
  onOpenDraftInEditor: (draft: ReadyDraftItem) => void;
  onRegenerateDailyGifts?: () => void;
  onPrepareRuleNow: (rule: PreparationRule) => void;
  onOpenDispatchCenter: (tab?: 'queue' | 'rules' | 'targets') => void;
  onNotifyToast: (msg: string) => void;
  onClosePopover?: () => void;
}

function formatRelativeTimeAr(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'الآن';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `منذ ${diffMin} د`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `منذ ${diffHr} س`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return 'منذ يوم';
  return `منذ ${diffDays} أيام`;
}

function formatCountdownAr(hoursRemaining: number): string {
  if (hoursRemaining <= 0) return 'الآن · موعد المناسبة';
  if (hoursRemaining < 1) return `خلال ${Math.max(1, Math.round(hoursRemaining * 60))} دقيقة`;
  if (hoursRemaining < 24) return `خلال ${Math.round(hoursRemaining)} ساعة`;
  const days = Math.round(hoursRemaining / 24);
  if (days === 1) return 'غداً';
  if (days === 2) return 'بعد يومين';
  return `بعد ${days} أيام`;
}

export const NotificationsPanel: React.FC<NotificationsPanelProps> = ({
  drafts,
  dailyGifts = [],
  rules,
  compact = false,
  initialTab = 'all',
  onMarkDraftRead,
  onMarkAllRead,
  onClearReadOrSent,
  onDeleteDraft,
  onOpenDraftInEditor,
  onRegenerateDailyGifts,
  onPrepareRuleNow,
  onOpenDispatchCenter,
  onNotifyToast,
  onClosePopover,
}) => {
  const [filterTab, setFilterTab] = useState<NotificationFilterTab>(initialTab);
  const [notifPermission, setNotifPermission] = useState<DeviceNotificationState>(() =>
    getDeviceNotificationPermission()
  );

  const sortedDrafts = useMemo(
    () =>
      [...drafts].sort((a, b) => {
        const aUnread = a.status === 'ready' && a.isNewUnread !== false ? 1 : 0;
        const bUnread = b.status === 'ready' && b.isNewUnread !== false ? 1 : 0;
        if (aUnread !== bUnread) return bUnread - aUnread;
        return (b.createdAt || 0) - (a.createdAt || 0);
      }),
    [drafts]
  );

  const unreadDrafts = useMemo(
    () => sortedDrafts.filter((d) => d.status === 'ready' && d.isNewUnread !== false),
    [sortedDrafts]
  );

  const upcomingEvents = useMemo(() => {
    return rules
      .filter((r) => r.enabled)
      .map((rule) => ({
        rule,
        occ: computeNextOccurrence(rule),
      }))
      .sort((a, b) => a.occ.hoursRemaining - b.occ.hoursRemaining);
  }, [rules]);

  const soonUpcomingEvents = useMemo(
    () => upcomingEvents.filter((item) => item.occ.hoursRemaining <= 24 * 14),
    [upcomingEvents]
  );

  const hasClearableItems = useMemo(
    () => sortedDrafts.some((d) => d.status === 'sent' || d.isNewUnread === false),
    [sortedDrafts]
  );

  const handleEnableDeviceNotifications = async () => {
    const perm = await requestDeviceNotificationPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      await triggerDeviceNotification(
        'تم تفعيل إشعارات استوديو الزيلعي',
        'ستصلك تنبيهات فورية عند تجهيز مسودات المناسبات والجمعة.'
      );
      onNotifyToast('تم تفعيل إشعارات المتصفح / الجهاز بنجاح');
    } else if (perm === 'denied') {
      onNotifyToast('الإشعارات محظورة من إعدادات المتصفح');
    } else {
      onNotifyToast('هذا المتصفح لا يدعم إشعارات النظام');
    }
  };

  const displayedDrafts =
    filterTab === 'unread'
      ? unreadDrafts
      : filterTab === 'ready'
        ? sortedDrafts
        : filterTab === 'all'
          ? sortedDrafts
          : [];

  const displayedUpcoming =
    filterTab === 'upcoming'
      ? upcomingEvents
      : filterTab === 'all'
        ? soonUpcomingEvents.slice(0, 3)
        : [];

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#181C1A] text-[#1E2421] dark:text-[#E8EFEA]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#E2E8E4] dark:border-[#2A312D] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#F3FBF5] dark:bg-[#1D2D23] border border-[#CBE6D2] dark:border-[#2B4635] flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4 text-[#1B7F3A] dark:text-[#4ADE80]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-xs sm:text-sm font-extrabold truncate">قائمة الإشعارات</h3>
              {unreadDrafts.length > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-extrabold bg-[#1B7F3A] text-white rounded-full tabular-nums leading-none">
                  {unreadDrafts.length}
                </span>
              )}
            </div>
            <p className="text-[10.5px] text-[#5F6D64] dark:text-[#9BA8A0] truncate">
              التجهيز التلقائي للمناسبات وتنبيهات النشر
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {unreadDrafts.length > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              title="تحديد الكل كمقروء"
              className="px-2 py-1 rounded-lg text-[10.5px] font-bold text-[#1B7F3A] dark:text-[#4ADE80] hover:bg-[#F3FBF5] dark:hover:bg-[#1F2D24] cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>قراءة الكل</span>
            </button>
          )}
          {hasClearableItems && (
            <button
              type="button"
              onClick={onClearReadOrSent}
              title="مسح الإشعارات المقروءة والمرسلة"
              className="px-2 py-1 rounded-lg text-[10.5px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#C62828] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>مسح المقروء</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-3 py-2 border-b border-[#EEF2EF] dark:border-[#242B27] bg-[#FAFBF9] dark:bg-[#141716] flex items-center gap-1 overflow-x-auto shrink-0">
        {(
          [
            { id: 'all', label: 'الكل', count: sortedDrafts.length + soonUpcomingEvents.length },
            { id: 'gifts', label: '🎁 هدايا اليوم', count: dailyGifts.length },
            { id: 'unread', label: 'غير مقروءة', count: unreadDrafts.length },
            { id: 'ready', label: 'جاهز للنشر', count: sortedDrafts.length },
            { id: 'upcoming', label: 'المناسبات القادمة', count: upcomingEvents.length },
          ] as { id: NotificationFilterTab; label: string; count: number }[]
        ).map((tab) => {
          const active = filterTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-[#1B7F3A] text-white shadow-xs'
                  : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-[#EDF2EE] dark:hover:bg-[#222925]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[9.5px] tabular-nums ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-[#E6ECE8] dark:bg-[#27302B] text-[#4B5850] dark:text-[#B3C0B8]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Notification Feed Body */}
      <div
        className={`flex-1 overflow-y-auto p-3 space-y-2.5 ${
          compact ? 'max-h-[420px]' : ''
        }`}
      >
        {/* Daily Gifts Tab View (All Categories & Products) */}
        {filterTab === 'gifts' && (
          <div className="space-y-2.5">
            <div className="rounded-xl bg-gradient-to-l from-[#1B7F3A]/10 via-[#F5B800]/10 to-transparent border border-[#F5B800]/45 p-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#1E2421] dark:text-[#E8EFEA] flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5 text-[#D99B00] shrink-0" />
                  <span>هدية اليوم التلقائية لكل الأنواع والمنتجات</span>
                </div>
                <p className="text-[10.5px] text-[#5F6D64] dark:text-[#9BA8A0] mt-0.5">
                  تصاميم يومية متجددة بالذكاء الذاتي وعبارات فاخرة وإعلانية جاهزة للعرض
                </p>
              </div>
              {onRegenerateDailyGifts && (
                <button
                  type="button"
                  onClick={onRegenerateDailyGifts}
                  title="تجديد باقة هدايا اليوم"
                  className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1E2421] border border-[#DCE3DE] dark:border-[#343E38] text-[10.5px] font-bold text-[#1B7F3A] dark:text-[#4ADE80] hover:border-[#1B7F3A] cursor-pointer flex items-center gap-1 shrink-0"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>تجديد</span>
                </button>
              )}
            </div>

            {dailyGifts.map((gift) => {
              const catMeta = CATEGORY_META[gift.category];
              return (
                <div
                  key={gift.id}
                  className="rounded-xl border border-[#DCE6DF] dark:border-[#2C3A31] bg-[#FAFBF9] dark:bg-[#1D2320] p-2.5 flex items-center gap-2.5"
                >
                  {gift.productPresetId && gift.productPresetId !== 'none' && (
                    <ProductPackagingThumbnail
                      presetId={gift.productPresetId}
                      customImageUrl={gift.productCustomImageUrl}
                      weightLabel={gift.productWeight}
                      className="w-11 h-11 shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0]">
                      <span className="text-[#1B7F3A] dark:text-[#4ADE80]">{catMeta.shortLabel}</span>
                      {gift.styleToneLabel && (
                        <>
                          <span>·</span>
                          <span className="text-[#B47D00] dark:text-[#FACC15]">أسلوب {gift.styleToneLabel}</span>
                        </>
                      )}
                      {gift.productWeight && (
                        <>
                          <span>·</span>
                          <span className="tabular-nums">{gift.productWeight}</span>
                        </>
                      )}
                    </div>
                    <div className="text-xs font-extrabold text-[#1E2421] dark:text-[#E8EFEA] truncate">
                      {gift.eventTitle.replace(/^🎁\s*هدية اليوم\s*·\s*/, '')}
                    </div>
                    <p className="text-[10.5px] text-[#4B5850] dark:text-[#B3C0B8] line-clamp-1">
                      {gift.posterText.headline}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenDraftInEditor(gift);
                      onClosePopover?.();
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#1B7F3A] text-white text-[10.5px] font-bold hover:bg-[#15642D] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    فتح في المعاينة
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Ready & Sent Draft Notifications */}
        {displayedDrafts.map((draft) => {
          const isUnread = draft.status === 'ready' && draft.isNewUnread !== false;
          const catMeta = CATEGORY_META[draft.category];
          const aspectMeta = ASPECT_RATIOS[draft.aspectRatio];
          return (
            <div
              key={draft.id}
              className={`rounded-xl border p-3 transition-colors space-y-2 ${
                draft.isDailyGift
                  ? 'bg-gradient-to-l from-[#FFF9E6] to-[#F3FBF5] dark:from-[#262214] dark:to-[#18271E] border-[#F5B800]/60'
                  : isUnread
                    ? 'bg-[#F3FBF5] dark:bg-[#18271E] border-[#B6E0C2] dark:border-[#2B4E38]'
                    : 'bg-[#FAFBF9] dark:bg-[#1E2320] border-[#E4EAE6] dark:border-[#2C342F]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                      draft.isDailyGift
                        ? 'bg-[#F5B800]'
                        : isUnread
                          ? 'bg-[#1B7F3A] dark:bg-[#4ADE80]'
                          : draft.status === 'sent'
                            ? 'bg-[#9CA8A0] dark:bg-[#5E6A63]'
                            : 'bg-[#D4B45B]'
                    }`}
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] tabular-nums">
                      <span className="px-1.5 py-0.5 rounded bg-white dark:bg-[#141716] border border-[#DDE6E0] dark:border-[#303934] text-[#1B7F3A] dark:text-[#4ADE80]">
                        {catMeta.shortLabel}
                      </span>
                      {draft.isDailyGift && (
                        <span className="px-1.5 py-0.5 rounded bg-[#F5B800] text-[#141716] font-extrabold">
                          هدية اليوم
                        </span>
                      )}
                      {draft.styleToneLabel && (
                        <span className="text-[#9E6E00] dark:text-[#FACC15]">
                          {draft.styleToneLabel}
                        </span>
                      )}
                      <span>·</span>
                      <span>{aspectMeta.label}</span>
                      <span>·</span>
                      <span>{formatRelativeTimeAr(draft.createdAt)}</span>
                      {draft.status === 'sent' && (
                        <span className="px-1.5 py-0.5 rounded bg-[#E8ECE9] dark:bg-[#2A322D] text-[#4B5850] dark:text-[#A9B5AE]">
                          تم الإرسال
                        </span>
                      )}
                      {isUnread && (
                        <span className="px-1.5 py-0.5 rounded bg-[#1B7F3A] text-white">
                          جديد
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-extrabold text-[#1E2421] dark:text-[#E8EFEA] truncate">
                      {draft.eventTitle}
                    </div>
                    <p className="text-[11px] text-[#4B5850] dark:text-[#B3C0B8] line-clamp-2 leading-relaxed">
                      {draft.posterText.headline}
                      {draft.posterText.subheadline ? ` — ${draft.posterText.subheadline}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  {isUnread && (
                    <button
                      type="button"
                      onClick={() => onMarkDraftRead(draft)}
                      title="تحديد كمقروء"
                      className="p-1.5 rounded-lg text-[#1B7F3A] dark:text-[#4ADE80] hover:bg-white dark:hover:bg-[#243229] cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteDraft(draft.id)}
                    title="حذف الإشعار"
                    className="p-1.5 rounded-lg text-[#7A8880] hover:text-[#C62828] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    if (isUnread) onMarkDraftRead(draft);
                    onOpenDraftInEditor(draft);
                    onClosePopover?.();
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#1B7F3A] text-white text-[11px] font-bold hover:bg-[#15642D] transition-colors cursor-pointer flex items-center gap-1"
                >
                  <PenLine className="w-3 h-3" />
                  <span>فتح في اللوحة</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (isUnread) onMarkDraftRead(draft);
                    onOpenDispatchCenter('queue');
                    onClosePopover?.();
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#DCE3DE] dark:border-[#343E38] bg-white dark:bg-[#141716] text-[#1E2421] dark:text-[#E8EFEA] text-[11px] font-bold hover:border-[#1B7F3A] transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Send className="w-3 h-3 text-[#1B7F3A] dark:text-[#4ADE80]" />
                  <span>إرسال واتساب</span>
                </button>
              </div>
            </div>
          );
        })}

        {/* Upcoming Scheduled Event Reminders */}
        {displayedUpcoming.length > 0 && (
          <div className="space-y-2 pt-1">
            {filterTab === 'all' && displayedDrafts.length > 0 && (
              <div className="flex items-center justify-between px-1 pt-1">
                <span className="text-[10.5px] font-extrabold text-[#5F6D64] dark:text-[#9BA8A0] flex items-center gap-1">
                  <CalendarClock className="w-3.5 h-3.5 text-[#F5B800]" />
                  <span>مناسبات قادمة مبرمجة</span>
                </span>
                <button
                  type="button"
                  onClick={() => setFilterTab('upcoming')}
                  className="text-[10.5px] font-bold text-[#1B7F3A] dark:text-[#4ADE80] hover:underline cursor-pointer"
                >
                  عرض الكل
                </button>
              </div>
            )}

            {displayedUpcoming.map(({ rule, occ }) => {
              const catMeta = CATEGORY_META[rule.category];
              return (
                <div
                  key={rule.id}
                  className="rounded-xl border border-[#E4EAE6] dark:border-[#2C342F] bg-[#FAFBF9] dark:bg-[#1E2320] p-3 flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] tabular-nums">
                      <Sparkles className="w-3 h-3 text-[#F5B800] shrink-0" />
                      <span className="text-[#1E2421] dark:text-[#E8EFEA]">{catMeta.shortLabel}</span>
                      <span>·</span>
                      <span className="text-[#1B7F3A] dark:text-[#4ADE80]">
                        {formatCountdownAr(occ.hoursRemaining)}
                      </span>
                    </div>
                    <div className="text-xs font-extrabold text-[#1E2421] dark:text-[#E8EFEA] truncate">
                      {rule.title}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onPrepareRuleNow(rule);
                      setFilterTab('ready');
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80] text-[10.5px] font-bold hover:bg-[#F3FBF5] dark:hover:bg-[#1E2D24] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    تجهيز الآن
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {filterTab !== 'gifts' && displayedDrafts.length === 0 && displayedUpcoming.length === 0 && (
          <div className="py-10 px-4 text-center border border-dashed border-[#DCE3DE] dark:border-[#303833] rounded-xl space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#F2F5F3] dark:bg-[#222925] mx-auto flex items-center justify-center">
              <BellOff className="w-4 h-4 text-[#7A8880]" />
            </div>
            <div className="text-xs font-extrabold text-[#1E2421] dark:text-[#E8EFEA]">
              {filterTab === 'unread'
                ? 'لا توجد إشعارات غير مقروءة حالياً'
                : filterTab === 'upcoming'
                  ? 'لا توجد مناسبات مفعّلة في الجدولة'
                  : 'قائمة الإشعارات فارغة'}
            </div>
            <p className="text-[11px] text-[#5F6D64] dark:text-[#9BA8A0] leading-relaxed">
              تصل الإشعارات هنا تلقائياً قبل مواعيد الجمعة والأعياد والمناسبات الوطنية لتجهيزها بضغطة زر.
            </p>
            <button
              type="button"
              onClick={() => {
                onOpenDispatchCenter('rules');
                onClosePopover?.();
              }}
              className="px-3 py-1.5 rounded-lg bg-[#1B7F3A] text-white text-[11px] font-bold hover:bg-[#15642D] cursor-pointer"
            >
              إدارة قواعد التذكير
            </button>
          </div>
        )}
      </div>

      {/* Footer: Device Notification Permission + Full Dispatch Center Link */}
      <div className="p-3 border-t border-[#E2E8E4] dark:border-[#2A312D] bg-[#FAFBF9] dark:bg-[#141716] space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 text-[#5F6D64] dark:text-[#9BA8A0] min-w-0">
            <BellRing
              className={`w-3.5 h-3.5 shrink-0 ${
                notifPermission === 'granted' ? 'text-[#1B7F3A] dark:text-[#4ADE80]' : 'text-[#D97706]'
              }`}
            />
            <span className="truncate font-semibold">
              {notifPermission === 'granted'
                ? 'إشعارات الجهاز مفعّلة'
                : notifPermission === 'denied'
                  ? 'إشعارات المتصفح محظورة'
                  : 'تنبيهات المتصفح غير مفعّلة'}
            </span>
          </div>

          {notifPermission !== 'granted' ? (
            <button
              type="button"
              onClick={handleEnableDeviceNotifications}
              className="px-2.5 py-1 rounded-md bg-[#1B7F3A] text-white text-[10.5px] font-bold hover:bg-[#15642D] cursor-pointer shrink-0"
            >
              تفعيل
            </button>
          ) : (
            <button
              type="button"
              onClick={async () => {
                await triggerDeviceNotification(
                  'استوديو الزيلعي',
                  'نظام الإشعارات والتجهيز المسبق يعمل بنجاح.'
                );
                onNotifyToast('تم إرسال إشعار تجريبي إلى جهازك');
              }}
              className="px-2 py-1 rounded-md border border-[#DCE3DE] dark:border-[#343E38] bg-white dark:bg-[#202622] text-[10.5px] font-bold text-[#1E2421] dark:text-[#E8EFEA] hover:border-[#1B7F3A] cursor-pointer shrink-0"
            >
              تجربة إشعار
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            onOpenDispatchCenter('queue');
            onClosePopover?.();
          }}
          className="w-full py-2 px-3 rounded-xl bg-[#1E2421] dark:bg-[#243129] text-white text-xs font-bold hover:bg-[#2E3833] dark:hover:bg-[#2D3D33] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#F5B800]" />
          <span>فتح مركز الإرسال والجدولة الكامل</span>
        </button>
      </div>
    </div>
  );
};
