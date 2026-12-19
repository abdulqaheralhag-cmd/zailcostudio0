import React, { useRef, useState } from 'react';
import {
  Eraser,
  ImagePlus,
  Palette,
  RotateCcw,
  Sparkles,
  SunMedium,
  Tag,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  DEFAULT_PACKAGING_COLORS,
  DEFAULT_PACKAGING_COPY,
  DEFAULT_PRODUCT_EMBLEM,
  PosterDesign,
  ProductEmblemConfig,
  ProductEmblemPresetId,
  ProductLayerConfig,
  ProductPackagingColors,
  ProductPackagingCopy,
  SavedAssetItem,
  WordFilterRule,
} from '../types/studio';
import {
  AUTO_POLISH_PRESET,
  removeProductBackground,
  resetProductEnhancements,
} from '../utils/productEnhancer';
import { applyWordRules } from '../utils/wordFilter';

interface ProductEnhancerPanelProps {
  product: ProductLayerConfig;
  aiAvailable?: boolean;
  wordRules?: WordFilterRule[];
  onUpdateDesign: (updater: (prev: PosterDesign) => PosterDesign) => void;
  onSaveAsset?: (asset: SavedAssetItem) => void;
  compact?: boolean;
}

export const ProductEnhancerPanel: React.FC<ProductEnhancerPanelProps> = ({
  product,
  aiAvailable = false,
  wordRules = [],
  onUpdateDesign,
  onSaveAsset,
  compact = false,
}) => {
  const [processingBg, setProcessingBg] = useState(false);
  const [aiUpdatingLabel, setAiUpdatingLabel] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const emblemInputRef = useRef<HTMLInputElement>(null);

  const tolerance = product.bgTolerance ?? 36;
  const saturate = product.saturate ?? 100;
  const hueRotate = product.hueRotate ?? 0;
  const sharpness = product.sharpness ?? 0;
  const packaging = product.packagingCopy ?? DEFAULT_PACKAGING_COPY;
  const emblem: ProductEmblemConfig = {
    ...DEFAULT_PRODUCT_EMBLEM,
    ...product.emblem,
  };
  const pkgColors: ProductPackagingColors = {
    ...DEFAULT_PACKAGING_COLORS,
    ...product.packagingColors,
  };

  const updateProduct = (patch: Partial<ProductLayerConfig>) => {
    onUpdateDesign((prev) => ({
      ...prev,
      product: { ...prev.product, ...patch },
    }));
  };

  const updateEmblem = (patch: Partial<ProductEmblemConfig>) => {
    onUpdateDesign((prev) => ({
      ...prev,
      product: {
        ...prev.product,
        emblem: {
          ...DEFAULT_PRODUCT_EMBLEM,
          ...prev.product.emblem,
          ...patch,
        },
      },
    }));
  };

  const updatePackagingColors = (patch: Partial<ProductPackagingColors>) => {
    onUpdateDesign((prev) => ({
      ...prev,
      product: {
        ...prev.product,
        packagingColors: {
          ...DEFAULT_PACKAGING_COLORS,
          ...prev.product.packagingColors,
          ...patch,
        },
      },
    }));
  };

  const handleEmblemUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      updateEmblem({
        visible: true,
        preset: 'custom',
        customUrl: dataUrl,
        showOnCustomProduct: Boolean(
          product.customUrl || product.presetId === 'egg-bowl' || product.presetId === 'egg-tray'
        ),
      });
      setStatusMsg('تم تحديث الصورة على المنتج بنجاح.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updatePackagingCopy = (patch: Partial<ProductPackagingCopy>) => {
    const rawUpdated: ProductPackagingCopy = {
      ...packaging,
      ...patch,
    };

    // Automatically route all fields through wordFilter rules (e.g. removes "بدون أحشاء")
    const filtered: ProductPackagingCopy = {
      ...rawUpdated,
      brandTitle: applyWordRules(rawUpdated.brandTitle, wordRules),
      englishTitle: applyWordRules(rawUpdated.englishTitle, wordRules),
      badgePrimary: applyWordRules(rawUpdated.badgePrimary, wordRules),
      productType: applyWordRules(rawUpdated.productType, wordRules),
      tagline: applyWordRules(rawUpdated.tagline, wordRules),
      englishTagline: applyWordRules(rawUpdated.englishTagline, wordRules),
      weightLabel: applyWordRules(rawUpdated.weightLabel, wordRules),
      badge1: applyWordRules(rawUpdated.badge1, wordRules),
      badge2: applyWordRules(rawUpdated.badge2, wordRules),
      badge3: applyWordRules(rawUpdated.badge3, wordRules),
    };

    onUpdateDesign((prev) => {
      const prevWeight = prev.weightBadge.text;
      const nextWeight = filtered.weightLabel;
      const autoSubtext =
        patch.weightLabel !== undefined &&
        (prev.weightBadge.subtext === 'وزن صافي' ||
          prev.weightBadge.subtext === 'الوزن الصافي' ||
          prev.weightBadge.subtext === 'العبوة المتوفرة')
          ? /\d+\s*(g|kg|جم|كجم)/i.test(nextWeight)
            ? 'الوزن الصافي'
            : 'العبوة المتوفرة'
          : prev.weightBadge.subtext;

      return {
        ...prev,
        ...(patch.weightLabel !== undefined
          ? {
              weightBadge: {
                ...prev.weightBadge,
                text: nextWeight,
                subtext: autoSubtext,
              },
              featureStrip:
                prevWeight && prev.featureStrip.text.includes(prevWeight) && nextWeight.trim()
                  ? {
                      ...prev.featureStrip,
                      text: prev.featureStrip.text.split(prevWeight).join(nextWeight),
                    }
                  : prev.featureStrip,
            }
          : {}),
        product: {
          ...prev.product,
          packagingCopy: filtered,
        },
      };
    });
  };

  const handleSmartAutoPolish = () => {
    onUpdateDesign((prev) => ({
      ...prev,
      product: {
        ...prev.product,
        visible: true,
        ...AUTO_POLISH_PRESET,
      },
    }));
    setStatusMsg('تم تطبيق التحسين التلقائي الذكي لإضاءة ووضوح المنتج.');
  };

  const handleRemoveBackground = async () => {
    const sourceUrl = product.originalUrl || product.customUrl;
    if (!sourceUrl) return;
    setProcessingBg(true);
    setStatusMsg(null);
    try {
      const cleanedUrl = await removeProductBackground(sourceUrl, tolerance);
      onUpdateDesign((prev) => ({
        ...prev,
        product: {
          ...prev.product,
          visible: true,
          presetId: 'custom',
          originalUrl: prev.product.originalUrl || prev.product.customUrl,
          customUrl: cleanedUrl,
          bgRemoved: true,
          groundedShadow: true,
          softBackdrop: prev.product.softBackdrop ?? true,
        },
      }));
      onSaveAsset?.({
        id: `asset_clean_${Date.now()}`,
        name: 'منتج بخلفية منظفة',
        kind: 'product',
        dataUrl: cleanedUrl,
        createdAt: Date.now(),
      });
      setStatusMsg('تم تنظيف الخلفية وحفظ نسخة شفافة جاهزة.');
    } catch {
      setStatusMsg('تعذر معالجة خلفية هذه الصورة.');
    } finally {
      setProcessingBg(false);
    }
  };

  const handleRestoreOriginal = () => {
    if (!product.originalUrl) return;
    updateProduct({
      customUrl: product.originalUrl,
      bgRemoved: false,
    });
    setStatusMsg('تمت استعادة صورة المنتج الأصلية.');
  };

  const handleAiUpdatePackageLabel = async () => {
    const targetImg = product.customUrl || product.originalUrl;
    if (!targetImg) {
      setStatusMsg('يرجى رفع صورة منتج أولاً لتعديل نصوص العبوة بالذكاء الاصطناعي.');
      return;
    }
    setAiUpdatingLabel(true);
    setStatusMsg(null);

    try {
      const res = await fetch('/api/ai/update-package-label', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl: targetImg,
          requestedText: packaging.tagline || packaging.productType,
          productTitle: packaging.brandTitle,
          weightLabel: packaging.weightLabel,
          badges: [packaging.badge1, packaging.badge2, packaging.badge3],
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok || !data.imageUrl) {
        throw new Error(data.message || 'تعذر تعديل نصوص العبوة عبر الذكاء الاصطناعي');
      }

      onUpdateDesign((prev) => ({
        ...prev,
        product: {
          ...prev.product,
          customUrl: data.imageUrl,
          originalUrl: prev.product.originalUrl || prev.product.customUrl,
        },
      }));
      setStatusMsg('تم تحديث نصوص ملصق العبوة بالذكاء الاصطناعي بنجاح مع الحفاظ على الشعار.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'تعذر تحديث نصوص العبوة بالذكاء الاصطناعي.';
      setStatusMsg(msg);
    } finally {
      setAiUpdatingLabel(false);
    }
  };

  return (
    <div
      className={`rounded-xl border border-[#CBE6D2] dark:border-[#2A4232] bg-[#F6FBF7] dark:bg-[#1A211D] space-y-3 ${
        compact ? 'p-2.5' : 'p-3'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E2421] dark:text-[#E8EFEA]">
          <Sparkles className="w-3.5 h-3.5 text-[#1B7F3A]" />
          <span>تحسين ومظهر المنتج</span>
        </div>
        <button
          type="button"
          onClick={() => {
            onUpdateDesign((prev) => ({
              ...prev,
              product: resetProductEnhancements(prev.product),
            }));
            setStatusMsg('تمت استعادة إعدادات المنتج الافتراضية.');
          }}
          title="إعادة ضبط التحسينات"
          className="text-[11px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>إعادة ضبط</span>
        </button>
      </div>

      {/* One-Click Presets */}
      <div className="grid grid-cols-1 gap-1.5">
        <button
          type="button"
          onClick={handleSmartAutoPolish}
          className="w-full py-2 px-3 rounded-lg bg-[#1B7F3A] text-white text-xs font-bold hover:bg-[#15642D] transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>تحسين تلقائي ذكي (Auto-Polish)</span>
        </button>
      </div>

      {/* Background Cleanup & Cutout Tool */}
      <div className="p-2.5 rounded-lg border border-[#DCEAE0] dark:border-[#2A362F] bg-white dark:bg-[#181C1A] space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA] flex items-center gap-1">
            <Eraser className="w-3.5 h-3.5 text-[#1B7F3A]" />
            <span>تنظيف خلفية المنتج (Cutout)</span>
          </div>
          {product.originalUrl && product.bgRemoved && (
            <button
              type="button"
              onClick={handleRestoreOriginal}
              className="text-[10px] font-bold text-[#1B7F3A] dark:text-[#4ADE80] hover:underline cursor-pointer"
            >
              استعادة الأصلية
            </button>
          )}
        </div>

        <p className="text-[10px] text-[#5F6D64] dark:text-[#9BA8A0] leading-relaxed">
          إزالة الخلفية المشوشة بضغطة زر وتفريغ المنتج تلقائياً داخل المتصفح.
        </p>

        <div className="flex items-center gap-2">
          <input
            type="range"
            min={15}
            max={75}
            value={tolerance}
            onChange={(e) => updateProduct({ bgTolerance: Number(e.target.value) })}
            className="flex-1 accent-[#1B7F3A]"
          />
          <span className="text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] tabular-nums min-w-[34px]">
            {tolerance}%
          </span>
        </div>

        <button
          type="button"
          disabled={processingBg || (!product.customUrl && !product.originalUrl)}
          onClick={handleRemoveBackground}
          className="w-full py-1.5 px-3 rounded-lg bg-white dark:bg-[#181C1A] border border-[#DCE3DE] dark:border-[#343E38] text-[#1E2421] dark:text-[#E8EFEA] hover:bg-[#F3FBF5] dark:hover:bg-[#1E2B23] hover:border-[#1B7F3A] text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
        >
          <Eraser className="w-3 h-3 text-[#1B7F3A]" />
          <span>{processingBg ? 'جاري معالجة الخلفية...' : 'تنظيف الخلفية الآن'}</span>
        </button>
      </div>

      {/* Visual Backdrops & Contact Shadows */}
      <div className="space-y-1.5 pt-1">
        <label className="flex items-center justify-between text-[11px] font-semibold text-[#1E2421] dark:text-[#E8EFEA] cursor-pointer">
          <span className="flex items-center gap-1">
            <SunMedium className="w-3 h-3 text-[#F5B800]" />
            <span>هالة إضاءة خلفية ناعمة (Backdrop Halo)</span>
          </span>
          <input
            type="checkbox"
            checked={Boolean(product.softBackdrop)}
            onChange={(e) => updateProduct({ softBackdrop: e.target.checked })}
            className="accent-[#1B7F3A]"
          />
        </label>

        <label className="flex items-center justify-between text-[11px] font-semibold text-[#1E2421] dark:text-[#E8EFEA] cursor-pointer">
          <span>ظل تثبيت أرضي بيضاوي (Contact Shadow)</span>
          <input
            type="checkbox"
            checked={Boolean(product.groundedShadow)}
            onChange={(e) => updateProduct({ groundedShadow: e.target.checked })}
            className="accent-[#1B7F3A]"
          />
        </label>

        <label className="flex items-center justify-between text-[11px] font-semibold text-[#1E2421] dark:text-[#E8EFEA] cursor-pointer">
          <span>ظل محيط ناعم (Drop Shadow)</span>
          <input
            type="checkbox"
            checked={product.shadow}
            onChange={(e) => updateProduct({ shadow: e.target.checked })}
            className="accent-[#1B7F3A]"
          />
        </label>
      </div>

      {/* Fine Sliders */}
      <div className="space-y-2 pt-1 border-t border-[#DCEAE0] dark:border-[#2A362F]">
        <div>
          <div className="flex justify-between text-[11px] text-[#5F6D64] dark:text-[#9BA8A0]">
            <span>السطوع</span>
            <span className="tabular-nums font-bold">{product.brightness}%</span>
          </div>
          <input
            type="range"
            min={70}
            max={135}
            value={product.brightness}
            onChange={(e) => updateProduct({ brightness: Number(e.target.value) })}
            className="w-full accent-[#1B7F3A]"
          />
        </div>

        <div>
          <div className="flex justify-between text-[11px] text-[#5F6D64] dark:text-[#9BA8A0]">
            <span>التباين</span>
            <span className="tabular-nums font-bold">{product.contrast}%</span>
          </div>
          <input
            type="range"
            min={75}
            max={140}
            value={product.contrast}
            onChange={(e) => updateProduct({ contrast: Number(e.target.value) })}
            className="w-full accent-[#1B7F3A]"
          />
        </div>

        <div>
          <div className="flex justify-between text-[11px] text-[#5F6D64] dark:text-[#9BA8A0]">
            <span>حيوية الألوان (Saturation)</span>
            <span className="tabular-nums font-bold">{saturate}%</span>
          </div>
          <input
            type="range"
            min={70}
            max={150}
            value={saturate}
            onChange={(e) => updateProduct({ saturate: Number(e.target.value) })}
            className="w-full accent-[#1B7F3A]"
          />
        </div>

        <div>
          <div className="flex justify-between text-[11px] text-[#5F6D64] dark:text-[#9BA8A0]">
            <span>حدة ووضوح التفاصيل (Clarity)</span>
            <span className="tabular-nums font-bold">{sharpness}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            value={sharpness}
            onChange={(e) => updateProduct({ sharpness: Number(e.target.value) })}
            className="w-full accent-[#1B7F3A]"
          />
        </div>

        <div>
          <div className="flex justify-between text-[11px] text-[#5F6D64] dark:text-[#9BA8A0]">
            <span>تغيير تدرج ألوان المنتج العام (Hue)</span>
            <span className="tabular-nums font-bold" dir="ltr">
              {hueRotate}°
            </span>
          </div>
          <input
            type="range"
            min={-180}
            max={180}
            step={5}
            value={hueRotate}
            onChange={(e) => updateProduct({ hueRotate: Number(e.target.value) })}
            className="w-full accent-[#1B7F3A]"
          />
        </div>
      </div>

      {/* On-Product Graphic / Emblem & Colors Control */}
      <div className="p-2.5 rounded-lg border border-[#CBE6D2] dark:border-[#2A4232] bg-white dark:bg-[#181C1A] space-y-2.5">
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA]">
            <ImagePlus className="w-3.5 h-3.5 text-[#1B7F3A]" />
            <span>الصورة والشعار على المنتج</span>
          </div>
          <label className="flex items-center gap-1 text-[11px] font-bold text-[#1B7F3A] cursor-pointer">
            <span>إظهار</span>
            <input
              type="checkbox"
              checked={emblem.visible && emblem.preset !== 'none'}
              onChange={(e) =>
                updateEmblem({
                  visible: e.target.checked,
                  preset:
                    e.target.checked && emblem.preset === 'none'
                      ? 'chicken-default'
                      : emblem.preset,
                })
              }
              className="accent-[#1B7F3A]"
            />
          </label>
        </div>

        {/* Preset Switcher for graphic ON the product */}
        <div className="grid grid-cols-3 gap-1">
          {(
            [
              { id: 'chicken-default', label: 'الديك الرسمي' },
              { id: 'chicken-classic', label: 'دجاجة ممتلئة' },
              { id: 'egg-crest', label: 'بيضة المزرعة' },
              { id: 'company-crest', label: 'شعار الشركة' },
              { id: 'custom', label: 'صورة مخصصة' },
              { id: 'none', label: 'بدون صورة' },
            ] as { id: ProductEmblemPresetId; label: string }[]
          ).map((item) => {
            const active =
              item.id === 'none'
                ? !emblem.visible || emblem.preset === 'none'
                : emblem.visible && emblem.preset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'custom' && !emblem.customUrl) {
                    emblemInputRef.current?.click();
                    return;
                  }
                  updateEmblem({
                    visible: item.id !== 'none',
                    preset: item.id,
                    showOnCustomProduct:
                      item.id !== 'none' &&
                      Boolean(
                        product.customUrl ||
                          product.presetId === 'egg-bowl' ||
                          product.presetId === 'egg-tray'
                      )
                        ? true
                        : emblem.showOnCustomProduct,
                  });
                }}
                className={`py-1.5 px-1 text-[10.5px] font-bold rounded-md border transition-colors cursor-pointer truncate ${
                  active
                    ? 'bg-[#1B7F3A] text-white border-[#1B7F3A]'
                    : 'bg-[#FAFBF9] dark:bg-[#202622] text-[#1E2421] dark:text-[#E8EFEA] border-[#DCE3DE] dark:border-[#343E38] hover:border-[#1B7F3A]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Upload Custom Image onto Product */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => emblemInputRef.current?.click()}
            className="flex-1 py-1.5 px-2.5 rounded-lg border border-dashed border-[#1B7F3A] bg-[#F3FBF5] dark:bg-[#1A2920] text-[#1B7F3A] dark:text-[#4ADE80] text-[11px] font-bold hover:bg-[#E4F6E9] dark:hover:bg-[#22362A] cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{emblem.customUrl ? 'تغيير الصورة المرفوعة' : 'رفع صورة لوضعها على المنتج'}</span>
          </button>
          {emblem.customUrl && (
            <button
              type="button"
              onClick={() =>
                updateEmblem({
                  customUrl: null,
                  preset: 'chicken-default',
                })
              }
              title="حذف الصورة المخصصة والعودة للافتراضي"
              className="px-2 py-1.5 text-[10.5px] font-bold border border-[#DCE3DE] dark:border-[#343E38] text-[#C62828] rounded-lg hover:bg-red-50 cursor-pointer"
            >
              افتراضي
            </button>
          )}
          <input
            ref={emblemInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleEmblemUpload}
          />
        </div>

        {(product.customUrl ||
          product.presetId === 'egg-bowl' ||
          product.presetId === 'egg-tray') && (
          <label className="flex items-center justify-between text-[11px] font-bold text-[#1E2421] dark:text-[#E8EFEA] cursor-pointer pt-0.5">
            <span>إظهار الصورة فوق المنتج المرفوع</span>
            <input
              type="checkbox"
              checked={Boolean(emblem.showOnCustomProduct)}
              onChange={(e) =>
                updateEmblem({
                  visible: true,
                  showOnCustomProduct: e.target.checked,
                  preset: emblem.preset === 'none' ? 'chicken-default' : emblem.preset,
                })
              }
              className="accent-[#1B7F3A]"
            />
          </label>
        )}

        {/* Position, Scale, Rotation & Opacity of the On-Product Graphic */}
        {emblem.visible && emblem.preset !== 'none' && (
          <div className="space-y-2 pt-2 border-t border-[#EEF2EF] dark:border-[#2E3631]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#1E2421] dark:text-[#E8EFEA]">
                تحريك وحجم الصورة على المنتج
              </span>
              <button
                type="button"
                onClick={() =>
                  updateEmblem({ x: 0, y: 0, scale: 1, rotation: 0, opacity: 100 })
                }
                className="text-[10px] font-bold text-[#1B7F3A] hover:underline cursor-pointer"
              >
                توسيط وإعادة ضبط
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="flex justify-between text-[10px] text-[#5F6D64] dark:text-[#9BA8A0]">
                  <span>أفقي (يمين/يسار)</span>
                  <span className="tabular-nums font-bold" dir="ltr">
                    {emblem.x}
                  </span>
                </div>
                <input
                  type="range"
                  min={-110}
                  max={110}
                  step={2}
                  value={emblem.x}
                  onChange={(e) => updateEmblem({ x: Number(e.target.value) })}
                  className="w-full accent-[#1B7F3A]"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10px] text-[#5F6D64] dark:text-[#9BA8A0]">
                  <span>عمودي (أعلى/أسفل)</span>
                  <span className="tabular-nums font-bold" dir="ltr">
                    {emblem.y}
                  </span>
                </div>
                <input
                  type="range"
                  min={-110}
                  max={130}
                  step={2}
                  value={emblem.y}
                  onChange={(e) => updateEmblem({ y: Number(e.target.value) })}
                  className="w-full accent-[#1B7F3A]"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10px] text-[#5F6D64] dark:text-[#9BA8A0]">
                  <span>الحجم</span>
                  <span className="tabular-nums font-bold">
                    {Math.round(emblem.scale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={2.0}
                  step={0.05}
                  value={emblem.scale}
                  onChange={(e) => updateEmblem({ scale: Number(e.target.value) })}
                  className="w-full accent-[#1B7F3A]"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10px] text-[#5F6D64] dark:text-[#9BA8A0]">
                  <span>الدوران</span>
                  <span className="tabular-nums font-bold" dir="ltr">
                    {emblem.rotation}°
                  </span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  step={3}
                  value={emblem.rotation}
                  onChange={(e) => updateEmblem({ rotation: Number(e.target.value) })}
                  className="w-full accent-[#1B7F3A]"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[10px] text-[#5F6D64] dark:text-[#9BA8A0]">
                <span>الشفافية (Opacity)</span>
                <span className="tabular-nums font-bold">{emblem.opacity}%</span>
              </div>
              <input
                type="range"
                min={15}
                max={100}
                step={5}
                value={emblem.opacity}
                onChange={(e) => updateEmblem({ opacity: Number(e.target.value) })}
                className="w-full accent-[#1B7F3A]"
              />
            </div>

            {/* Emblem Colors */}
            <div className="space-y-1.5 pt-1.5 border-t border-[#EEF2EF] dark:border-[#2E3631]">
              <div className="flex items-center gap-1 text-[11px] font-bold text-[#1E2421] dark:text-[#E8EFEA]">
                <Palette className="w-3.5 h-3.5 text-[#1B7F3A]" />
                <span>ألوان الصورة على المنتج</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded border border-[#E2E8E4] dark:border-[#2E3631] bg-[#FAFBF9] dark:bg-[#202622] text-[10.5px] font-semibold cursor-pointer">
                  <span>اللون الأساسي</span>
                  <input
                    type="color"
                    value={emblem.primaryColor}
                    onChange={(e) => updateEmblem({ primaryColor: e.target.value })}
                    className="w-6 h-6 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded border border-[#E2E8E4] dark:border-[#2E3631] bg-[#FAFBF9] dark:bg-[#202622] text-[10.5px] font-semibold cursor-pointer">
                  <span>لون الأقواس</span>
                  <input
                    type="color"
                    value={emblem.secondaryColor}
                    onChange={(e) => updateEmblem({ secondaryColor: e.target.value })}
                    className="w-6 h-6 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                  />
                </label>
              </div>

              {emblem.preset === 'custom' && (
                <div className="space-y-1.5 pt-1">
                  <label className="flex items-center justify-between text-[10.5px] font-semibold text-[#1E2421] dark:text-[#E8EFEA] cursor-pointer">
                    <span>تلوين الصورة المرفوعة باللون الأساسي</span>
                    <input
                      type="checkbox"
                      checked={Boolean(emblem.tintCustomImage)}
                      onChange={(e) =>
                        updateEmblem({ tintCustomImage: e.target.checked })
                      }
                      className="accent-[#1B7F3A]"
                    />
                  </label>
                  {!emblem.tintCustomImage && (
                    <div>
                      <div className="flex justify-between text-[10px] text-[#5F6D64] dark:text-[#9BA8A0]">
                        <span>تغيير ألوان الصورة المرفوعة (Hue)</span>
                        <span className="tabular-nums font-bold" dir="ltr">
                          {emblem.hueRotate ?? 0}°
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        step={5}
                        value={emblem.hueRotate ?? 0}
                        onChange={(e) =>
                          updateEmblem({ hueRotate: Number(e.target.value) })
                        }
                        className="w-full accent-[#1B7F3A]"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quick Packaging Color Palettes + Individual Color Controls */}
        <div className="space-y-2 pt-2 border-t border-[#EEF2EF] dark:border-[#2E3631]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#1E2421] dark:text-[#E8EFEA]">
              ألوان العبوة والشارات
            </span>
            <button
              type="button"
              onClick={() => {
                updatePackagingColors(DEFAULT_PACKAGING_COLORS);
                updateEmblem({
                  primaryColor: DEFAULT_PRODUCT_EMBLEM.primaryColor,
                  secondaryColor: DEFAULT_PRODUCT_EMBLEM.secondaryColor,
                });
              }}
              className="text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white cursor-pointer"
            >
              ألوان الزيلعي الأصلية
            </button>
          </div>

          {/* 1-Click Color Theme Swatches */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                {
                  name: 'الزيلعي الأصلية',
                  emblemPrimary: '#D91E18',
                  emblemSecondary: '#16A34A',
                  colors: DEFAULT_PACKAGING_COLORS,
                },
                {
                  name: 'ملكي (أزرق وأحمر)',
                  emblemPrimary: '#D91E18',
                  emblemSecondary: '#16A34A',
                  colors: {
                    ...DEFAULT_PACKAGING_COLORS,
                    brandTitleColor: '#0B3D91',
                    englishTitleColor: '#0B3D91',
                    badgePrimaryColor: '#16A34A',
                  },
                },
                {
                  name: 'زمردي وذهبي',
                  emblemPrimary: '#1B7F3A',
                  emblemSecondary: '#D49A1A',
                  colors: {
                    ...DEFAULT_PACKAGING_COLORS,
                    stripePrimaryColor: '#1B7F3A',
                    stripeSecondaryColor: '#F5B800',
                    brandTitleColor: '#1B7F3A',
                    englishTitleColor: '#D49A1A',
                    weightBadgeColor: '#1B7F3A',
                  },
                },
                {
                  name: 'داكن فاخر',
                  emblemPrimary: '#D49A1A',
                  emblemSecondary: '#F5B800',
                  colors: {
                    ...DEFAULT_PACKAGING_COLORS,
                    bagBaseColor: '#F3F4F6',
                    stripePrimaryColor: '#1E2421',
                    stripeSecondaryColor: '#F5B800',
                    brandTitleColor: '#1E2421',
                    englishTitleColor: '#B45309',
                    weightBadgeColor: '#1E2421',
                  },
                },
              ] as const
            ).map((theme) => (
              <button
                key={theme.name}
                type="button"
                onClick={() => {
                  updatePackagingColors(theme.colors);
                  updateEmblem({
                    primaryColor: theme.emblemPrimary,
                    secondaryColor: theme.emblemSecondary,
                  });
                }}
                className="flex items-center gap-1 px-2 py-1 rounded-md border border-[#DCE3DE] dark:border-[#343E38] bg-[#FAFBF9] dark:bg-[#202622] hover:border-[#1B7F3A] text-[10px] font-bold text-[#1E2421] dark:text-[#E8EFEA] cursor-pointer"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/10"
                  style={{ backgroundColor: theme.emblemPrimary }}
                />
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/10"
                  style={{ backgroundColor: theme.colors.brandTitleColor }}
                />
                <span>{theme.name}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
            <label className="flex items-center justify-between px-2 py-1 rounded border border-[#E2E8E4] dark:border-[#2E3631] bg-[#FAFBF9] dark:bg-[#202622] cursor-pointer">
              <span>لون العبوة</span>
              <input
                type="color"
                value={pkgColors.bagBaseColor}
                onChange={(e) =>
                  updatePackagingColors({ bagBaseColor: e.target.value })
                }
                className="w-5 h-5 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between px-2 py-1 rounded border border-[#E2E8E4] dark:border-[#2E3631] bg-[#FAFBF9] dark:bg-[#202622] cursor-pointer">
              <span>الشريط الأساسي</span>
              <input
                type="color"
                value={pkgColors.stripePrimaryColor}
                onChange={(e) =>
                  updatePackagingColors({ stripePrimaryColor: e.target.value })
                }
                className="w-5 h-5 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between px-2 py-1 rounded border border-[#E2E8E4] dark:border-[#2E3631] bg-[#FAFBF9] dark:bg-[#202622] cursor-pointer">
              <span>الشريط الذهبي</span>
              <input
                type="color"
                value={pkgColors.stripeSecondaryColor}
                onChange={(e) =>
                  updatePackagingColors({ stripeSecondaryColor: e.target.value })
                }
                className="w-5 h-5 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between px-2 py-1 rounded border border-[#E2E8E4] dark:border-[#2E3631] bg-[#FAFBF9] dark:bg-[#202622] cursor-pointer">
              <span>اسم المنتج</span>
              <input
                type="color"
                value={pkgColors.brandTitleColor}
                onChange={(e) =>
                  updatePackagingColors({ brandTitleColor: e.target.value })
                }
                className="w-5 h-5 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between px-2 py-1 rounded border border-[#E2E8E4] dark:border-[#2E3631] bg-[#FAFBF9] dark:bg-[#202622] cursor-pointer">
              <span>الاسم الإنجليزي</span>
              <input
                type="color"
                value={pkgColors.englishTitleColor}
                onChange={(e) =>
                  updatePackagingColors({ englishTitleColor: e.target.value })
                }
                className="w-5 h-5 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between px-2 py-1 rounded border border-[#E2E8E4] dark:border-[#2E3631] bg-[#FAFBF9] dark:bg-[#202622] cursor-pointer">
              <span>دائرة الوزن</span>
              <input
                type="color"
                value={pkgColors.weightBadgeColor}
                onChange={(e) =>
                  updatePackagingColors({ weightBadgeColor: e.target.value })
                }
                className="w-5 h-5 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Feature 10: Product Packaging & Label Text Customization */}
      <div className="p-2.5 rounded-lg border border-[#CBE6D2] dark:border-[#2A4232] bg-white dark:bg-[#181C1A] space-y-2.5 pt-2">
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA]">
            <Tag className="w-3.5 h-3.5 text-[#1B7F3A]" />
            <span>نصوص العبوة وملصق المنتج</span>
          </div>
          <label className="flex items-center gap-1 text-[11px] font-bold text-[#1B7F3A] cursor-pointer">
            <span>تفعيل</span>
            <input
              type="checkbox"
              checked={packaging.enabled}
              onChange={(e) => updatePackagingCopy({ enabled: e.target.checked })}
              className="accent-[#1B7F3A]"
            />
          </label>
        </div>

        {packaging.enabled && (
          <div className="space-y-2 text-right">
            <div>
              <label className="block text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] mb-0.5">
                اسم المنتج (Brand Title)
              </label>
              <input
                type="text"
                value={packaging.brandTitle}
                onChange={(e) => updatePackagingCopy({ brandTitle: e.target.value })}
                className="w-full px-2.5 py-1 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded bg-white dark:bg-[#181C1A] font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="block text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] mb-0.5">
                  الاسم بالإنجليزية
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={packaging.englishTitle}
                  onChange={(e) => updatePackagingCopy({ englishTitle: e.target.value })}
                  className="w-full px-2 py-1 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded bg-white dark:bg-[#181C1A]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] mb-0.5">
                  الوزن / الحجم
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    dir="ltr"
                    value={packaging.weightLabel}
                    onChange={(e) => updatePackagingCopy({ weightLabel: e.target.value })}
                    className="w-full px-2 py-1 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded bg-white dark:bg-[#181C1A] font-bold tabular-nums"
                  />
                  <select
                    value={packaging.weightBadgeShape || 'circle'}
                    onChange={(e) =>
                      updatePackagingCopy({
                        weightBadgeShape: e.target.value as 'circle' | 'pill' | 'square',
                      })
                    }
                    className="px-1.5 py-1 text-[10px] font-bold border border-[#DCE3DE] dark:border-[#343E38] rounded bg-white dark:bg-[#181C1A]"
                    title="شكل شارة الوزن على العبوة"
                  >
                    <option value="circle">دائري</option>
                    <option value="pill">كبسولة</option>
                    <option value="square">مربع</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] mb-0.5">
                نوع وتصنيف المنتج
              </label>
              <input
                type="text"
                value={packaging.productType}
                onChange={(e) => updatePackagingCopy({ productType: e.target.value })}
                className="w-full px-2.5 py-1 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded bg-white dark:bg-[#181C1A] font-semibold"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] mb-0.5">
                شارة الجودة الأساسية
              </label>
              <input
                type="text"
                value={packaging.badgePrimary}
                onChange={(e) => updatePackagingCopy({ badgePrimary: e.target.value })}
                className="w-full px-2.5 py-1 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded bg-white dark:bg-[#181C1A] text-[#1B7F3A] font-bold"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] mb-0.5">
                عبارة الغلاف / الوصف
              </label>
              <input
                type="text"
                value={packaging.tagline}
                onChange={(e) => updatePackagingCopy({ tagline: e.target.value })}
                className="w-full px-2.5 py-1 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded bg-white dark:bg-[#181C1A]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] mb-0.5">
                شارات الجودة (3 شارات)
              </label>
              <div className="grid grid-cols-3 gap-1">
                <input
                  type="text"
                  value={packaging.badge1}
                  onChange={(e) => updatePackagingCopy({ badge1: e.target.value })}
                  className="px-1.5 py-1 text-[11px] border border-[#DCE3DE] dark:border-[#343E38] rounded bg-white dark:bg-[#181C1A] text-center font-bold"
                />
                <input
                  type="text"
                  value={packaging.badge2}
                  onChange={(e) => updatePackagingCopy({ badge2: e.target.value })}
                  className="px-1.5 py-1 text-[11px] border border-[#DCE3DE] dark:border-[#343E38] rounded bg-white dark:bg-[#181C1A] text-center font-bold"
                />
                <input
                  type="text"
                  value={packaging.badge3}
                  onChange={(e) => updatePackagingCopy({ badge3: e.target.value })}
                  className="px-1.5 py-1 text-[11px] border border-[#DCE3DE] dark:border-[#343E38] rounded bg-white dark:bg-[#181C1A] text-center font-bold"
                />
              </div>
            </div>

            {/* Custom Image Overlay Toggle & AI Update */}
            {product.customUrl && (
              <div className="pt-2 border-t border-[#EEF2EF] dark:border-[#2E3631] space-y-2">
                <label className="flex items-center justify-between text-[11px] font-bold text-[#1E2421] dark:text-[#E8EFEA] cursor-pointer">
                  <span>إظهار ملصق البيانات على صورة المنتج المرفوعة</span>
                  <input
                    type="checkbox"
                    checked={Boolean(packaging.overlayOnCustomImage)}
                    onChange={(e) =>
                      updatePackagingCopy({ overlayOnCustomImage: e.target.checked })
                    }
                    className="accent-[#1B7F3A]"
                  />
                </label>

                {aiAvailable && (
                  <button
                    type="button"
                    disabled={aiUpdatingLabel}
                    onClick={handleAiUpdatePackageLabel}
                    className="w-full py-2 px-3 rounded-lg bg-[#1E2421] hover:bg-[#111513] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-[#F5B800]" />
                    <span>
                      {aiUpdatingLabel
                        ? 'جاري تحديث العبوة بالذكاء الاصطناعي...'
                        : 'تحديث النص على صورة المنتج (AI)'}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {statusMsg && (
        <p className="text-[11px] font-semibold text-[#1B7F3A] leading-relaxed">
          {statusMsg}
        </p>
      )}
    </div>
  );
};
