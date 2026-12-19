import React from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FolderCheck,
  Maximize2,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { ExportResult } from '../utils/exportEngine';

interface ExportSuccessModalProps {
  open: boolean;
  result: ExportResult | null;
  onClose: () => void;
  onShare: () => void;
  onInspect100: () => void;
  onReDownload?: () => void;
  onCopyPath?: () => void;
  onOpenInGallery?: () => void;
}

export const ExportSuccessModal: React.FC<ExportSuccessModalProps> = ({
  open,
  result,
  onClose,
  onShare,
  onInspect100,
  onReDownload,
  onCopyPath,
  onOpenInGallery,
}) => {
  if (!open || !result) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-[#181C1A] rounded-2xl border border-[#DCE3DE] dark:border-[#2E3631] shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] animate-in zoom-in-95 duration-200"
      >
        {/* Header with Green Accent & Title */}
        <div className="bg-gradient-to-l from-[#E9F6EE] to-[#F3FBF5] dark:from-[#17271D] dark:to-[#121814] border-b border-[#DCE3DE] dark:border-[#2E3631] px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#1B7F3A] text-white flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#1E2421] dark:text-[#E8EFEA] flex items-center gap-1.5">
                <span>تم حفظ التصميم بنجاح</span>
                <Sparkles className="w-3.5 h-3.5 text-[#F5B800]" />
              </h3>
              <p className="text-[11px] text-[#5F6D64] dark:text-[#9BA8A0]">
                {result.isNative
                  ? 'تم الحفظ في ذاكرة الهاتف ومعرض الصور'
                  : 'تم توليد وتنزيل ملف الصورة بجودة اللوحة الكاملة'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            title="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body: Thumbnail + Real Details */}
        <div className="p-4 space-y-3.5 overflow-y-auto">
          {/* Thumbnail Preview Card */}
          <div className="relative rounded-xl border border-[#DCE3DE] dark:border-[#2E3631] bg-[#F8FAF8] dark:bg-[#121513] p-2 flex items-center justify-center overflow-hidden">
            <img
              src={result.dataUrl}
              alt="معاينة التصميم المُصدَّر"
              className="max-h-48 rounded-lg object-contain shadow-md"
            />
            <button
              type="button"
              onClick={onInspect100}
              className="absolute bottom-3 left-3 bg-[#1E2421]/80 hover:bg-[#1E2421] text-white text-[11px] font-bold px-2 py-1 rounded-lg backdrop-blur-xs flex items-center gap-1 shadow-xs cursor-pointer transition-colors"
            >
              <Maximize2 className="w-3 h-3 text-[#4ADE80]" />
              <span>معاينة 100%</span>
            </button>
          </div>

          {/* Technical Specs Tags */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-[#F2F5F3] dark:bg-[#202723] rounded-xl p-2 border border-[#E2E8E4] dark:border-[#2D3631]">
              <span className="block text-[10px] text-[#5F6D64] dark:text-[#9BA8A0]">الدقة الفعلية</span>
              <span className="text-xs font-black text-[#1E2421] dark:text-[#E8EFEA] tabular-nums">
                {result.resolution}
              </span>
            </div>
            <div className="bg-[#F2F5F3] dark:bg-[#202723] rounded-xl p-2 border border-[#E2E8E4] dark:border-[#2D3631]">
              <span className="block text-[10px] text-[#5F6D64] dark:text-[#9BA8A0]">حجم الملف</span>
              <span className="text-xs font-black text-[#1B7F3A] dark:text-[#4ADE80] tabular-nums">
                {result.sizeFormatted}
              </span>
            </div>
            <div className="bg-[#F2F5F3] dark:bg-[#202723] rounded-xl p-2 border border-[#E2E8E4] dark:border-[#2D3631]">
              <span className="block text-[10px] text-[#5F6D64] dark:text-[#9BA8A0]">الصيغة</span>
              <span className="text-xs font-black text-[#1E2421] dark:text-[#E8EFEA] uppercase">
                {result.format}
              </span>
            </div>
          </div>

          {/* Real Storage Path Card */}
          <div className="rounded-xl border border-[#DCE3DE] dark:border-[#2E3631] bg-[#F9FAF9] dark:bg-[#1A1F1C] p-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between text-[#5F6D64] dark:text-[#9BA8A0] font-bold">
              <span className="flex items-center gap-1.5">
                <FolderCheck className="w-4 h-4 text-[#1B7F3A] dark:text-[#4ADE80]" />
                <span>المسار وموقع الحفظ في الجهاز</span>
              </span>
              {onCopyPath && (
                <button
                  type="button"
                  onClick={onCopyPath}
                  className="hover:text-[#1B7F3A] dark:hover:text-[#4ADE80] cursor-pointer flex items-center gap-1 text-[11px]"
                  title="نسخ المسار"
                >
                  <Copy className="w-3 h-3" />
                  <span>نسخ المسار</span>
                </button>
              )}
            </div>
            <p className="font-mono text-[11px] text-[#1E2421] dark:text-[#E8EFEA] break-all bg-white dark:bg-[#141715] p-2 rounded-lg border border-[#E2E8E4] dark:border-[#2A312D]">
              {result.filePath || result.fileName}
            </p>
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <p className="text-[10.5px] text-[#6B7970] dark:text-[#8E9D93] leading-relaxed">
                {result.isNative
                  ? result.filePath.includes('Pictures')
                    ? '✅ تم الحفظ في مجلد الصور (Pictures/ZailcoMedia).'
                    : result.filePath.includes('Documents')
                      ? '✅ تم الحفظ في مجلد المستندات (Documents/ZailcoMedia).'
                      : '✅ تم حفظ الملف داخل ذاكرة التطبيق بنجاح.'
                  : '✅ تم حفظ الملف في مجلد التنزيلات الافتراضي لجهازك بنجاح.'}
              </p>
              {onOpenInGallery && (
                <button
                  type="button"
                  onClick={onOpenInGallery}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E9F6EE] dark:bg-[#1A2F21] text-[#1B7F3A] dark:text-[#4ADE80] border border-[#C3E5CE] dark:border-[#2A5337] text-[11px] font-bold hover:opacity-90 cursor-pointer transition-opacity whitespace-nowrap"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>{result.isNative ? 'فتح في المعرض' : 'عرض الملفات'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer: Direct Share + Download Again */}
        <div className="bg-[#F8FAF8] dark:bg-[#141716] border-t border-[#DCE3DE] dark:border-[#2E3631] p-3 flex flex-col sm:flex-row items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onShare}
            className="w-full sm:flex-1 py-2.5 px-4 bg-[#1B7F3A] hover:bg-[#15642D] text-white text-xs sm:text-sm font-bold rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>مشاركة مباشرة (واتساب / التطبيقات)</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onReDownload && (
              <button
                type="button"
                onClick={onReDownload}
                className="flex-1 sm:flex-none py-2.5 px-3 bg-white dark:bg-[#202722] hover:bg-[#F2F5F3] dark:hover:bg-[#2A332D] text-[#1E2421] dark:text-[#E8EFEA] border border-[#DCE3DE] dark:border-[#343E38] text-xs font-bold rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-1.5"
                title="تنزيل نسخة إضافية"
              >
                <Download className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80]" />
                <span>حفظ نسخة</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-3 text-xs font-bold text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white cursor-pointer transition-colors"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
