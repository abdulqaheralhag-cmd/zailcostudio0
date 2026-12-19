import React, { useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignHorizontalJustifyCenter,
  AlignLeft,
  AlignRight,
  AlignVerticalJustifyCenter,
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  Copy,
  Download,
  Eye,
  EyeOff,
  Film,
  FlipHorizontal,
  FlipVertical,
  GripVertical,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Lock,
  Pause,
  Play,
  Plus,
  Save,
  Shapes,
  Shield,
  Sliders,
  Sparkles,
  Trash2,
  Type,
  Unlock,
} from 'lucide-react';
import {
  AnyLayerId,
  ArabicFontFamily,
  ASPECT_RATIOS,
  BlendMode,
  CustomCanvasLayer,
  DEFAULT_PACKAGING_COPY,
  FilterPreset,
  LayerKey,
  MotionPresetId,
  PosterDesign,
  ShapeVariant,
  TextAlign,
  TextLayerConfig,
  WordFilterRule,
} from '../types/studio';
import { getRecommendedMotionForMode, MOTION_PRESETS } from '../utils/motionEngine';
import { getSupportedVideoCodec } from '../utils/motionVideoExporter';
import { ProductEnhancerPanel } from './ProductEnhancerPanel';
import {
  autoArrangeDesignLayers,
  BLEND_MODE_OPTIONS,
  BUILTIN_LAYER_LABELS,
  createCustomImageLayer,
  createCustomShapeLayer,
  createCustomTextLayer,
  deleteCustomLayerFromDesign,
  duplicateLayerInDesign,
  findFreeSlotForNewLayer,
  getLayerTransformMeta,
  getOrderedLayerIds,
  isCustomLayerId,
  moveLayerInStack,
  reorderLayerStack,
  SHAPE_PRESETS,
  updateLayerTransformMeta,
} from '../utils/layerEngine';
import { applyWordRules } from '../utils/wordFilter';

interface LeftPanelProps {
  design: PosterDesign;
  selectedLayer: AnyLayerId | null;
  isLogoLocked: boolean;
  isSaving: boolean;
  isExporting: boolean;
  isPlayingMotion: boolean;
  motionProgress: number;
  isVideoExporting: boolean;
  videoProgress: number;
  videoError: string | null;
  aiAvailable?: boolean;
  wordRules?: WordFilterRule[];
  activeInspectorTab?: 'layers' | 'properties' | 'fx';
  onChangeInspectorTab?: (tab: 'layers' | 'properties' | 'fx') => void;
  onSelectLayer: (layer: AnyLayerId | null) => void;
  onToggleLogoLock: () => void;
  onUpdateDesign: (updater: (prev: PosterDesign) => PosterDesign) => void;
  onSaveDesign: () => void;
  onSaveCustomTemplate: () => void;
  onExportImage: (format: 'png' | 'jpeg') => void;
  onTogglePlayMotion: () => void;
  onSeekMotion: (progress: number) => void;
  onExportVideo: () => void;
  onCycleLayout: () => void;
  onAutoArrangeLayers?: () => void;
  autoPreventOverlap?: boolean;
  onToggleAutoPreventOverlap?: () => void;
}

const FONT_OPTIONS: { id: ArabicFontFamily; label: string }[] = [
  { id: 'Cairo', label: 'Cairo — حديث قوي' },
  { id: 'Tajawal', label: 'Tajawal — ناعم متوازن' },
  { id: 'Amiri', label: 'Amiri — نسخ أصيل' },
  { id: 'Aref Ruqaa', label: 'Aref Ruqaa — خط رقعة فني' },
];

const BRAND_SWATCHES = ['#1B7F3A', '#F5B800', '#FFFFFF', '#1E2421', '#D62323', '#8C6226'];

const GRADIENT_PRESETS: { label: string; value: string }[] = [
  { label: 'بلا تدرج', value: '' },
  { label: 'زمردي عميق', value: 'linear-gradient(135deg, #0E2417 0%, #1B7F3A 100%)' },
  { label: 'ذهبي ملكي', value: 'linear-gradient(135deg, #8C6226 0%, #F5B800 100%)' },
  { label: 'قرمزي فاخر', value: 'linear-gradient(135deg, #7F1D1D 0%, #D62323 100%)' },
  { label: 'زجاجي داكن', value: 'linear-gradient(135deg, rgba(16,24,20,0.88) 0%, rgba(27,127,58,0.55) 100%)' },
];

export const LeftPanel: React.FC<LeftPanelProps> = ({
  design,
  selectedLayer,
  isLogoLocked,
  isSaving,
  isExporting,
  isPlayingMotion,
  motionProgress,
  isVideoExporting,
  videoProgress,
  videoError,
  aiAvailable = false,
  wordRules = [],
  activeInspectorTab,
  onChangeInspectorTab,
  onSelectLayer,
  onToggleLogoLock,
  onUpdateDesign,
  onSaveDesign,
  onSaveCustomTemplate,
  onExportImage,
  onTogglePlayMotion,
  onSeekMotion,
  onExportVideo,
  onCycleLayout,
  onAutoArrangeLayers,
  autoPreventOverlap = true,
  onToggleAutoPreventOverlap,
}) => {
  const [localTab, setLocalTab] = useState<'layers' | 'properties' | 'fx'>('layers');
  const currentTab = activeInspectorTab ?? localTab;
  const setTab = (tab: 'layers' | 'properties' | 'fx') => {
    setLocalTab(tab);
    onChangeInspectorTab?.(tab);
  };

  const [draggedLayerId, setDraggedLayerId] = useState<string | null>(null);
  const [showShapePicker, setShowShapePicker] = useState(false);
  const customImgInputRef = useRef<HTMLInputElement>(null);

  const ratio = ASPECT_RATIOS[design.aspectRatio];
  const orderedIdsBottomToTop = useMemo(() => getOrderedLayerIds(design), [design]);
  // Photoshop shows highest z-index layer at TOP of list
  const layersTopToBottom = useMemo(
    () => [...orderedIdsBottomToTop].reverse(),
    [orderedIdsBottomToTop]
  );

  const isLayerVisible = (id: string): boolean => {
    if (isCustomLayerId(id)) {
      return design.customLayers?.find((c) => c.id === id)?.visible ?? true;
    }
    switch (id as LayerKey) {
      case 'headline':
        return design.headline.visible;
      case 'subheadline':
        return design.subheadline.visible;
      case 'body':
        return design.body.visible;
      case 'featureStrip':
        return design.featureStrip.visible;
      case 'weightBadge':
        return design.weightBadge.visible;
      case 'productImage':
        return design.product.visible && design.product.presetId !== 'none';
      case 'groomPhoto':
        return Boolean(design.groomPhoto?.visible);
      case 'logoBlock':
        return design.brand.logoVisible;
      case 'tollFreeBadge':
        return design.brand.tollFreeVisible;
      case 'socialBlock':
        return design.brand.socialVisible;
    }
  };

  const getLayerLabel = (id: string): string => {
    if (isCustomLayerId(id)) {
      return design.customLayers?.find((c) => c.id === id)?.name || 'عنصر مخصص';
    }
    return BUILTIN_LAYER_LABELS[id as LayerKey] || id;
  };

  const getLayerIcon = (id: string) => {
    if (isCustomLayerId(id)) {
      const cl = design.customLayers?.find((c) => c.id === id);
      if (cl?.kind === 'text') return <Type className="w-3.5 h-3.5 text-[#38BDF8]" />;
      if (cl?.kind === 'shape') return <Shapes className="w-3.5 h-3.5 text-[#F5B800]" />;
      return <ImageIcon className="w-3.5 h-3.5 text-[#22C55E]" />;
    }
    if (id === 'headline' || id === 'subheadline' || id === 'body') {
      return <Type className="w-3.5 h-3.5 text-[#38BDF8]" />;
    }
    if (id === 'logoBlock') {
      return <Shield className="w-3.5 h-3.5 text-[#1B7F3A]" />;
    }
    if (id === 'productImage' || id === 'groomPhoto') {
      return <ImageIcon className="w-3.5 h-3.5 text-[#22C55E]" />;
    }
    return <Shapes className="w-3.5 h-3.5 text-[#9BA8A0]" />;
  };

  const toggleLayerVisibility = (id: string) => {
    if (isCustomLayerId(id)) {
      onUpdateDesign((prev) => ({
        ...prev,
        customLayers: (prev.customLayers || []).map((cl) =>
          cl.id === id ? { ...cl, visible: !cl.visible } : cl
        ),
      }));
      return;
    }

    onUpdateDesign((prev) => {
      switch (id as LayerKey) {
        case 'headline':
          return { ...prev, headline: { ...prev.headline, visible: !prev.headline.visible } };
        case 'subheadline':
          return {
            ...prev,
            subheadline: { ...prev.subheadline, visible: !prev.subheadline.visible },
          };
        case 'body':
          return { ...prev, body: { ...prev.body, visible: !prev.body.visible } };
        case 'featureStrip':
          return {
            ...prev,
            featureStrip: { ...prev.featureStrip, visible: !prev.featureStrip.visible },
          };
        case 'weightBadge':
          return {
            ...prev,
            weightBadge: { ...prev.weightBadge, visible: !prev.weightBadge.visible },
          };
        case 'productImage':
          return {
            ...prev,
            product: {
              ...prev.product,
              visible: !prev.product.visible,
              presetId: prev.product.presetId === 'none' ? 'chicken-bag' : prev.product.presetId,
            },
          };
        case 'groomPhoto':
          return {
            ...prev,
            groomPhoto: {
              visible: !(prev.groomPhoto?.visible ?? true),
              url: prev.groomPhoto?.url ?? null,
              frameShape: prev.groomPhoto?.frameShape ?? 'arch',
              x: prev.groomPhoto?.x ?? 410,
              y: prev.groomPhoto?.y ?? 115,
              size: prev.groomPhoto?.size ?? 260,
              zoom: prev.groomPhoto?.zoom ?? 1,
              panX: prev.groomPhoto?.panX ?? 0,
              panY: prev.groomPhoto?.panY ?? 0,
              vignette: prev.groomPhoto?.vignette ?? true,
            },
          };
        case 'logoBlock':
          return { ...prev, brand: { ...prev.brand, logoVisible: !prev.brand.logoVisible } };
        case 'tollFreeBadge':
          return {
            ...prev,
            brand: { ...prev.brand, tollFreeVisible: !prev.brand.tollFreeVisible },
          };
        case 'socialBlock':
          return { ...prev, brand: { ...prev.brand, socialVisible: !prev.brand.socialVisible } };
      }
    });
  };

  const handleAddTextLayer = () => {
    const baseLayer = createCustomTextLayer(design, 'نص إعلاني حر');
    onUpdateDesign((prev) => {
      const slot = findFreeSlotForNewLayer(prev, baseLayer.width, baseLayer.height, isLogoLocked);
      const positioned = { ...baseLayer, x: slot.x, y: slot.y };
      return {
        ...prev,
        customLayers: [...(prev.customLayers || []), positioned],
        layerOrder: [...getOrderedLayerIds(prev), positioned.id],
      };
    });
    onSelectLayer(baseLayer.id);
    setTab('properties');
  };

  const handleAddShapeLayer = (variant: ShapeVariant) => {
    const baseLayer = createCustomShapeLayer(design, variant);
    onUpdateDesign((prev) => {
      const slot = findFreeSlotForNewLayer(prev, baseLayer.width, baseLayer.height, isLogoLocked);
      const positioned = { ...baseLayer, x: slot.x, y: slot.y };
      return {
        ...prev,
        customLayers: [...(prev.customLayers || []), positioned],
        layerOrder: [...getOrderedLayerIds(prev), positioned.id],
      };
    });
    onSelectLayer(baseLayer.id);
    setShowShapePicker(false);
    setTab('properties');
  };

  const handleAddImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const baseLayer = createCustomImageLayer(
        design,
        dataUrl,
        file.name.replace(/\.[^.]+$/, '') || 'صورة مضافة'
      );
      onUpdateDesign((prev) => {
        const slot = findFreeSlotForNewLayer(prev, baseLayer.width, baseLayer.height, isLogoLocked);
        const positioned = { ...baseLayer, x: slot.x, y: slot.y };
        return {
          ...prev,
          customLayers: [...(prev.customLayers || []), positioned],
          layerOrder: [...getOrderedLayerIds(prev), positioned.id],
        };
      });
      onSelectLayer(baseLayer.id);
      setTab('properties');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDuplicateSelected = (layerId: AnyLayerId) => {
    let createdId: `custom_${string}` | null = null;
    onUpdateDesign((prev) => {
      const res = duplicateLayerInDesign(prev, layerId);
      createdId = res.newLayerId;
      return res.nextDesign;
    });
    if (createdId) {
      onSelectLayer(createdId);
    }
  };

  const handleDeleteCustomLayer = (layerId: `custom_${string}`) => {
    onUpdateDesign((prev) => deleteCustomLayerFromDesign(prev, layerId));
    if (selectedLayer === layerId) {
      onSelectLayer('headline');
    }
  };

  const updateCustomLayer = (
    layerId: `custom_${string}`,
    patch: Partial<CustomCanvasLayer>
  ) => {
    onUpdateDesign((prev) => ({
      ...prev,
      customLayers: (prev.customLayers || []).map((cl) =>
        cl.id === layerId ? { ...cl, ...patch } : cl
      ),
    }));
  };

  const updateTextLayer = (
    key: 'headline' | 'subheadline' | 'body',
    patch: Partial<TextLayerConfig>
  ) => {
    onUpdateDesign((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  };

  const applyFilterPreset = (preset: FilterPreset) => {
    const presets: Record<
      FilterPreset,
      { brightness: number; contrast: number; saturate: number }
    > = {
      natural: { brightness: 100, contrast: 100, saturate: 100 },
      'warm-gold': { brightness: 104, contrast: 103, saturate: 112 },
      'fresh-crisp': { brightness: 106, contrast: 105, saturate: 108 },
      'studio-dark': { brightness: 94, contrast: 112, saturate: 104 },
    };
    onUpdateDesign((prev) => ({
      ...prev,
      background: {
        ...prev.background,
        filterPreset: preset,
        ...presets[preset],
      },
    }));
  };

  const selectedMeta =
    selectedLayer && selectedLayer !== 'background'
      ? getLayerTransformMeta(design, selectedLayer)
      : null;

  const selectedCustomLayer = isCustomLayerId(selectedLayer)
    ? design.customLayers?.find((c) => c.id === selectedLayer) || null
    : null;

  const activeTextLayer =
    selectedLayer === 'headline' || selectedLayer === 'subheadline' || selectedLayer === 'body'
      ? design[selectedLayer]
      : null;

  const motionConfig = design.motion ?? getRecommendedMotionForMode(design.mode);
  const codecSupport = useMemo(() => getSupportedVideoCodec(), []);

  const updateMotion = (patch: Partial<typeof motionConfig>) => {
    onUpdateDesign((prev) => {
      const base = prev.motion ?? getRecommendedMotionForMode(prev.mode);
      return {
        ...prev,
        motion: { ...base, ...patch },
      };
    });
  };

  const getLayerXY = (id: AnyLayerId): { x: number; y: number; width: number; height: number } => {
    if (isCustomLayerId(id)) {
      const c = design.customLayers?.find((cl) => cl.id === id);
      return { x: c?.x ?? 0, y: c?.y ?? 0, width: c?.width ?? 300, height: c?.height ?? 140 };
    }
    switch (id) {
      case 'headline':
        return { x: design.headline.x, y: design.headline.y, width: design.headline.width, height: 110 };
      case 'subheadline':
        return { x: design.subheadline.x, y: design.subheadline.y, width: design.subheadline.width, height: 80 };
      case 'body':
        return { x: design.body.x, y: design.body.y, width: design.body.width, height: 140 };
      case 'featureStrip':
        return { x: design.featureStrip.x, y: design.featureStrip.y, width: design.featureStrip.width, height: 64 };
      case 'weightBadge':
        return { x: design.weightBadge.x, y: design.weightBadge.y, width: 120, height: 120 };
      case 'productImage':
        return { x: design.product.x, y: design.product.y, width: Math.round(400 * design.product.scale), height: Math.round(400 * design.product.scale) };
      case 'groomPhoto':
        return { x: design.groomPhoto?.x ?? 410, y: design.groomPhoto?.y ?? 115, width: design.groomPhoto?.size ?? 260, height: design.groomPhoto?.size ?? 260 };
      case 'logoBlock':
        return { x: design.brand.logoX, y: design.brand.logoY, width: Math.round(390 * design.brand.logoScale), height: Math.round(100 * design.brand.logoScale) };
      case 'tollFreeBadge':
        return { x: design.brand.tollFreeX, y: design.brand.tollFreeY, width: Math.round(215 * design.brand.tollFreeScale), height: Math.round(84 * design.brand.tollFreeScale) };
      case 'socialBlock':
        return { x: design.brand.socialX, y: design.brand.socialY, width: Math.round(255 * design.brand.socialScale), height: Math.round(110 * design.brand.socialScale) };
      default:
        return { x: 0, y: 0, width: ratio.width, height: ratio.height };
    }
  };

  const setLayerXY = (id: AnyLayerId, x: number, y: number) => {
    if (isCustomLayerId(id)) {
      updateCustomLayer(id, { x, y });
      return;
    }
    onUpdateDesign((prev) => {
      switch (id) {
        case 'headline':
          return { ...prev, headline: { ...prev.headline, x, y } };
        case 'subheadline':
          return { ...prev, subheadline: { ...prev.subheadline, x, y } };
        case 'body':
          return { ...prev, body: { ...prev.body, x, y } };
        case 'featureStrip':
          return { ...prev, featureStrip: { ...prev.featureStrip, x, y } };
        case 'weightBadge':
          return { ...prev, weightBadge: { ...prev.weightBadge, x, y } };
        case 'productImage':
          return { ...prev, product: { ...prev.product, x, y } };
        case 'groomPhoto':
          return {
            ...prev,
            groomPhoto: prev.groomPhoto ? { ...prev.groomPhoto, x, y } : undefined,
          };
        case 'logoBlock':
          return { ...prev, brand: { ...prev.brand, logoX: x, logoY: y } };
        case 'tollFreeBadge':
          return { ...prev, brand: { ...prev.brand, tollFreeX: x, tollFreeY: y } };
        case 'socialBlock':
          return { ...prev, brand: { ...prev.brand, socialX: x, socialY: y } };
        default:
          return prev;
      }
    });
  };

  const selectedLocked =
    selectedLayer === 'logoBlock'
      ? Boolean(selectedMeta?.locked || isLogoLocked)
      : Boolean(selectedMeta?.locked);

  return (
    <aside className="w-full shrink-0 bg-white dark:bg-[#181C1A] text-[#1E2421] dark:text-[#E8EFEA] flex flex-col h-full overflow-hidden">
      {/* Photoshop-style Studio Inspector Tabs */}
      <div className="grid grid-cols-3 border-b border-[#E2E8E4] dark:border-[#2A312D] bg-[#F8FAF8] dark:bg-[#141716] text-[11px] font-bold shrink-0">
        <button
          type="button"
          onClick={() => setTab('layers')}
          className={`flex items-center justify-center gap-1.5 py-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            currentTab === 'layers'
              ? 'border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80] bg-white dark:bg-[#181C1A]'
              : 'border-transparent text-[#5F6D64] dark:text-[#8E9B93] hover:text-[#1E2421] dark:hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>الطبقات</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('properties')}
          className={`flex items-center justify-center gap-1.5 py-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            currentTab === 'properties'
              ? 'border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80] bg-white dark:bg-[#181C1A]'
              : 'border-transparent text-[#5F6D64] dark:text-[#8E9B93] hover:text-[#1E2421] dark:hover:text-white'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>الخصائص</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('fx')}
          className={`flex items-center justify-center gap-1.5 py-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            currentTab === 'fx'
              ? 'border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80] bg-white dark:bg-[#181C1A]'
              : 'border-transparent text-[#5F6D64] dark:text-[#8E9B93] hover:text-[#1E2421] dark:hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>الفلاتر والحركة</span>
        </button>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* TAB 1: PHOTOSHOP LAYERS PANEL */}
        {currentTab === 'layers' && (
          <>
            {/* Photoshop Blend Mode + Opacity Top Strip */}
            {selectedLayer && selectedLayer !== 'background' && selectedMeta && (
              <div className="p-2.5 rounded-xl bg-[#F4F7F5] dark:bg-[#202622] border border-[#E2E8E4] dark:border-[#2E3631] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <select
                    disabled={selectedLayer === 'logoBlock'}
                    value={selectedMeta.blendMode}
                    onChange={(e) =>
                      onUpdateDesign((prev) =>
                        updateLayerTransformMeta(prev, selectedLayer, {
                          blendMode: e.target.value as BlendMode,
                        })
                      )
                    }
                    className="flex-1 min-w-0 px-2 py-1 text-[11px] font-bold rounded-lg border border-[#DCE3DE] dark:border-[#343E38] bg-white dark:bg-[#181C1A] text-[#1E2421] dark:text-[#E8EFEA] disabled:opacity-50"
                  >
                    {BLEND_MODE_OPTIONS.map((bm) => (
                      <option key={bm.id} value={bm.id}>
                        {bm.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1 text-[11px] font-bold tabular-nums shrink-0">
                    <span className="text-[#5F6D64] dark:text-[#8E9B93]">شفافية</span>
                    <span>{selectedMeta.opacity}%</span>
                  </div>
                </div>

                <input
                  type="range"
                  min={5}
                  max={100}
                  disabled={selectedLayer === 'logoBlock'}
                  value={selectedMeta.opacity}
                  onChange={(e) =>
                    onUpdateDesign((prev) =>
                      updateLayerTransformMeta(prev, selectedLayer, {
                        opacity: Number(e.target.value),
                      })
                    )
                  }
                  className="w-full accent-[#1B7F3A] disabled:opacity-50"
                />
              </div>
            )}

            {/* Add New Elements Toolbar */}
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={handleAddTextLayer}
                  className="py-2 px-2 rounded-lg bg-[#F3FBF5] dark:bg-[#1E2B23] border border-[#CBE6D2] dark:border-[#2C4735] text-[#1B7F3A] dark:text-[#4ADE80] text-[11px] font-bold hover:opacity-90 cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>نص حر</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowShapePicker((v) => !v)}
                  className={`py-2 px-2 rounded-lg border text-[11px] font-bold cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                    showShapePicker
                      ? 'bg-[#F5B800] text-[#141716] border-[#F5B800]'
                      : 'bg-[#FAF7EB] dark:bg-[#2A2518] border-[#E6D6B8] dark:border-[#4A3F21] text-[#8C6226] dark:text-[#F5B800]'
                  }`}
                >
                  <Shapes className="w-3.5 h-3.5" />
                  <span>أشكال</span>
                </button>
                <button
                  type="button"
                  onClick={() => customImgInputRef.current?.click()}
                  className="py-2 px-2 rounded-lg bg-[#F4F7F5] dark:bg-[#222825] border border-[#DCE3DE] dark:border-[#343E38] text-[#1E2421] dark:text-[#E8EFEA] text-[11px] font-bold hover:opacity-90 cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>صورة</span>
                </button>
                <input
                  ref={customImgInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAddImageFile}
                />
              </div>

              {showShapePicker && (
                <div className="p-2 rounded-xl bg-[#F4F7F5] dark:bg-[#202622] border border-[#DCE3DE] dark:border-[#343E38] grid grid-cols-2 gap-1.5">
                  {SHAPE_PRESETS.map((sp) => (
                    <button
                      key={sp.variant}
                      type="button"
                      onClick={() => handleAddShapeLayer(sp.variant)}
                      className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#181C1A] border border-[#E2E8E4] dark:border-[#2E3631] text-[11px] font-bold text-right hover:border-[#1B7F3A] cursor-pointer flex items-center gap-1.5"
                    >
                      <span
                        className="w-3 h-3 rounded-xs shrink-0 border border-black/15"
                        style={{
                          backgroundColor:
                            sp.fillColor === 'transparent' ? sp.borderColor : sp.fillColor,
                        }}
                      />
                      <span className="truncate">{sp.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Smart Auto-Arrange & Anti-Overlap Controls */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (onAutoArrangeLayers) {
                    onAutoArrangeLayers();
                  } else {
                    onUpdateDesign((prev) => autoArrangeDesignLayers(prev, { isLogoLocked }));
                  }
                }}
                className="py-2 px-2.5 rounded-lg bg-[#1B7F3A] text-white text-[11px] font-extrabold hover:bg-[#15642D] cursor-pointer flex items-center justify-center gap-1.5 shadow-xs whitespace-nowrap"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#F5B800]" />
                <span>ترتيب تلقائي</span>
              </button>
              <button
                type="button"
                onClick={onToggleAutoPreventOverlap}
                title="عند التفعيل، تبتعد الطبقات تلقائياً عند السحب أو تغيير الحجم لمنع التراكب"
                className={`py-2 px-2.5 rounded-lg border text-[11px] font-bold cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                  autoPreventOverlap
                    ? 'bg-[#E9F6EE] dark:bg-[#1E3326] border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80]'
                    : 'bg-[#F4F7F5] dark:bg-[#222825] border-[#DCE3DE] dark:border-[#343E38] text-[#5F6D64] dark:text-[#9BA8A0]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{autoPreventOverlap ? 'منع التراكب: مفعّل' : 'منع التراكب: متوقف'}</span>
              </button>
            </div>

            {/* Reorderable Layer Stack */}
            <section className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[#5F6D64] dark:text-[#8E9B93]">
                <span className="font-bold text-[#1E2421] dark:text-[#E8EFEA]">
                  مكدس الطبقات (الأعلى أولاً)
                </span>
                <span>اسحب لإعادة الترتيب</span>
              </div>

              <div className="border border-[#E2E8E4] dark:border-[#2E3631] rounded-xl divide-y divide-[#EEF2EF] dark:divide-[#262D29] overflow-hidden">
                {layersTopToBottom.map((layerId) => {
                  const selected = selectedLayer === layerId;
                  const visible = isLayerVisible(layerId);
                  const meta = getLayerTransformMeta(design, layerId as AnyLayerId);
                  const locked =
                    layerId === 'logoBlock' ? Boolean(meta.locked || isLogoLocked) : meta.locked;
                  const isCustom = isCustomLayerId(layerId);

                  return (
                    <div
                      key={layerId}
                      draggable
                      onDragStart={() => setDraggedLayerId(layerId)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (draggedLayerId && draggedLayerId !== layerId) {
                          onUpdateDesign((prev) =>
                            reorderLayerStack(prev, draggedLayerId, layerId)
                          );
                        }
                        setDraggedLayerId(null);
                      }}
                      className={`flex items-center justify-between px-2 py-2 text-xs transition-colors ${
                        selected
                          ? 'bg-[#E9F6EE] dark:bg-[#1E3326] text-[#1B7F3A] dark:text-[#4ADE80] font-bold'
                          : 'bg-white dark:bg-[#181C1A] text-[#1E2421] dark:text-[#DCE5DF] hover:bg-[#F7FAF8] dark:hover:bg-[#1E2320]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 flex-1 min-w-0">
                        <GripVertical className="w-3.5 h-3.5 opacity-35 shrink-0 cursor-grab" />
                        <span className="shrink-0">{getLayerIcon(layerId)}</span>
                        <button
                          type="button"
                          onClick={() => onSelectLayer(layerId as AnyLayerId)}
                          className="flex-1 text-right truncate cursor-pointer"
                        >
                          {getLayerLabel(layerId)}
                        </button>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        {selected && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateDesign((prev) => moveLayerInStack(prev, layerId, 'up'))
                              }
                              title="تقديم للأمام"
                              className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateDesign((prev) => moveLayerInStack(prev, layerId, 'down'))
                              }
                              title="إرجاع للخلف"
                              className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </>
                        )}

                        {layerId !== 'logoBlock' &&
                          (isCustom ||
                            layerId === 'headline' ||
                            layerId === 'subheadline' ||
                            layerId === 'body') && (
                            <button
                              type="button"
                              onClick={() => handleDuplicateSelected(layerId as AnyLayerId)}
                              title="تكرار الطبقة"
                              className="p-1 rounded text-[#64736A] dark:text-[#8E9B93] hover:text-[#1E2421] dark:hover:text-white cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          )}

                        {layerId === 'logoBlock' ? (
                          <button
                            type="button"
                            onClick={onToggleLogoLock}
                            title={
                              isLogoLocked
                                ? 'الشعار مقفل ومحمي عبر القوالب'
                                : 'فتح قفل تحريك الشعار (الصورة تبقى محمية)'
                            }
                            className={`p-1 rounded cursor-pointer ${
                              isLogoLocked
                                ? 'text-[#F5B800]'
                                : 'text-[#64736A] dark:text-[#8E9B93]'
                            }`}
                          >
                            {isLogoLocked ? (
                              <Lock className="w-3.5 h-3.5" />
                            ) : (
                              <Unlock className="w-3.5 h-3.5 opacity-60" />
                            )}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateDesign((prev) =>
                                updateLayerTransformMeta(prev, layerId as AnyLayerId, {
                                  locked: !locked,
                                })
                              )
                            }
                            title={locked ? 'فك قفل الطبقة' : 'قفل الطبقة'}
                            className={`p-1 rounded cursor-pointer ${
                              locked
                                ? 'text-[#F5B800]'
                                : 'text-[#64736A] dark:text-[#8E9B93] opacity-55 hover:opacity-100'
                            }`}
                          >
                            {locked ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <Unlock className="w-3 h-3" />
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleLayerVisibility(layerId)}
                          title={visible ? 'إخفاء' : 'إظهار'}
                          className="p-1 rounded text-[#64736A] dark:text-[#8E9B93] hover:text-[#1E2421] dark:hover:text-white cursor-pointer"
                        >
                          {visible ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 opacity-45" />
                          )}
                        </button>

                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomLayer(layerId)}
                            title="حذف الطبقة"
                            className="p-1 rounded text-[#DC2626] hover:bg-red-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Background Base Layer */}
                <button
                  type="button"
                  onClick={() => {
                    onSelectLayer('background');
                    setTab('properties');
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs cursor-pointer ${
                    selectedLayer === 'background'
                      ? 'bg-[#E9F6EE] dark:bg-[#1E3326] text-[#1B7F3A] dark:text-[#4ADE80] font-bold'
                      : 'bg-[#FAFBF9] dark:bg-[#141716] text-[#5F6D64] dark:text-[#8E9B93]'
                  }`}
                >
                  <span>خلفية التصميم (Background)</span>
                  <Lock className="w-3 h-3 opacity-55" />
                </button>
              </div>
            </section>
          </>
        )}

        {/* TAB 2: CONTEXTUAL PROPERTIES INSPECTOR */}
        {currentTab === 'properties' && (
          <div className="space-y-4">
            {!selectedLayer && (
              <div className="p-4 rounded-xl border border-dashed border-[#DCE3DE] dark:border-[#2E3631] text-center space-y-2">
                <p className="text-xs font-bold text-[#5F6D64] dark:text-[#8E9B93]">
                  اختر أي عنصر على لوحة التصميم أو من قائمة الطبقات لتعديل خصائصه.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('layers')}
                  className="px-3 py-1.5 rounded-lg bg-[#1B7F3A] text-white text-xs font-bold cursor-pointer"
                >
                  عرض لوحة الطبقات
                </button>
              </div>
            )}

            {/* Common Transform Coordinates (X, Y, Rotation, Alignment) */}
            {selectedLayer && selectedLayer !== 'background' && selectedMeta && (() => {
              const xy = getLayerXY(selectedLayer);
              return (
                <section className="p-2.5 rounded-xl bg-[#F4F7F5] dark:bg-[#202622] border border-[#E2E8E4] dark:border-[#2E3631] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#1B7F3A] dark:text-[#4ADE80] truncate">
                      {getLayerLabel(selectedLayer)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={selectedLocked}
                        onClick={() =>
                          setLayerXY(
                            selectedLayer,
                            Math.round((ratio.width - xy.width) / 2),
                            xy.y
                          )
                        }
                        title="توسيط أفقي"
                        className="p-1 rounded bg-white dark:bg-[#181C1A] border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer disabled:opacity-40"
                      >
                        <AlignHorizontalJustifyCenter className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={selectedLocked}
                        onClick={() =>
                          setLayerXY(
                            selectedLayer,
                            xy.x,
                            Math.round((ratio.height - xy.height) / 2)
                          )
                        }
                        title="توسيط عمودي"
                        className="p-1 rounded bg-white dark:bg-[#181C1A] border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer disabled:opacity-40"
                      >
                        <AlignVerticalJustifyCenter className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                    <label className="space-y-0.5">
                      <span className="text-[10px] text-[#5F6D64] dark:text-[#8E9B93]">X</span>
                      <input
                        type="number"
                        disabled={selectedLocked}
                        value={xy.x}
                        onChange={(e) => setLayerXY(selectedLayer, Number(e.target.value), xy.y)}
                        className="w-full px-2 py-1 rounded border border-[#DCE3DE] dark:border-[#343E38] bg-white dark:bg-[#181C1A] tabular-nums"
                      />
                    </label>
                    <label className="space-y-0.5">
                      <span className="text-[10px] text-[#5F6D64] dark:text-[#8E9B93]">Y</span>
                      <input
                        type="number"
                        disabled={selectedLocked}
                        value={xy.y}
                        onChange={(e) => setLayerXY(selectedLayer, xy.x, Number(e.target.value))}
                        className="w-full px-2 py-1 rounded border border-[#DCE3DE] dark:border-[#343E38] bg-white dark:bg-[#181C1A] tabular-nums"
                      />
                    </label>
                    <label className="space-y-0.5">
                      <span className="text-[10px] text-[#5F6D64] dark:text-[#8E9B93]">الدوران °</span>
                      <input
                        type="number"
                        min={-180}
                        max={180}
                        disabled={selectedLayer === 'logoBlock' || selectedLocked}
                        value={selectedMeta.rotation}
                        onChange={(e) =>
                          onUpdateDesign((prev) =>
                            updateLayerTransformMeta(prev, selectedLayer, {
                              rotation: Number(e.target.value),
                            })
                          )
                        }
                        className="w-full px-2 py-1 rounded border border-[#DCE3DE] dark:border-[#343E38] bg-white dark:bg-[#181C1A] tabular-nums disabled:opacity-45"
                      />
                    </label>
                  </div>
                </section>
              );
            })()}

            {/* Built-in Text Layer Inspector */}
            {activeTextLayer && (
              <section className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#5F6D64] dark:text-[#8E9B93] mb-1">
                    النص
                  </label>
                  <textarea
                    rows={2}
                    value={activeTextLayer.text}
                    onChange={(e) =>
                      updateTextLayer(activeTextLayer.id, {
                        text: applyWordRules(e.target.value, wordRules),
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#5F6D64] dark:text-[#8E9B93] mb-1">
                    نوع الخط
                  </label>
                  <select
                    value={activeTextLayer.fontFamily}
                    onChange={(e) =>
                      updateTextLayer(activeTextLayer.id, {
                        fontFamily: e.target.value as ArabicFontFamily,
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-semibold border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                  >
                    {FONT_OPTIONS.map((font) => (
                      <option key={font.id} value={font.id}>
                        {font.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5F6D64] dark:text-[#8E9B93] mb-1">
                      المحاذاة
                    </label>
                    <div className="grid grid-cols-3 border border-[#DCE3DE] dark:border-[#343E38] rounded-lg overflow-hidden">
                      {(
                        [
                          { id: 'right', icon: AlignRight },
                          { id: 'center', icon: AlignCenter },
                          { id: 'left', icon: AlignLeft },
                        ] as { id: TextAlign; icon: React.FC<{ className?: string }> }[]
                      ).map((al) => {
                        const Icon = al.icon;
                        return (
                          <button
                            key={al.id}
                            type="button"
                            onClick={() => updateTextLayer(activeTextLayer.id, { align: al.id })}
                            className={`py-1.5 flex items-center justify-center cursor-pointer ${
                              activeTextLayer.align === al.id
                                ? 'bg-[#1B7F3A] text-white'
                                : 'bg-white dark:bg-[#202622] text-[#4B5850] dark:text-[#9BA8A0]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#5F6D64] dark:text-[#8E9B93] mb-1">
                      السماكة
                    </label>
                    <select
                      value={activeTextLayer.fontWeight}
                      onChange={(e) =>
                        updateTextLayer(activeTextLayer.id, { fontWeight: Number(e.target.value) })
                      }
                      className="w-full px-2 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                    >
                      <option value={500}>متوسط</option>
                      <option value={700}>عريض</option>
                      <option value={800}>سميك</option>
                      <option value={900}>ثقيل جداً</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[11px] text-[#5F6D64] dark:text-[#8E9B93]">
                    <span>حجم الخط</span>
                    <span className="tabular-nums font-bold">{activeTextLayer.fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={150}
                    value={activeTextLayer.fontSize}
                    onChange={(e) =>
                      updateTextLayer(activeTextLayer.id, { fontSize: Number(e.target.value) })
                    }
                    className="w-full accent-[#1B7F3A]"
                  />

                  <div className="flex justify-between text-[11px] text-[#5F6D64] dark:text-[#8E9B93]">
                    <span>ارتفاع السطر</span>
                    <span className="tabular-nums font-bold">{activeTextLayer.lineHeight}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={2.2}
                    step={0.05}
                    value={activeTextLayer.lineHeight}
                    onChange={(e) =>
                      updateTextLayer(activeTextLayer.id, { lineHeight: Number(e.target.value) })
                    }
                    className="w-full accent-[#1B7F3A]"
                  />

                  <div className="flex justify-between text-[11px] text-[#5F6D64] dark:text-[#8E9B93]">
                    <span>عرض مربع النص</span>
                    <span className="tabular-nums font-bold">{activeTextLayer.width}px</span>
                  </div>
                  <input
                    type="range"
                    min={220}
                    max={980}
                    step={10}
                    value={activeTextLayer.width}
                    onChange={(e) =>
                      updateTextLayer(activeTextLayer.id, { width: Number(e.target.value) })
                    }
                    className="w-full accent-[#1B7F3A]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-[#5F6D64] dark:text-[#8E9B93]">
                    لون النص
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={activeTextLayer.color}
                      onChange={(e) =>
                        updateTextLayer(activeTextLayer.id, { color: e.target.value })
                      }
                      className="w-8 h-8 rounded cursor-pointer border border-[#DCE3DE] dark:border-[#343E38]"
                    />
                    {BRAND_SWATCHES.map((swatch) => (
                      <button
                        key={swatch}
                        type="button"
                        onClick={() => updateTextLayer(activeTextLayer.id, { color: swatch })}
                        style={{ backgroundColor: swatch }}
                        className={`w-6 h-6 rounded-full border cursor-pointer ${
                          activeTextLayer.color.toLowerCase() === swatch.toLowerCase()
                            ? 'ring-2 ring-[#1B7F3A] ring-offset-1 border-[#1B7F3A]'
                            : 'border-black/20 dark:border-white/20'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="flex items-center justify-between text-xs cursor-pointer">
                    <span>ظل النص (Drop Shadow)</span>
                    <input
                      type="checkbox"
                      checked={activeTextLayer.shadowEnabled}
                      onChange={(e) =>
                        updateTextLayer(activeTextLayer.id, { shadowEnabled: e.target.checked })
                      }
                      className="accent-[#1B7F3A]"
                    />
                  </label>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[#5F6D64] dark:text-[#8E9B93]">
                      <span>تحديد الحواف (Stroke)</span>
                      <span className="tabular-nums">{activeTextLayer.strokeWidth}px</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={0}
                        max={6}
                        step={0.5}
                        value={activeTextLayer.strokeWidth}
                        onChange={(e) =>
                          updateTextLayer(activeTextLayer.id, {
                            strokeWidth: Number(e.target.value),
                          })
                        }
                        className="flex-1 accent-[#1B7F3A]"
                      />
                      <input
                        type="color"
                        value={activeTextLayer.strokeColor}
                        onChange={(e) =>
                          updateTextLayer(activeTextLayer.id, { strokeColor: e.target.value })
                        }
                        className="w-7 h-7 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                      />
                    </div>
                  </div>

                  <label className="flex items-center justify-between text-xs cursor-pointer">
                    <span>بطاقة خلفية للنص</span>
                    <input
                      type="checkbox"
                      checked={activeTextLayer.backdropEnabled}
                      onChange={(e) =>
                        updateTextLayer(activeTextLayer.id, {
                          backdropEnabled: e.target.checked,
                          backdropOpacity: e.target.checked
                            ? activeTextLayer.backdropOpacity || 70
                            : 0,
                        })
                      }
                      className="accent-[#1B7F3A]"
                    />
                  </label>
                  {activeTextLayer.backdropEnabled && (
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={15}
                        max={95}
                        value={activeTextLayer.backdropOpacity}
                        onChange={(e) =>
                          updateTextLayer(activeTextLayer.id, {
                            backdropOpacity: Number(e.target.value),
                          })
                        }
                        className="flex-1 accent-[#1B7F3A]"
                      />
                      <input
                        type="color"
                        value={activeTextLayer.backdropColor}
                        onChange={(e) =>
                          updateTextLayer(activeTextLayer.id, { backdropColor: e.target.value })
                        }
                        className="w-7 h-7 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Custom Text Layer Inspector */}
            {selectedCustomLayer?.kind === 'text' && (
              <section className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#5F6D64] dark:text-[#8E9B93] mb-1">
                    محتوى النص الحر
                  </label>
                  <textarea
                    rows={3}
                    value={selectedCustomLayer.text || ''}
                    onChange={(e) => {
                      const clean = applyWordRules(e.target.value, wordRules);
                      updateCustomLayer(selectedCustomLayer.id, {
                        text: clean,
                        name: `نص: ${clean.slice(0, 14) || 'فارغ'}`,
                      });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#5F6D64] dark:text-[#8E9B93] mb-1">
                    نوع الخط
                  </label>
                  <select
                    value={selectedCustomLayer.fontFamily || 'Cairo'}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        fontFamily: e.target.value as ArabicFontFamily,
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                  >
                    {FONT_OPTIONS.map((font) => (
                      <option key={font.id} value={font.id}>
                        {font.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="grid grid-cols-3 border border-[#DCE3DE] dark:border-[#343E38] rounded-lg overflow-hidden">
                    {(['right', 'center', 'left'] as TextAlign[]).map((al) => (
                      <button
                        key={al}
                        type="button"
                        onClick={() => updateCustomLayer(selectedCustomLayer.id, { align: al })}
                        className={`py-1.5 flex items-center justify-center cursor-pointer ${
                          (selectedCustomLayer.align || 'center') === al
                            ? 'bg-[#1B7F3A] text-white'
                            : 'bg-white dark:bg-[#202622]'
                        }`}
                      >
                        {al === 'right' ? (
                          <AlignRight className="w-3.5 h-3.5" />
                        ) : al === 'center' ? (
                          <AlignCenter className="w-3.5 h-3.5" />
                        ) : (
                          <AlignLeft className="w-3.5 h-3.5" />
                        )}
                      </button>
                    ))}
                  </div>
                  <select
                    value={selectedCustomLayer.fontWeight ?? 800}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        fontWeight: Number(e.target.value),
                      })
                    }
                    className="px-2 py-1 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                  >
                    <option value={500}>متوسط</option>
                    <option value={700}>عريض</option>
                    <option value={800}>سميك</option>
                    <option value={900}>ثقيل جداً</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[11px]">
                    <span>حجم الخط</span>
                    <span className="tabular-nums font-bold">
                      {selectedCustomLayer.fontSize ?? 48}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={18}
                    max={150}
                    value={selectedCustomLayer.fontSize ?? 48}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        fontSize: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#1B7F3A]"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={selectedCustomLayer.color || '#FFFFFF'}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, { color: e.target.value })
                    }
                    className="w-8 h-8 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                  />
                  {BRAND_SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => updateCustomLayer(selectedCustomLayer.id, { color: swatch })}
                      style={{ backgroundColor: swatch }}
                      className="w-6 h-6 rounded-full border border-black/20 dark:border-white/20 cursor-pointer"
                    />
                  ))}
                </div>

                <label className="flex items-center justify-between text-xs cursor-pointer">
                  <span>خلفية / كبسولة للنص</span>
                  <input
                    type="checkbox"
                    checked={Boolean(selectedCustomLayer.backdropEnabled)}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        backdropEnabled: e.target.checked,
                      })
                    }
                    className="accent-[#1B7F3A]"
                  />
                </label>
                {selectedCustomLayer.backdropEnabled && (
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={15}
                      max={100}
                      value={selectedCustomLayer.backdropOpacity ?? 80}
                      onChange={(e) =>
                        updateCustomLayer(selectedCustomLayer.id, {
                          backdropOpacity: Number(e.target.value),
                        })
                      }
                      className="flex-1 accent-[#1B7F3A]"
                    />
                    <input
                      type="color"
                      value={selectedCustomLayer.backdropColor || '#1B7F3A'}
                      onChange={(e) =>
                        updateCustomLayer(selectedCustomLayer.id, {
                          backdropColor: e.target.value,
                        })
                      }
                      className="w-7 h-7 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                    />
                  </div>
                )}
              </section>
            )}

            {/* Custom Shape Layer Inspector */}
            {selectedCustomLayer?.kind === 'shape' && (
              <section className="space-y-3">
                <div className="grid grid-cols-2 gap-1.5">
                  {SHAPE_PRESETS.map((sp) => (
                    <button
                      key={sp.variant}
                      type="button"
                      onClick={() =>
                        updateCustomLayer(selectedCustomLayer.id, { shapeVariant: sp.variant })
                      }
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        selectedCustomLayer.shapeVariant === sp.variant
                          ? 'bg-[#1B7F3A] text-white border-[#1B7F3A]'
                          : 'bg-white dark:bg-[#202622] border-[#DCE3DE] dark:border-[#343E38]'
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs">لون التعبئة</label>
                  <input
                    type="color"
                    value={
                      selectedCustomLayer.fillColor === 'transparent'
                        ? '#1B7F3A'
                        : selectedCustomLayer.fillColor || '#1B7F3A'
                    }
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        fillColor: e.target.value,
                        fillGradient: '',
                      })
                    }
                    className="w-8 h-8 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                  />
                  <label className="text-xs">لون الإطار</label>
                  <input
                    type="color"
                    value={selectedCustomLayer.borderColor || '#FFFFFF'}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, { borderColor: e.target.value })
                    }
                    className="w-8 h-8 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[11px] mb-1">تدرج لوني سريع</label>
                  <select
                    value={selectedCustomLayer.fillGradient || ''}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, { fillGradient: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                  >
                    {GRADIENT_PRESETS.map((gp) => (
                      <option key={gp.label} value={gp.value}>
                        {gp.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span>استدارة الحواف</span>
                    <span className="tabular-nums">{selectedCustomLayer.borderRadius ?? 24}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={140}
                    value={selectedCustomLayer.borderRadius ?? 24}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        borderRadius: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#1B7F3A]"
                  />

                  <div className="flex justify-between text-[11px]">
                    <span>سماكة الإطار</span>
                    <span className="tabular-nums">{selectedCustomLayer.borderWidth ?? 0}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={selectedCustomLayer.borderWidth ?? 0}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        borderWidth: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#1B7F3A]"
                  />
                </div>

                <label className="flex items-center justify-between text-xs cursor-pointer">
                  <span>ظل مجسم للشكل</span>
                  <input
                    type="checkbox"
                    checked={Boolean(selectedCustomLayer.shadow)}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, { shadow: e.target.checked })
                    }
                    className="accent-[#1B7F3A]"
                  />
                </label>
              </section>
            )}

            {/* Custom Image Layer Inspector */}
            {selectedCustomLayer?.kind === 'image' && (
              <section className="space-y-3">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        flipX: !selectedCustomLayer.flipX,
                      })
                    }
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold border cursor-pointer flex items-center justify-center gap-1 ${
                      selectedCustomLayer.flipX
                        ? 'bg-[#1B7F3A] text-white border-[#1B7F3A]'
                        : 'bg-white dark:bg-[#202622] border-[#DCE3DE] dark:border-[#343E38]'
                    }`}
                  >
                    <FlipHorizontal className="w-3.5 h-3.5" />
                    <span>قلب أفقي</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        flipY: !selectedCustomLayer.flipY,
                      })
                    }
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold border cursor-pointer flex items-center justify-center gap-1 ${
                      selectedCustomLayer.flipY
                        ? 'bg-[#1B7F3A] text-white border-[#1B7F3A]'
                        : 'bg-white dark:bg-[#202622] border-[#DCE3DE] dark:border-[#343E38]'
                    }`}
                  >
                    <FlipVertical className="w-3.5 h-3.5" />
                    <span>قلب عمودي</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span>استدارة / قناع دائري</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCustomLayer(selectedCustomLayer.id, { borderRadius: 999 })
                      }
                      className="text-[#1B7F3A] dark:text-[#4ADE80] font-bold cursor-pointer"
                    >
                      قناع دائري
                    </button>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    value={selectedCustomLayer.borderRadius ?? 12}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        borderRadius: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#1B7F3A]"
                  />

                  <div className="flex justify-between text-[11px]">
                    <span>السطوع</span>
                    <span className="tabular-nums">{selectedCustomLayer.brightness ?? 100}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={selectedCustomLayer.brightness ?? 100}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        brightness: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#1B7F3A]"
                  />

                  <div className="flex justify-between text-[11px]">
                    <span>التباين</span>
                    <span className="tabular-nums">{selectedCustomLayer.contrast ?? 100}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={selectedCustomLayer.contrast ?? 100}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        contrast: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#1B7F3A]"
                  />

                  <div className="flex justify-between text-[11px]">
                    <span>التشبع اللوني</span>
                    <span className="tabular-nums">{selectedCustomLayer.saturate ?? 100}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={180}
                    value={selectedCustomLayer.saturate ?? 100}
                    onChange={(e) =>
                      updateCustomLayer(selectedCustomLayer.id, {
                        saturate: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#1B7F3A]"
                  />
                </div>
              </section>
            )}

            {/* Product Layer Inspector */}
            {selectedLayer === 'productImage' && (
              <section className="space-y-3">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span>حجم المنتج (Scale)</span>
                    <span className="tabular-nums">{Math.round(design.product.scale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={1.7}
                    step={0.02}
                    value={design.product.scale}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        product: { ...prev.product, scale: Number(e.target.value) },
                      }))
                    }
                    className="w-full accent-[#1B7F3A]"
                  />
                </div>

                <ProductEnhancerPanel
                  product={design.product}
                  aiAvailable={aiAvailable}
                  wordRules={wordRules}
                  onUpdateDesign={onUpdateDesign}
                  compact
                />
              </section>
            )}

            {/* Groom Photo Frame Inspector */}
            {selectedLayer === 'groomPhoto' && design.groomPhoto && (
              <section className="space-y-3">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span>حجم الإطار</span>
                    <span className="tabular-nums">{design.groomPhoto.size}px</span>
                  </div>
                  <input
                    type="range"
                    min={160}
                    max={420}
                    step={10}
                    value={design.groomPhoto.size}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        groomPhoto: prev.groomPhoto
                          ? { ...prev.groomPhoto, size: Number(e.target.value) }
                          : undefined,
                      }))
                    }
                    className="w-full accent-[#1B7F3A]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span>تقريب الصورة داخل الإطار</span>
                    <span className="tabular-nums">
                      {Math.round(design.groomPhoto.zoom * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={2.4}
                    step={0.05}
                    value={design.groomPhoto.zoom}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        groomPhoto: prev.groomPhoto
                          ? { ...prev.groomPhoto, zoom: Number(e.target.value) }
                          : undefined,
                      }))
                    }
                    className="w-full accent-[#1B7F3A]"
                  />
                </div>
              </section>
            )}

            {/* Feature Strip Inspector */}
            {selectedLayer === 'featureStrip' && (
              <section className="space-y-3">
                <div className="grid grid-cols-3 gap-1 p-1 bg-[#F2F5F3] dark:bg-[#202622] rounded-lg">
                  {(
                    [
                      { id: 'banner', label: 'شريط كامل' },
                      { id: 'card', label: 'بطاقة' },
                      { id: 'underline', label: 'خط سفلي' },
                    ] as const
                  ).map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() =>
                        onUpdateDesign((prev) => ({
                          ...prev,
                          featureStrip: { ...prev.featureStrip, styleVariant: v.id },
                        }))
                      }
                      className={`py-1.5 text-[11px] font-bold rounded-md cursor-pointer ${
                        design.featureStrip.styleVariant === v.id
                          ? 'bg-white dark:bg-[#1B7F3A] text-[#1B7F3A] dark:text-white shadow-xs'
                          : 'text-[#5F6D64] dark:text-[#8E9B93]'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between gap-3">
                  <label className="text-xs">لون الشريط</label>
                  <input
                    type="color"
                    value={design.featureStrip.bgColor}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        featureStrip: { ...prev.featureStrip, bgColor: e.target.value },
                      }))
                    }
                    className="w-8 h-8 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                  />
                  <label className="text-xs">لون النص</label>
                  <input
                    type="color"
                    value={design.featureStrip.textColor}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        featureStrip: { ...prev.featureStrip, textColor: e.target.value },
                      }))
                    }
                    className="w-8 h-8 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                  />
                </div>
              </section>
            )}

            {/* Weight Badge Inspector */}
            {selectedLayer === 'weightBadge' && (
              <section className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5F6D64] dark:text-[#8E9B93] mb-1">
                      الوزن (يتزامن مع المنتج)
                    </label>
                    <input
                      type="text"
                      value={design.weightBadge.text}
                      onChange={(e) => {
                        const nextWeight = applyWordRules(e.target.value, wordRules);
                        onUpdateDesign((prev) => {
                          const prevWeight = prev.weightBadge.text;
                          const prevCopy = prev.product.packagingCopy ?? DEFAULT_PACKAGING_COPY;
                          return {
                            ...prev,
                            weightBadge: { ...prev.weightBadge, text: nextWeight },
                            product: {
                              ...prev.product,
                              packagingCopy: {
                                ...prevCopy,
                                enabled: true,
                                weightLabel: nextWeight,
                              },
                            },
                            featureStrip:
                              prevWeight &&
                              prev.featureStrip.text.includes(prevWeight) &&
                              nextWeight.trim()
                                ? {
                                    ...prev.featureStrip,
                                    text: prev.featureStrip.text.split(prevWeight).join(nextWeight),
                                  }
                                : prev.featureStrip,
                          };
                        });
                      }}
                      className="w-full px-2 py-1 text-xs font-bold border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5F6D64] dark:text-[#8E9B93] mb-1">
                      الوصف الفرعي
                    </label>
                    <input
                      type="text"
                      value={design.weightBadge.subtext}
                      onChange={(e) =>
                        onUpdateDesign((prev) => ({
                          ...prev,
                          weightBadge: { ...prev.weightBadge, subtext: e.target.value },
                        }))
                      }
                      className="w-full px-2 py-1 text-xs border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span>الحجم</span>
                    <span className="tabular-nums">{Math.round(design.weightBadge.scale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={1.5}
                    step={0.05}
                    value={design.weightBadge.scale}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        weightBadge: { ...prev.weightBadge, scale: Number(e.target.value) },
                      }))
                    }
                    className="w-full accent-[#1B7F3A]"
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <label className="text-xs">لون الخلفية</label>
                  <input
                    type="color"
                    value={design.weightBadge.bgColor}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        weightBadge: { ...prev.weightBadge, bgColor: e.target.value },
                      }))
                    }
                    className="w-8 h-8 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                  />
                  <label className="text-xs">لون النص</label>
                  <input
                    type="color"
                    value={design.weightBadge.textColor}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        weightBadge: { ...prev.weightBadge, textColor: e.target.value },
                      }))
                    }
                    className="w-8 h-8 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                  />
                </div>
              </section>
            )}

            {/* Brand Lockup & Immutable Logo Protection */}
            {(selectedLayer === 'logoBlock' ||
              selectedLayer === 'tollFreeBadge' ||
              selectedLayer === 'socialBlock') && (
              <section className="space-y-3">
                {selectedLayer === 'logoBlock' && (
                  <>
                    <div className="p-2.5 rounded-xl bg-[#F3FBF5] dark:bg-[#1E2B23] border border-[#CBE6D2] dark:border-[#2C4735] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold">حماية الشعار الرسمي</span>
                        <button
                          type="button"
                          onClick={onToggleLogoLock}
                          className={`px-2.5 py-1 text-[11px] font-bold rounded-lg flex items-center gap-1 cursor-pointer ${
                            isLogoLocked
                              ? 'bg-[#1B7F3A] text-white'
                              : 'bg-white dark:bg-[#181C1A] border border-[#DCE3DE] dark:border-[#343E38]'
                          }`}
                        >
                          {isLogoLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                          <span>{isLogoLocked ? 'مقفّل' : 'تحريك حر'}</span>
                        </button>
                      </div>
                      <p className="text-[11px] text-[#4B5850] dark:text-[#9BA8A0] leading-relaxed">
                        ملف الشعار الرسمي وألوانه محمي بالكامل ولا يمكن تعديله أو استبداله إلا من إعدادات الهوية.
                      </p>
                    </div>

                    <div className="flex justify-between text-[11px]">
                      <span>حجم الشعار</span>
                      <span className="tabular-nums">{Math.round(design.brand.logoScale * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.6}
                      max={1.4}
                      step={0.05}
                      value={design.brand.logoScale}
                      onChange={(e) =>
                        onUpdateDesign((prev) => ({
                          ...prev,
                          brand: { ...prev.brand, logoScale: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-[#1B7F3A]"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-xs">لون اسم الشركة</span>
                      <div className="flex gap-1.5">
                        {['#FFFFFF', '#1B7F3A', '#1E2421'].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() =>
                              onUpdateDesign((prev) => ({
                                ...prev,
                                brand: { ...prev.brand, logoTextColor: c },
                              }))
                            }
                            style={{ backgroundColor: c }}
                            className="w-6 h-6 rounded-full border border-black/20 dark:border-white/25 cursor-pointer"
                          />
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {selectedLayer === 'tollFreeBadge' && (
                  <>
                    <div className="flex justify-between text-[11px]">
                      <span>حجم الشارة</span>
                      <span className="tabular-nums">
                        {Math.round(design.brand.tollFreeScale * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.7}
                      max={1.4}
                      step={0.05}
                      value={design.brand.tollFreeScale}
                      onChange={(e) =>
                        onUpdateDesign((prev) => ({
                          ...prev,
                          brand: { ...prev.brand, tollFreeScale: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-[#1B7F3A]"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDesign((prev) => ({
                            ...prev,
                            brand: { ...prev.brand, tollFreeX: 48, tollFreeY: ratio.height - 138 },
                          }))
                        }
                        className="py-1.5 text-[11px] font-semibold border border-[#DCE3DE] dark:border-[#343E38] rounded-lg cursor-pointer"
                      >
                        أسفل اليسار
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDesign((prev) => ({
                            ...prev,
                            brand: { ...prev.brand, tollFreeX: 810, tollFreeY: ratio.height - 138 },
                          }))
                        }
                        className="py-1.5 text-[11px] font-semibold border border-[#DCE3DE] dark:border-[#343E38] rounded-lg cursor-pointer"
                      >
                        أسفل اليمين
                      </button>
                    </div>
                  </>
                )}

                {selectedLayer === 'socialBlock' && (
                  <>
                    <label className="flex items-center justify-between text-xs cursor-pointer">
                      <span>تعتيم خلفي لحماية الحسابات</span>
                      <input
                        type="checkbox"
                        checked={design.brand.socialScrimEnabled}
                        onChange={(e) =>
                          onUpdateDesign((prev) => ({
                            ...prev,
                            brand: { ...prev.brand, socialScrimEnabled: e.target.checked },
                          }))
                        }
                        className="accent-[#1B7F3A]"
                      />
                    </label>
                    <div className="flex items-center justify-between">
                      <span className="text-xs">لون النص</span>
                      <div className="flex gap-1.5">
                        {['#FFFFFF', '#1E2421', '#1B7F3A'].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() =>
                              onUpdateDesign((prev) => ({
                                ...prev,
                                brand: { ...prev.brand, socialTextColor: c },
                              }))
                            }
                            style={{ backgroundColor: c }}
                            className="w-6 h-6 rounded-full border border-black/20 dark:border-white/25 cursor-pointer"
                          />
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </section>
            )}

            {/* Background Properties */}
            {selectedLayer === 'background' && (
              <section className="space-y-3">
                <h3 className="text-xs font-extrabold text-[#1B7F3A] dark:text-[#4ADE80]">
                  خلفية التصميم الأساسية
                </h3>
                <div className="flex items-center justify-between gap-3">
                  <label className="text-xs">لون القاعدة</label>
                  <input
                    type="color"
                    value={design.background.baseColor}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        background: { ...prev.background, baseColor: e.target.value },
                      }))
                    }
                    className="w-8 h-8 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                  />
                  <label className="text-xs">اللون الثانوي</label>
                  <input
                    type="color"
                    value={design.background.accentColor}
                    onChange={(e) =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        background: { ...prev.background, accentColor: e.target.value },
                      }))
                    }
                    className="w-8 h-8 rounded border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer"
                  />
                </div>
                {design.background.customUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDesign((prev) => ({
                        ...prev,
                        background: { ...prev.background, customUrl: null },
                      }))
                    }
                    className="w-full py-1.5 px-3 rounded-lg border border-[#DCE3DE] dark:border-[#343E38] text-xs font-bold text-[#DC2626] cursor-pointer"
                  >
                    إزالة صورة الخلفية والعودة للمشهد
                  </button>
                )}
              </section>
            )}
          </div>
        )}

        {/* TAB 3: FILTERS, SCRIM & MOTION FX */}
        {currentTab === 'fx' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={onCycleLayout}
              className="w-full py-2.5 px-3 bg-[#F3FBF5] dark:bg-[#1E2B23] border border-[#CBE6D2] dark:border-[#2C4735] text-[#1B7F3A] dark:text-[#4ADE80] rounded-xl text-xs font-bold hover:opacity-90 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>تغيير التنسيق العام (Layout)</span>
            </button>

            <section className="space-y-3 pt-2 border-t border-[#E2E8E4] dark:border-[#2A312D]">
              <h3 className="text-xs font-bold flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#1B7F3A]" />
                <span>فلاتر الخلفية وحماية الوضوح</span>
              </h3>

              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'natural', label: 'طبيعي' },
                    { id: 'warm-gold', label: 'دافئ ذهبي' },
                    { id: 'fresh-crisp', label: 'طازج نقي' },
                    { id: 'studio-dark', label: 'استوديو داكن' },
                  ] as { id: FilterPreset; label: string }[]
                ).map((fp) => (
                  <button
                    key={fp.id}
                    type="button"
                    onClick={() => applyFilterPreset(fp.id)}
                    className={`py-1.5 px-2 text-[11px] font-bold rounded-lg border cursor-pointer transition-colors ${
                      design.background.filterPreset === fp.id
                        ? 'border-[#1B7F3A] bg-[#F3FBF5] dark:bg-[#1E2B23] text-[#1B7F3A] dark:text-[#4ADE80]'
                        : 'border-[#E2E8E4] dark:border-[#343E38] hover:bg-[#F5F7F5] dark:hover:bg-[#222825]'
                    }`}
                  >
                    {fp.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[11px]">
                  <span>السطوع</span>
                  <span className="tabular-nums">{design.background.brightness}%</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={140}
                  value={design.background.brightness}
                  onChange={(e) =>
                    onUpdateDesign((prev) => ({
                      ...prev,
                      background: { ...prev.background, brightness: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-[#1B7F3A]"
                />

                <div className="flex justify-between text-[11px]">
                  <span>التباين</span>
                  <span className="tabular-nums">{design.background.contrast}%</span>
                </div>
                <input
                  type="range"
                  min={70}
                  max={140}
                  value={design.background.contrast}
                  onChange={(e) =>
                    onUpdateDesign((prev) => ({
                      ...prev,
                      background: { ...prev.background, contrast: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-[#1B7F3A]"
                />

                <div className="flex justify-between text-[11px]">
                  <span>ضبابية الخلفية (Blur)</span>
                  <span className="tabular-nums">{design.background.blur}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={14}
                  value={design.background.blur}
                  onChange={(e) =>
                    onUpdateDesign((prev) => ({
                      ...prev,
                      background: { ...prev.background, blur: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-[#1B7F3A]"
                />

                <div className="flex justify-between text-[11px]">
                  <span>تعتيم علوي للنصوص</span>
                  <span className="tabular-nums">{design.background.topScrimOpacity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={85}
                  value={design.background.topScrimOpacity}
                  onChange={(e) =>
                    onUpdateDesign((prev) => ({
                      ...prev,
                      background: { ...prev.background, topScrimOpacity: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-[#1B7F3A]"
                />

                <div className="flex justify-between text-[11px]">
                  <span>تعتيم سفلي للحسابات</span>
                  <span className="tabular-nums">{design.background.bottomScrimOpacity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={85}
                  value={design.background.bottomScrimOpacity}
                  onChange={(e) =>
                    onUpdateDesign((prev) => ({
                      ...prev,
                      background: { ...prev.background, bottomScrimOpacity: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-[#1B7F3A]"
                />
              </div>
            </section>

            {/* Animated Card & Short Video Export */}
            <section
              id="motion-controls-section"
              className="space-y-3 pt-2 border-t border-[#E2E8E4] dark:border-[#2A312D]"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5 text-[#1B7F3A]" />
                  <span>بطاقة متحركة / فيديو قصير</span>
                </h3>
                <span className="text-[10px] font-bold text-[#1B7F3A] dark:text-[#4ADE80]">
                  الشعار ثابت
                </span>
              </div>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#F3FBF5] dark:bg-[#1E2B23] border border-[#CBE6D2] dark:border-[#2C4735] cursor-pointer">
                <div className="space-y-0.5">
                  <div className="text-xs font-extrabold">تفعيل الحركة وتصدير الفيديو</div>
                  <div className="text-[10px] text-[#4B5850] dark:text-[#9BA8A0]">
                    حركة ناعمة للنصوص مع بقاء الشعار ثابتاً
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={motionConfig.enabled}
                  onChange={(e) => {
                    const enabled = e.target.checked;
                    const rec = getRecommendedMotionForMode(design.mode);
                    updateMotion({
                      enabled,
                      preset:
                        enabled && motionConfig.preset === 'none'
                          ? rec.preset
                          : motionConfig.preset,
                    });
                  }}
                  className="accent-[#1B7F3A] shrink-0"
                />
              </label>

              {motionConfig.enabled && (
                <div className="space-y-3">
                  <select
                    value={motionConfig.preset}
                    onChange={(e) =>
                      updateMotion({ preset: e.target.value as MotionPresetId })
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-semibold border border-[#DCE3DE] dark:border-[#343E38] rounded-lg bg-white dark:bg-[#202622]"
                  >
                    {MOTION_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-3 gap-1.5">
                    {([5, 8, 10] as const).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => updateMotion({ durationSec: sec })}
                        className={`py-1.5 text-xs font-bold rounded-lg border cursor-pointer tabular-nums ${
                          motionConfig.durationSec === sec
                            ? 'bg-[#1B7F3A] text-white border-[#1B7F3A]'
                            : 'bg-white dark:bg-[#202622] border-[#DCE3DE] dark:border-[#343E38]'
                        }`}
                      >
                        {sec} ثوانٍ
                      </button>
                    ))}
                  </div>

                  <div className="p-2.5 rounded-xl border border-[#E2E8E4] dark:border-[#343E38] bg-[#FAFBF9] dark:bg-[#202622] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={motionConfig.preset === 'none' || isVideoExporting}
                        onClick={onTogglePlayMotion}
                        className="px-3 py-1.5 rounded-lg bg-[#1E2421] dark:bg-[#1B7F3A] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        {isPlayingMotion ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>إيقاف مؤقت</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>تشغيل المعاينة</span>
                          </>
                        )}
                      </button>
                      <span className="text-[11px] font-bold tabular-nums">
                        {(motionProgress * motionConfig.durationSec).toFixed(1)}ث /{' '}
                        {motionConfig.durationSec}ث
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(motionProgress * 100)}
                      disabled={motionConfig.preset === 'none' || isVideoExporting}
                      onChange={(e) => onSeekMotion(Number(e.target.value) / 100)}
                      className="w-full accent-[#1B7F3A]"
                    />
                  </div>

                  {codecSupport.supported && (
                    <button
                      type="button"
                      disabled={
                        isVideoExporting || isExporting || motionConfig.preset === 'none'
                      }
                      onClick={onExportVideo}
                      className="w-full py-2.5 px-3 bg-[#1E2421] dark:bg-[#262D29] text-white text-xs font-bold rounded-xl hover:opacity-90 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 whitespace-nowrap"
                    >
                      <Film className="w-4 h-4 text-[#F5B800]" />
                      <span className="tabular-nums">
                        {isVideoExporting
                          ? `جاري تصدير الفيديو (${videoProgress}%)...`
                          : `تصدير فيديو (${codecSupport.extension.toUpperCase()})`}
                      </span>
                    </button>
                  )}

                  {videoError && (
                    <div className="p-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[11px] text-[#991B1B]">
                      {videoError}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Bottom Sticky Save Template & Export Bar */}
      <div className="p-3 border-t border-[#E2E8E4] dark:border-[#2A312D] bg-[#FAFBF9] dark:bg-[#141716] space-y-2 shrink-0">
        <button
          type="button"
          disabled={isExporting}
          onClick={() => onExportImage('png')}
          className="w-full py-2.5 px-4 bg-[#1B7F3A] text-white text-xs font-bold rounded-xl hover:bg-[#15642D] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>{isExporting ? 'جاري التصدير...' : `تصدير PNG (${ratio.width}×${ratio.height})`}</span>
        </button>

        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            disabled={isExporting}
            onClick={() => onExportImage('jpeg')}
            className="py-1.5 px-2 bg-white dark:bg-[#202622] border border-[#DCE3DE] dark:border-[#343E38] text-xs font-bold rounded-lg hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            JPG
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={onSaveDesign}
            className="py-1.5 px-2 bg-white dark:bg-[#202622] border border-[#DCE3DE] dark:border-[#343E38] text-xs font-bold rounded-lg hover:opacity-90 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5 text-[#1B7F3A]" />
            <span>{isSaving ? 'تم' : 'حفظ'}</span>
          </button>
          <button
            type="button"
            onClick={onSaveCustomTemplate}
            title="حفظ التصميم كقالب مخصص في المكتبة"
            className="py-1.5 px-2 bg-white dark:bg-[#202622] border border-[#DCE3DE] dark:border-[#343E38] text-[11px] font-bold rounded-lg hover:opacity-90 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <BookmarkPlus className="w-3.5 h-3.5 text-[#F5B800]" />
            <span>قالب</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
