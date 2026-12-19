import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  KeyRound,
  Mail,
  MessageCircle,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  activateWithLicenseKey,
  buildActivationRequestMessage,
  DEVELOPER_CONTACT,
  formatYYYYMMDD,
  LicenseStatus,
} from '../license/licenseManager';

interface ActivationScreenProps {
  status: LicenseStatus;
  onActivated: (nextStatus: LicenseStatus) => void;
  onRecheck: () => Promise<void>;
}

export const ActivationScreen: React.FC<ActivationScreenProps> = ({
  status,
  onActivated,
  onRecheck,
}) => {
  const [licenseInput, setLicenseInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rechecking, setRechecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const requestMessage = useMemo(() => buildActivationRequestMessage(status), [status]);
  const encodedMessage = useMemo(() => encodeURIComponent(requestMessage), [requestMessage]);
  const emailSubject = useMemo(
    () => encodeURIComponent(`طلب تفعيل ${status.appCode} - ${status.deviceId}`),
    [status.appCode, status.deviceId]
  );

  const reasonInfo = useMemo(() => {
    if (status.reason === 'clock_tampered') {
      return {
        title: 'تم اكتشاف تغيير في تاريخ الجهاز',
        subtitle: `تم ضبط ساعة الجهاز إلى تاريخ أقدم من آخر تشغيل مسجّل (${formatYYYYMMDD(status.lastSeenDate)}). يرجى تصحيح التاريخ والوقت أو إدخال مفتاح تفعيل رسمي.`,
        badge: 'حماية الوقت',
        tone: 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800/60 dark:text-amber-200',
        icon: Clock,
      };
    }
    if (status.reason === 'license_expired') {
      return {
        title: 'انتهت صلاحية كود التفعيل',
        subtitle: `انتهت صلاحية التفعيل السابق بتاريخ ${formatYYYYMMDD(status.expiryDate)}. يرجى تجديد الاشتراك وإدخال مفتاح التفعيل الجديد للاستمرار.`,
        badge: 'انتهى الترخيص',
        tone: 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/40 dark:border-rose-800/60 dark:text-rose-200',
        icon: AlertTriangle,
      };
    }
    return {
      title: 'انتهت فترة السماح السنوية',
      subtitle: `مضت 365 يوماً كاملة على أول تثبيت (${formatYYYYMMDD(status.firstInstallDate)}). يرجى تفعيل التطبيق بمفتاح رسمي للاستمرار بالعمل دون إنترنت.`,
      badge: 'مطلوب تفعيل',
      tone: 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-200',
      icon: KeyRound,
    };
  }, [status]);

  const ReasonIcon = reasonInfo.icon;

  const handleCopyDeviceId = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(status.deviceId);
      } else {
        const temp = document.createElement('textarea');
        temp.value = status.deviceId;
        temp.setAttribute('readonly', '');
        temp.className = 'fixed opacity-0 pointer-events-none';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setErrorMsg('تعذر النسخ تلقائياً، يرجى تحديد معرّف الجهاز ونسخه يدوياً.');
    }
  };

  const handleActivateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!licenseInput.trim()) {
      setErrorMsg('يرجى إدخال مفتاح التفعيل أولاً.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await activateWithLicenseKey(licenseInput);
      if (!result.ok || !result.status) {
        setErrorMsg(result.error || 'مفتاح التفعيل غير صالح.');
        return;
      }
      setSuccessMsg(`تم التفعيل بنجاح حتى ${formatYYYYMMDD(result.status.expiryDate)}.`);
      window.setTimeout(() => {
        onActivated(result.status!);
      }, 600);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecheckClick = async () => {
    setErrorMsg(null);
    setRechecking(true);
    try {
      await onRecheck();
    } finally {
      setRechecking(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[9999] overflow-y-auto bg-[#F5F7F5] dark:bg-[#101412] text-[#1E2421] dark:text-[#E8EFEA] pt-[max(env(safe-area-inset-top),24px)] pb-[max(env(safe-area-inset-bottom),24px)] px-4"
    >
      <div className="mx-auto flex min-h-full w-full max-w-lg flex-col justify-center py-6">
        <div className="overflow-hidden rounded-3xl border border-[#DCE3DE] dark:border-[#2A332E] bg-white dark:bg-[#171C19] shadow-xl">
          {/* Header */}
          <div className="bg-gradient-to-l from-[#1B7F3A] to-[#135A29] px-6 py-5 text-white">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <ShieldCheck className="h-6 w-6 text-white" />
                </div>
                <div className="min-w-0">
                  <h1 className="truncate text-lg font-extrabold">تفعيل التطبيق الرسمي</h1>
                  <p className="text-xs text-white/85 font-mono" dir="ltr">
                    APP: {status.appCode}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold">
                {reasonInfo.badge}
              </span>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            {/* Reason Alert */}
            <div className={`flex items-start gap-3 rounded-2xl border p-3.5 ${reasonInfo.tone}`}>
              <ReasonIcon className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="space-y-1 text-xs sm:text-sm leading-relaxed">
                <p className="font-extrabold">{reasonInfo.title}</p>
                <p className="opacity-90">{reasonInfo.subtitle}</p>
              </div>
            </div>

            {/* QR Code + Device ID */}
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#E2E8E4] dark:border-[#2A332E] bg-[#F8FAF8] dark:bg-[#121614] p-4">
              <div className="rounded-2xl bg-white p-3 shadow-sm border border-[#E2E8E4]">
                <QRCodeSVG
                  value={status.qrPayload}
                  size={156}
                  level="M"
                  includeMargin={false}
                />
              </div>
              <p className="text-[11px] text-[#5F6D64] dark:text-[#9BA8A0] text-center">
                امسح رمز الاستجابة السريعة (QR) أو أرسل معرّف الجهاز أدناه للمطور للحصول على مفتاح التفعيل
              </p>

              <div className="flex w-full items-center gap-2 rounded-xl border border-[#DCE3DE] dark:border-[#2E3832] bg-white dark:bg-[#1A201D] p-2">
                <div className="min-w-0 flex-1 px-1.5">
                  <span className="block text-[10px] font-semibold text-[#5F6D64] dark:text-[#9BA8A0]">
                    معرّف الجهاز (Device ID)
                  </span>
                  <code
                    dir="ltr"
                    className="block truncate font-mono text-xs sm:text-sm font-extrabold text-[#1E2421] dark:text-[#E8EFEA]"
                  >
                    {status.deviceId}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={handleCopyDeviceId}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#1B7F3A] px-3 py-2 text-xs font-bold text-white hover:bg-[#15642D] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>نسخ</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Developer Contact Channels */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#4B5850] dark:text-[#B4C0B8]">
                إرسال طلب التفعيل مباشرة إلى المطور:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <a
                  href={`https://wa.me/${DEVELOPER_CONTACT.primaryWhatsApp}?text=${encodedMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#1B7F3A] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#15642D] transition-colors"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>واتساب (الأساسي)</span>
                </a>
                <a
                  href={`https://wa.me/${DEVELOPER_CONTACT.secondaryWhatsApp}?text=${encodedMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#1B7F3A]/35 bg-[#F2FAF4] dark:bg-[#16291D] px-3 py-2.5 text-xs font-bold text-[#1B7F3A] dark:text-[#4ADE80] hover:bg-[#E4F5E9] dark:hover:bg-[#1E3627] transition-colors"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>واتساب (البديل)</span>
                </a>
                <a
                  href={`sms:${DEVELOPER_CONTACT.smsPhone}?body=${encodedMessage}`}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE3DE] dark:border-[#2E3832] bg-[#F8FAF8] dark:bg-[#1E2421] px-3 py-2.5 text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA] hover:bg-[#EFF3F0] dark:hover:bg-[#27302B] transition-colors"
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-[#1B7F3A] dark:text-[#4ADE80]" />
                  <span>رسالة نصية SMS</span>
                </a>
                <a
                  href={`mailto:${DEVELOPER_CONTACT.email}?subject=${emailSubject}&body=${encodedMessage}`}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE3DE] dark:border-[#2E3832] bg-[#F8FAF8] dark:bg-[#1E2421] px-3 py-2.5 text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA] hover:bg-[#EFF3F0] dark:hover:bg-[#27302B] transition-colors"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#1B7F3A] dark:text-[#4ADE80]" />
                  <span>بريد إلكتروني</span>
                </a>
              </div>
            </div>

            {/* Activation Key Form */}
            <form onSubmit={handleActivateSubmit} className="space-y-3 border-t border-[#E2E8E4] dark:border-[#2A332E] pt-4">
              <label
                htmlFor="unified-license-input"
                className="block text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA]"
              >
                أدخل مفتاح التفعيل (يعمل دون إنترنت)
              </label>
              <input
                id="unified-license-input"
                type="text"
                dir="ltr"
                value={licenseInput}
                onChange={(e) => {
                  setLicenseInput(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="YYYYMMDD-XXXXXXXXXXXX"
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-xl border border-[#CFD9D2] dark:border-[#34403A] bg-[#F8FAF8] dark:bg-[#121614] px-3.5 py-3 text-center font-mono text-sm font-bold tracking-wider text-[#1E2421] dark:text-[#E8EFEA] placeholder:text-[#8E9B93] focus:border-[#1B7F3A] focus:outline-none focus:ring-2 focus:ring-[#1B7F3A]/20"
              />

              {errorMsg && (
                <p className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-200">
                  {errorMsg}
                </p>
              )}

              {successMsg && (
                <p className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-200">
                  {successMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B7F3A] px-4 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#15642D] transition-colors disabled:opacity-60 cursor-pointer"
              >
                <KeyRound className="h-4 w-4" />
                <span>{submitting ? 'جاري التحقق...' : 'تفعيل الآن'}</span>
              </button>

              {status.reason === 'clock_tampered' && (
                <button
                  type="button"
                  onClick={handleRecheckClick}
                  disabled={rechecking}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE3DE] dark:border-[#2E3832] bg-white dark:bg-[#1A201D] px-4 py-2.5 text-xs font-bold text-[#4B5850] dark:text-[#B4C0B8] hover:bg-[#F2F5F3] dark:hover:bg-[#232B27] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${rechecking ? 'animate-spin' : ''}`} />
                  <span>إعادة فحص التاريخ والوقت بعد التصحيح</span>
                </button>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
