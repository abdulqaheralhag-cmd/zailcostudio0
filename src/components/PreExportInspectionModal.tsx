import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Download,
  Eye,
  Maximize2,
  Minimize2,
  Share2,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ASPECT_RATIOS, PosterDesign } from '../types/studio';

interface PreExportInspectionModalProps {
  open: boolean;
  dataUrl: string | null;
  design: PosterDesign;
  onClose: () => void;
  onConfirmExport: (format: 'png' | 'jpeg') => void;
  onConfirmShare: () => void;
}

export const PreExportInspectionModal: React.FC<PreExportInspectionModalProps> = ({
  open,
  dataUrl,
  design,
  onClose,
  onConfirmExport,
  onConfirmShare,
}) => {
  const [inspectZoom, setInspectZoom] = useState<number>(1);
  const spec = ASPECT_RATIOS[design.aspectRatio];

  if (!open || !dataUrl) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
    >
      {/* Top Inspection Control Bar */}
      <div
        dir="rtl"
        className="h-14 shrink-0 bg-[#161B18]/95 border-b border-white/10 px-3 sm:px-5 flex items-center justify-between text-white select-none z-10"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#1B7F3A] flex items-center justify-center shrink-0">
            <Eye className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-extrabold truncate flex items-center gap-1.5">
              <span>فحص ومعاينة التصميم قبل الإخراج</span>
              <span className="text-[10px] font-bold text-[#F5B800] bg-[#F5B800]/15 px-1.5 py-0.5 rounded">
                {spec.label} · {spec.width}×{spec.height}
              </span>
            </h3>
            <p className="text-[10.5px] text-[#A6B5AC] truncate hidden sm:block">
              تحقق من دقة النصوص، محاذاة الدعاء، الشريط البرتقالي، وتموضع العبوة والشعار
            </p>
          </div>
        </div>

        {/* Inspection Tools & Primary Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Zoom Controls */}
          <div className="flex items-center gap-1 bg-white/10 rounded-lg p-1">
            <button
              type="button"
              onClick={() => setInspectZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
              className="p-1 rounded hover:bg-white/10 text-white cursor-pointer"
              title="تصغير"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono tabular-nums px-1.5 font-bold min-w-[42px] text-center">
              {Math.round(inspectZoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setInspectZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
              className="p-1 rounded hover:bg-white/10 text-white cursor-pointer"
              title="تكبير"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setInspectZoom((z) => (z === 1 ? 0.6 : 1))}
              className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#1B7F3A] hover:bg-[#15642D] cursor-pointer"
              title="تبديل بين 100% وملاءمة"
            >
              {inspectZoom === 1 ? 'ملاءمة' : '100%'}
            </button>
          </div>

          {/* Direct Share */}
          <button
            type="button"
            onClick={onConfirmShare}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 text-[#4ADE80]" />
            <span className="hidden sm:inline">مشاركة مباشرة</span>
          </button>

          {/* Confirm Export */}
          <button
            type="button"
            onClick={() => onConfirmExport('png')}
            className="px-3 sm:px-4 py-1.5 rounded-lg bg-[#1B7F3A] hover:bg-[#15642D] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>حفظ وتصدير</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            title="إغلاق المعاينة والعودة للتعديل"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Inspection Canvas Viewport */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-4 sm:p-8 touch-pan-x touch-pan-y">
        <div
          style={{
            transform: `scale(${inspectZoom})`,
            transformOrigin: 'center center',
            transition: 'transform 0.15s ease-out',
          }}
          className="relative shadow-[0_20px_70px_rgba(0,0,0,0.8)] ring-1 ring-white/20 rounded-sm bg-white shrink-0"
        >
          <img
            src={dataUrl}
            alt="المعاينة عالية الدقة"
            style={{
              width: spec.width > spec.height ? 820 : 480,
              aspectRatio: `${spec.width}/${spec.height}`,
            }}
            className="block max-w-none object-contain select-none pointer-events-none"
          />
        </div>
      </div>

      {/* Bottom Inspection Checklist Banner */}
      <div
        dir="rtl"
        className="h-10 shrink-0 bg-[#161B18]/90 border-t border-white/10 px-4 flex items-center justify-between text-[11px] text-[#A6B5AC] select-none"
      >
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
          <span className="flex items-center gap-1 text-[#4ADE80]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>أبعاد اللوحة: {spec.width}×{spec.height}</span>
          </span>
          <span>·</span>
          <span>دقة نصوص الإعلان والدعاء</span>
          <span>·</span>
          <span>شريط المميزات البرتقالي</span>
          <span>·</span>
          <span>شعار الزيلعي الرسمي</span>
        </div>
        <div className="hidden sm:block text-[10.5px] text-[#809186]">
          استخدم أزرار التكبير للتنقل والتحقق بدقة 1:1 قبل الحفظ
        </div>
      </div>
    </div>
  );
};
