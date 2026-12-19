import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Calendar,
  Check,
  Copy,
  Download,
  FileJson,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { BrandKit, WordFilterRule } from '../types/studio';
import {
  DailyProductFocus,
  findForbiddenInternalData,
  formatDailyPackForClipboard,
  generateDailyMarketingPack,
  getTodayLocalIso,
  PRODUCT_FOCUS_OPTIONS,
  scrubInternalMarketingData,
} from '../utils/dailyMarketingPack';
import { saveLibraryMessage } from '../utils/storage';

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy copy
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'true');
    ta.className = 'fixed -top-full opacity-0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export const DailyMarketingPanel: React.FC<{
  brand: BrandKit;
  wordRules: WordFilterRule[];
}> = ({ brand, wordRules }) => {
  const [dateIso, setDateIso] = useState<string>(() => getTodayLocalIso());
  const [customLabel, setCustomLabel] = useState<string>('هدية اليوم');
  const [productFocus, setProductFocus] = useState<DailyProductFocus>('all');
  const [variantOffset, setVariantOffset] = useState<number>(0);

  const generated = useMemo(
    () =>
      generateDailyMarketingPack({
        dateIso,
        customLabel,
        productFocus,
        variantOffset,
        brand,
        wordRules,
      }),
    [dateIso, customLabel, productFocus, variantOffset, brand, wordRules]
  );

  const [socialDraft, setSocialDraft] = useState<string>(generated.socialPost);
  const [adDraft, setAdDraft] = useState<string>(generated.whatsappStoryAd);
  const [statusDraft, setStatusDraft] = useState<string>(generated.statusLine);
  const [lastSeedKey, setLastSeedKey] = useState<string>(
    `${dateIso}|${customLabel}|${productFocus}|${variantOffset}`
  );

  const currentSeedKey = `${dateIso}|${customLabel}|${productFocus}|${variantOffset}`;
  if (currentSeedKey !== lastSeedKey) {
    setLastSeedKey(currentSeedKey);
    setSocialDraft(generated.socialPost);
    setAdDraft(generated.whatsappStoryAd);
    setStatusDraft(generated.statusLine);
  }

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [savingToLib, setSavingToLib] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const forbiddenHits = useMemo(() => {
    return Array.from(
      new Set([
        ...findForbiddenInternalData(socialDraft),
        ...findForbiddenInternalData(adDraft),
        ...findForbiddenInternalData(statusDraft),
      ])
    );
  }, [socialDraft, adDraft, statusDraft]);

  const cleanJsonItem = useMemo(() => {
    const cleanPost = scrubInternalMarketingData(socialDraft);
    const cleanAd = scrubInternalMarketingData(adDraft);
    const cleanStatus = scrubInternalMarketingData(statusDraft);
    const tagsLine = generated.hashtags.map((t) => `#${t}`).join(' ');
    const caption = scrubInternalMarketingData(
      [
        cleanPost.replace(tagsLine, '').trim(),
        `إعلان واتساب/ستوري: ${cleanAd}`,
        `سطر حالة: ${cleanStatus}`,
      ].join('\n\n')
    );

    return {
      ...generated.jsonItem,
      caption,
    };
  }, [generated, socialDraft, adDraft, statusDraft]);

  const triggerCopy = async (key: string, text: string) => {
    if (findForbiddenInternalData(text).length > 0) {
      setFeedback({
        kind: 'error',
        text: 'تم إيقاف النسخ: يوجد نص داخلي أو بيانات مطور غير مسموح بإدراجها في المحتوى التسويقي.',
      });
      return;
    }
    const ok = await copyTextSafe(text);
    if (ok) {
      setCopiedKey(key);
      setFeedback(null);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } else {
      setFeedback({ kind: 'error', text: 'تعذر النسخ التلقائي — يمكنك تحديد النص ونسخه يدوياً.' });
    }
  };

  const handleScrubNow = () => {
    setSocialDraft((prev) => scrubInternalMarketingData(prev));
    setAdDraft((prev) => scrubInternalMarketingData(prev));
    setStatusDraft((prev) => scrubInternalMarketingData(prev));
    setFeedback({ kind: 'success', text: 'تم تنظيف النصوص من أي بيانات داخلية أو غير تسويقية.' });
  };

  const handleSaveToLibrary = async () => {
    if (forbiddenHits.length > 0) {
      setFeedback({
        kind: 'error',
        text: 'يرجى إزالة البيانات الداخلية قبل الحفظ في مكتبة zailco-library.json.',
      });
      return;
    }
    setSavingToLib(true);
    setFeedback(null);
    try {
      await saveLibraryMessage({
        ...generated.libraryMessage,
        title: cleanJsonItem.name,
        coreText: cleanJsonItem.caption,
        createdAt: Date.now(),
      });
      setFeedback({
        kind: 'success',
        text: `تم حفظ «${cleanJsonItem.name}» في المكتبة المحلية. سيُدرج تلقائياً عند تصدير zailco-library.json من الإعدادات.`,
      });
    } catch {
      setFeedback({ kind: 'error', text: 'تعذر الحفظ في المكتبة المحلية.' });
    } finally {
      setSavingToLib(false);
    }
  };

  const handleDownloadJsonItem = () => {
    if (forbiddenHits.length > 0) {
      setFeedback({
        kind: 'error',
        text: 'يرجى إزالة البيانات الداخلية قبل تصدير ملف JSON.',
      });
      return;
    }
    const payload = JSON.stringify(cleanJsonItem, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zailco-daily-${generated.dateFormatted}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setFeedback({
      kind: 'success',
      text: `تم تحميل عنصر JSON الجاهز للإدراج ضمن zailco-library.json (بتاريخ ${generated.dateFormatted}).`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#CBE6D2] bg-[#F4FAF6] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1.5 font-bold text-[#14532D]">
          <ShieldCheck className="w-4 h-4 text-[#1B7F3A] shrink-0" />
          <span>محتوى تسويقي نقي — خالٍ من بيانات المطور والإدارة الداخلية</span>
        </div>
        <span className="font-mono font-bold text-[#1B7F3A] tabular-nums" dir="ltr">
          WA: {generated.customerPhone} · {generated.dateFormatted}
        </span>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div>
          <label className="block text-[11px] font-bold text-[#1E2421] mb-1">
            التخصيص (العنوان اليومي)
          </label>
          <input
            type="text"
            value={customLabel}
            onChange={(e) => setCustomLabel(e.target.value)}
            placeholder="هدية اليوم"
            className="w-full px-3 py-2 text-xs bg-white border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
          />
        </div>

        <div>
          <label className="flex items-center gap-1 text-[11px] font-bold text-[#1E2421] mb-1">
            <Calendar className="w-3.5 h-3.5 text-[#1B7F3A]" />
            <span>التاريخ (يُعرض بصيغة DD-MM-YYYY)</span>
          </label>
          <input
            type="date"
            dir="ltr"
            value={dateIso}
            onChange={(e) => setDateIso(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-white border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A] font-mono tabular-nums"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[#1E2421] mb-1">
            التركيز التسويقي
          </label>
          <select
            value={productFocus}
            onChange={(e) => setProductFocus(e.target.value as DailyProductFocus)}
            className="w-full px-2.5 py-2 text-xs bg-white border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
          >
            {PRODUCT_FOCUS_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="font-extrabold text-[#1E2421]">
          معاينة العنوان: <span className="text-[#1B7F3A]">{generated.labelWithDate}</span> ({generated.dayNameAr})
        </div>
        <button
          type="button"
          onClick={() => setVariantOffset((n) => n + 1)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold border border-[#DCE3DE] bg-white text-[#1E2421] rounded-lg hover:bg-[#F5F7F5] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#1B7F3A]" />
          <span>تنويعة صياغة أخرى</span>
        </button>
      </div>

      {forbiddenHits.length > 0 && (
        <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#991B1B] font-semibold">
          <div className="flex items-start gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              تم رصد عبارات داخلية أو بيانات مطور ({forbiddenHits.join('، ')}) — لا يُسمح بنسخها أو تصديرها تسويقياً.
            </span>
          </div>
          <button
            type="button"
            onClick={handleScrubNow}
            className="px-2.5 py-1 rounded-md bg-[#991B1B] text-white font-bold cursor-pointer"
          >
            تنظيف تلقائي
          </button>
        </div>
      )}

      {/* 1. Social Post */}
      <div className="rounded-xl border border-[#DCE3DE] bg-[#FAFBF9] p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#1E2421]">
            1. منشور (فيسبوك / إنستغرام)
          </span>
          <button
            type="button"
            onClick={() => triggerCopy('social', socialDraft)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer"
          >
            {copiedKey === 'social' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey === 'social' ? 'تم النسخ' : 'نسخ المنشور'}</span>
          </button>
        </div>
        <textarea
          rows={6}
          value={socialDraft}
          onChange={(e) => setSocialDraft(e.target.value)}
          className="w-full p-2.5 text-xs bg-white border border-[#DCE3DE] rounded-lg leading-relaxed focus:outline-none focus:border-[#1B7F3A]"
        />
      </div>

      {/* 2. WhatsApp / Story Ad */}
      <div className="rounded-xl border border-[#DCE3DE] bg-[#FAFBF9] p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#1E2421]">
            2. إعلان (واتساب / ستوري)
          </span>
          <button
            type="button"
            onClick={() => triggerCopy('ad', adDraft)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer"
          >
            {copiedKey === 'ad' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey === 'ad' ? 'تم النسخ' : 'نسخ الإعلان'}</span>
          </button>
        </div>
        <textarea
          rows={4}
          value={adDraft}
          onChange={(e) => setAdDraft(e.target.value)}
          className="w-full p-2.5 text-xs bg-white border border-[#DCE3DE] rounded-lg leading-relaxed focus:outline-none focus:border-[#1B7F3A]"
        />
      </div>

      {/* 3. Status Line */}
      <div className="rounded-xl border border-[#DCE3DE] bg-[#FAFBF9] p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#1E2421]">
            3. سطر حالة (Status)
          </span>
          <button
            type="button"
            onClick={() => triggerCopy('status', statusDraft)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer"
          >
            {copiedKey === 'status' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey === 'status' ? 'تم النسخ' : 'نسخ الحالة'}</span>
          </button>
        </div>
        <input
          type="text"
          value={statusDraft}
          onChange={(e) => setStatusDraft(e.target.value)}
          className="w-full px-3 py-2 text-xs bg-white border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
        />
      </div>

      {/* Bundle & zailco-library.json Actions */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EEF2EF]">
        <button
          type="button"
          onClick={() =>
            triggerCopy(
              'all',
              formatDailyPackForClipboard(socialDraft, adDraft, statusDraft, generated.labelWithDate)
            )
          }
          className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-bold bg-[#1E2421] text-white rounded-lg hover:bg-[#313B35] cursor-pointer"
        >
          {copiedKey === 'all' ? <Check className="w-3.5 h-3.5 text-[#F5B800]" /> : <Copy className="w-3.5 h-3.5 text-[#F5B800]" />}
          <span>{copiedKey === 'all' ? 'تم نسخ الحزمة!' : 'نسخ الحزمة كاملة'}</span>
        </button>

        <button
          type="button"
          onClick={() => triggerCopy('json', JSON.stringify(cleanJsonItem, null, 2))}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-bold border border-[#DCE3DE] bg-white text-[#1E2421] rounded-lg hover:bg-[#F5F7F5] cursor-pointer"
        >
          {copiedKey === 'json' ? <Check className="w-3.5 h-3.5 text-[#1B7F3A]" /> : <FileJson className="w-3.5 h-3.5 text-[#1B7F3A]" />}
          <span>{copiedKey === 'json' ? 'تم نسخ JSON!' : 'نسخ كعنصر JSON'}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadJsonItem}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-bold border border-[#DCE3DE] bg-white text-[#1E2421] rounded-lg hover:bg-[#F5F7F5] cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#1B7F3A]" />
          <span>تحميل JSON</span>
        </button>

        <button
          type="button"
          disabled={savingToLib}
          onClick={handleSaveToLibrary}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] disabled:opacity-50 cursor-pointer sm:ms-auto"
        >
          <BookmarkPlus className="w-3.5 h-3.5" />
          <span>{savingToLib ? 'جاري الحفظ...' : 'حفظ في المكتبة'}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-1.5 rounded-lg border px-3 py-2 text-[11px] font-semibold ${
            feedback.kind === 'success'
              ? 'bg-[#ECFDF3] border-[#A7E3BE] text-[#14532D]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
          }`}
        >
          {feedback.kind === 'success' ? (
            <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{feedback.text}</span>
        </div>
      )}
    </div>
  );
};
