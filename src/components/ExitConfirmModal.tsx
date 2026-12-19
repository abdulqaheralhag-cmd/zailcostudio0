import React from 'react';
import { LogOut, X } from 'lucide-react';

interface ExitConfirmModalProps {
  open: boolean;
  onConfirmExit: () => void;
  onCancel: () => void;
}

export const ExitConfirmModal: React.FC<ExitConfirmModalProps> = ({
  open,
  onConfirmExit,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-confirm-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onCancel}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-white dark:bg-[#181C1A] rounded-2xl border border-[#DCE3DE] dark:border-[#2E3631] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
      >
        <div className="px-4 py-3 bg-[#F8FAF8] dark:bg-[#141716] border-b border-[#DCE3DE] dark:border-[#2E3631] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#FEF2F2] dark:bg-[#331B1B] text-[#DC2626] dark:text-[#F87171] flex items-center justify-center shrink-0">
              <LogOut className="w-4 h-4" />
            </div>
            <h3
              id="exit-confirm-title"
              className="text-sm sm:text-base font-extrabold text-[#1E2421] dark:text-[#E8EFEA]"
            >
              تأكيد الخروج
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
            title="إلغاء"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-2 text-center">
          <p className="text-sm sm:text-base font-bold text-[#1E2421] dark:text-[#E8EFEA]">
            هل تريد الخروج من التطبيق؟
          </p>
          <p className="text-xs text-[#5F6D64] dark:text-[#9BA8A0]">
            يتم حفظ آخر تصميم لك تلقائياً على الجهاز قبل الإغلاق.
          </p>
        </div>

        <div className="px-4 pb-4 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onConfirmExit}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-extrabold shadow-xs cursor-pointer transition-colors"
          >
            نعم، خروج
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#F2F5F3] dark:bg-[#222925] hover:bg-[#E4EAE6] dark:hover:bg-[#2C3530] text-[#1E2421] dark:text-[#E8EFEA] border border-[#DCE3DE] dark:border-[#343E38] text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
          >
            لا، البقاء
          </button>
        </div>
      </div>
    </div>
  );
};
