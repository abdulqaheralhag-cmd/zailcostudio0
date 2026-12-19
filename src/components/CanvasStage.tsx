import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lock, Phone, RotateCw } from 'lucide-react';
import {
  AnyLayerId,
  ASPECT_RATIOS,
  BrandKit,
  CustomCanvasLayer,
  DEFAULT_PACKAGING_COLORS,
  DEFAULT_PRODUCT_EMBLEM,
  LayerKey,
  PosterDesign,
  StudioToolId,
  TextLayerConfig,
  WordFilterRule,
} from '../types/studio';
import {
  loadWordFilterRulesSync,
  sanitizeBrandKit,
  sanitizeDesignWithReport,
} from '../utils/wordFilter';
import { LockedLogoState, OFFICIAL_ZAILCO_LOGO_URL } from '../utils/lockedLogo';
import {
  FreshEggsBowlSvg,
  ProductEmblemOverlaySvg,
  SceneArtwork,
  ZailaiBreastsBagSvg,
  ZailaiChickenBagSvg,
  ZailaiChilledWholeChickenSvg,
  ZailaiCylinderRollSvg,
  ZailaiDomeBagSvg,
  ZailaiEggTraySvg,
  ZailaiFilletPackSvg,
  ZailaiGoldChickenBagSvg,
  ZailaiLiverTraySvg,
  ZailaiLogoMark,
  ZailaiThighsBagSvg,
  ZailaiWingsBagSvg,
} from './BrandAssets';
import { computeBackgroundMotion, computeLayerMotion } from '../utils/motionEngine';
import { computeAutoFontSize } from '../utils/smartComposer';
import {
  getLayerTransformMeta,
  getLayerZIndex,
  isCustomLayerId,
} from '../utils/layerEngine';

export interface LayerResizePatch {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  scale?: number;
  size?: number;
  fontSize?: number;
}

interface CanvasStageProps {
  design: PosterDesign;
  brand: BrandKit;
  wordRules?: WordFilterRule[];
  lockedLogo: LockedLogoState;
  zoom: number;
  selectedLayer: AnyLayerId | null;
  activeTool?: StudioToolId;
  showGrid: boolean;
  showRulers?: boolean;
  isExporting: boolean;
  motionProgress?: number | null;
  exportRef: React.RefObject<HTMLDivElement | null>;
  onSelectLayer: (layer: AnyLayerId | null) => void;
  onMoveLayer: (layer: AnyLayerId, x: number, y: number) => void;
  onResizeLayer?: (layer: AnyLayerId, patch: LayerResizePatch) => void;
  onRotateLayer?: (layer: AnyLayerId, rotationDeg: number) => void;
  onInlineEditText?: (layer: AnyLayerId, nextText: string) => void;
  onZoomChange?: (nextZoom: number) => void;
  onDragStartSnapshot?: () => void;
  onDragEnd?: (layer: AnyLayerId, mode: 'move' | 'resize' | 'rotate') => void;
}

const FacebookBadgeIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#FFFFFF" />
    <path
      d="M13.3 18.5V12.6H15.3L15.6 10.3H13.3V8.8C13.3 8.1 13.5 7.7 14.5 7.7H15.7V5.6C15.5 5.6 14.7 5.5 13.9 5.5C12.1 5.5 10.9 6.6 10.9 8.6V10.3H8.9V12.6H10.9V18.5H13.3Z"
      fill="#1E2421"
    />
  </svg>
);

const InstagramBadgeIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#FFFFFF" />
    <rect x="6.5" y="6.5" width="11" height="11" rx="3.2" stroke="#1E2421" strokeWidth="1.9" />
    <circle cx="12" cy="12" r="2.6" stroke="#1E2421" strokeWidth="1.9" />
    <circle cx="15.3" cy="8.7" r="0.9" fill="#1E2421" />
  </svg>
);

const WhatsAppBadgeIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#FFFFFF" />
    <path
      d="M12 6.2C8.8 6.2 6.2 8.7 6.2 11.8C6.2 12.9 6.5 13.9 7.1 14.8L6.3 17.7L9.3 16.9C10.1 17.3 11 17.5 12 17.5C15.2 17.5 17.8 15 17.8 11.8C17.8 8.7 15.2 6.2 12 6.2Z"
      stroke="#1E2421"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path
      d="M10.1 9.5C9.9 9.5 9.6 9.6 9.5 9.8C9.3 10.1 9 10.6 9 11.2C9 12 9.6 12.8 9.7 12.9C9.8 13.1 11 14.8 12.8 15.5C14.1 16 14.4 15.9 14.7 15.8C15 15.7 15.6 15.3 15.7 14.9C15.8 14.5 15.8 14.2 15.7 14.1C15.6 14 15.4 13.9 15.1 13.8C14.8 13.6 13.9 13.2 13.7 13.1C13.5 13 13.4 13 13.2 13.2C13.1 13.4 12.7 13.9 12.6 14C12.5 14.1 12.3 14.2 12.1 14C11.9 13.9 11.2 13.7 10.5 13C9.9 12.5 9.6 11.9 9.5 11.7C9.4 11.5 9.5 11.4 9.6 11.3C9.7 11.2 9.8 11 9.9 10.9C10 10.8 10 10.7 10.1 10.5C10.2 10.4 10.1 10.2 10.1 10.1C10 10 9.7 9.5 9.5 9.5H10.1Z"
      fill="#1E2421"
    />
  </svg>
);

const StarSealSvg: React.FC<{
  fill: string;
  stroke: string;
  strokeWidth: number;
}> = ({ fill, stroke, strokeWidth }) => {
  const points: string[] = [];
  const spikes = 14;
  const outer = 46;
  const inner = 37;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (i * Math.PI) / spikes;
    points.push(`${(50 + r * Math.cos(angle)).toFixed(1)},${(50 + r * Math.sin(angle)).toFixed(1)}`);
  }
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none" aria-hidden="true">
      <polygon
        points={points.join(' ')}
        fill={fill}
        stroke={stroke}
        strokeWidth={Math.max(0, strokeWidth)}
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const CanvasStage: React.FC<CanvasStageProps> = ({
  design: rawDesign,
  brand: rawBrand,
  wordRules,
  lockedLogo,
  zoom,
  selectedLayer,
  activeTool = 'select',
  showGrid,
  showRulers = true,
  isExporting,
  motionProgress = null,
  exportRef,
  onSelectLayer,
  onMoveLayer,
  onResizeLayer,
  onRotateLayer,
  onInlineEditText,
  onZoomChange,
  onDragStartSnapshot,
  onDragEnd,
}) => {
  const effectiveWordRules = useMemo(
    () => wordRules ?? loadWordFilterRulesSync(),
    [wordRules]
  );
  const design = useMemo(
    () => sanitizeDesignWithReport(rawDesign, effectiveWordRules).design,
    [rawDesign, effectiveWordRules]
  );
  const brand = useMemo(
    () => sanitizeBrandKit(rawBrand, effectiveWordRules).brand,
    [rawBrand, effectiveWordRules]
  );
  const ratio = ASPECT_RATIOS[design.aspectRatio];
  const [snapGuideX, setSnapGuideX] = useState<'center' | 'left-margin' | 'right-margin' | null>(null);
  const [snapGuideY, setSnapGuideY] = useState<'center' | 'top-margin' | 'bottom-margin' | null>(null);
  const [liveTooltip, setLiveTooltip] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<AnyLayerId | null>(null);
  const [editingDraft, setEditingDraft] = useState<string>('');
  const [logoImgError, setLogoImgError] = useState<boolean>(false);

  const activeMotionPreset =
    !isExporting &&
    motionProgress !== null &&
    design.motion?.enabled &&
    design.motion.preset !== 'none'
      ? design.motion.preset
      : 'none';
  const bgMotion =
    activeMotionPreset !== 'none' && motionProgress !== null
      ? computeBackgroundMotion(activeMotionPreset, motionProgress)
      : { opacity: 1, translateX: 0, translateY: 0, scale: 1 };
  const getLayerMotion = (layer: LayerKey) =>
    activeMotionPreset !== 'none' && motionProgress !== null
      ? computeLayerMotion(layer, activeMotionPreset, motionProgress)
      : { opacity: 1, translateX: 0, translateY: 0, scale: 1 };

  const dragRef = useRef<{
    mode: 'move' | 'resize' | 'rotate';
    layer: AnyLayerId;
    handle?: 'nw' | 'ne' | 'sw' | 'se' | 'e' | 'w';
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    origWidth: number;
    origHeight: number;
    origScale: number;
    origFontSize: number;
    origRotation: number;
    centerClientX?: number;
    centerClientY?: number;
  } | null>(null);

  useEffect(() => {
    setEditingTextId(null);
  }, [design.id, design.templateId]);

  const isLayerLocked = (layer: AnyLayerId): boolean => {
    if (layer === 'background') return true;
    const meta = getLayerTransformMeta(design, layer);
    if (layer === 'logoBlock') {
      return Boolean(meta.locked || lockedLogo.lockImageOnTemplateSwitch);
    }
    return Boolean(meta.locked);
  };

  const startDrag = (
    e: React.PointerEvent<HTMLDivElement>,
    layer: AnyLayerId,
    origX: number,
    origY: number,
    elementWidth = 300,
    elementHeight = 140
  ) => {
    if (isExporting) return;
    if (activeTool === 'hand') return; // allow viewport panning to handle drag
    if (activeTool === 'zoom' && onZoomChange) {
      e.stopPropagation();
      onZoomChange(Math.min(2, Number((zoom + (e.altKey ? -0.15 : 0.15)).toFixed(2))));
      return;
    }

    e.stopPropagation();
    onSelectLayer(layer);
    if (isLayerLocked(layer)) {
      setLiveTooltip(layer === 'logoBlock' ? 'الشعار مقفل ومحمي' : 'الطبقة مقفلة');
      setTimeout(() => setLiveTooltip(null), 1100);
      return;
    }

    onDragStartSnapshot?.();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      mode: 'move',
      layer,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX,
      origY,
      origWidth: elementWidth,
      origHeight: elementHeight,
      origScale: 1,
      origFontSize: 40,
      origRotation: getLayerTransformMeta(design, layer).rotation,
    };
  };

  const startResize = (
    e: React.PointerEvent<HTMLDivElement>,
    layer: AnyLayerId,
    handle: 'nw' | 'ne' | 'sw' | 'se' | 'e' | 'w',
    opts: {
      origX: number;
      origY: number;
      origWidth: number;
      origHeight: number;
      origScale?: number;
      origFontSize?: number;
    }
  ) => {
    if (isExporting || isLayerLocked(layer)) return;
    e.stopPropagation();
    onDragStartSnapshot?.();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      mode: 'resize',
      layer,
      handle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: opts.origX,
      origY: opts.origY,
      origWidth: opts.origWidth,
      origHeight: opts.origHeight,
      origScale: opts.origScale ?? 1,
      origFontSize: opts.origFontSize ?? 40,
      origRotation: getLayerTransformMeta(design, layer).rotation,
    };
  };

  const startRotate = (
    e: React.PointerEvent<HTMLDivElement>,
    layer: AnyLayerId,
    boxEl: HTMLElement | null
  ) => {
    if (isExporting || isLayerLocked(layer) || !boxEl) return;
    e.stopPropagation();
    onDragStartSnapshot?.();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const rect = boxEl.getBoundingClientRect();
    dragRef.current = {
      mode: 'rotate',
      layer,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: 0,
      origY: 0,
      origWidth: 0,
      origHeight: 0,
      origScale: 1,
      origFontSize: 40,
      origRotation: getLayerTransformMeta(design, layer).rotation,
      centerClientX: rect.left + rect.width / 2,
      centerClientY: rect.top + rect.height / 2,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;

    if (drag.mode === 'move') {
      const dx = (e.clientX - drag.startClientX) / zoom;
      const dy = (e.clientY - drag.startClientY) / zoom;
      let nextX = Math.round(drag.origX + dx);
      let nextY = Math.round(drag.origY + dy);

      const centerLeft = Math.round((ratio.width - drag.origWidth) / 2);
      const centerTop = Math.round((ratio.height - drag.origHeight) / 2);
      const safeMargin = 48;

      if (Math.abs(nextX - centerLeft) < 15) {
        nextX = centerLeft;
        setSnapGuideX('center');
      } else if (Math.abs(nextX - safeMargin) < 12) {
        nextX = safeMargin;
        setSnapGuideX('left-margin');
      } else if (Math.abs(nextX + drag.origWidth - (ratio.width - safeMargin)) < 12) {
        nextX = ratio.width - safeMargin - drag.origWidth;
        setSnapGuideX('right-margin');
      } else {
        setSnapGuideX(null);
      }

      if (Math.abs(nextY - centerTop) < 14) {
        nextY = centerTop;
        setSnapGuideY('center');
      } else if (Math.abs(nextY - safeMargin) < 12) {
        nextY = safeMargin;
        setSnapGuideY('top-margin');
      } else if (Math.abs(nextY + drag.origHeight - (ratio.height - safeMargin)) < 12) {
        nextY = ratio.height - safeMargin - drag.origHeight;
        setSnapGuideY('bottom-margin');
      } else {
        setSnapGuideY(null);
      }

      setLiveTooltip(`X: ${nextX} · Y: ${nextY}`);
      onMoveLayer(drag.layer, nextX, nextY);
      return;
    }

    if (drag.mode === 'resize' && onResizeLayer && drag.handle) {
      const dx = (e.clientX - drag.startClientX) / zoom;
      const dy = (e.clientY - drag.startClientY) / zoom;
      const h = drag.handle;

      if (isCustomLayerId(drag.layer)) {
        let nextX = drag.origX;
        let nextY = drag.origY;
        let nextW = drag.origWidth;
        let nextH = drag.origHeight;

        if (h.includes('e')) nextW = Math.max(40, Math.round(drag.origWidth + dx));
        if (h.includes('w')) {
          const w = Math.max(40, Math.round(drag.origWidth - dx));
          nextX = Math.round(drag.origX + (drag.origWidth - w));
          nextW = w;
        }
        if (h.includes('s')) nextH = Math.max(10, Math.round(drag.origHeight + dy));
        if (h.includes('n')) {
          const hh = Math.max(10, Math.round(drag.origHeight - dy));
          nextY = Math.round(drag.origY + (drag.origHeight - hh));
          nextH = hh;
        }
        setLiveTooltip(`${nextW} × ${nextH} px`);
        onResizeLayer(drag.layer, { x: nextX, y: nextY, width: nextW, height: nextH });
        return;
      }

      if (
        drag.layer === 'headline' ||
        drag.layer === 'subheadline' ||
        drag.layer === 'body' ||
        drag.layer === 'featureStrip'
      ) {
        if (h === 'e' || h === 'w') {
          let nextW = drag.origWidth;
          let nextX = drag.origX;
          if (h === 'e') nextW = Math.max(220, Math.min(980, Math.round(drag.origWidth + dx)));
          if (h === 'w') {
            nextW = Math.max(220, Math.min(980, Math.round(drag.origWidth - dx)));
            nextX = Math.round(drag.origX + (drag.origWidth - nextW));
          }
          setLiveTooltip(`W: ${nextW}px`);
          onResizeLayer(drag.layer, { x: nextX, width: nextW });
        } else {
          const scaleDelta = h.includes('e') || h.includes('s') ? (dx + dy) / 260 : (-dx - dy) / 260;
          const nextFontSize = Math.max(18, Math.min(150, Math.round(drag.origFontSize * (1 + scaleDelta))));
          setLiveTooltip(`${nextFontSize}px`);
          onResizeLayer(drag.layer, { fontSize: nextFontSize });
        }
        return;
      }

      if (drag.layer === 'groomPhoto') {
        const delta = h.includes('e') || h.includes('s') ? Math.max(dx, dy) : -Math.min(dx, dy);
        const nextSize = Math.max(140, Math.min(480, Math.round(drag.origWidth + delta)));
        setLiveTooltip(`${nextSize} × ${nextSize} px`);
        onResizeLayer(drag.layer, { size: nextSize });
        return;
      }

      // Scaled built-in blocks: productImage, weightBadge, logoBlock, tollFreeBadge, socialBlock
      const factor = 1 + (h.includes('e') || h.includes('s') ? dx : -dx) / Math.max(120, drag.origWidth);
      const nextScale = Math.max(0.4, Math.min(1.8, Number((drag.origScale * factor).toFixed(2))));
      setLiveTooltip(`${Math.round(nextScale * 100)}%`);
      onResizeLayer(drag.layer, { scale: nextScale });
      return;
    }

    if (
      drag.mode === 'rotate' &&
      onRotateLayer &&
      drag.centerClientX !== undefined &&
      drag.centerClientY !== undefined
    ) {
      const rad = Math.atan2(
        e.clientY - drag.centerClientY,
        e.clientX - drag.centerClientX
      );
      let deg = Math.round((rad * 180) / Math.PI + 90);
      if (deg > 180) deg -= 360;
      if (deg < -180) deg += 360;
      // Snap to 0, 90, -90, 45, -45 within 4 degrees
      for (const snap of [0, 45, 90, -45, -90, 180, -180]) {
        if (Math.abs(deg - snap) <= 4) {
          deg = snap;
          break;
        }
      }
      setLiveTooltip(`${deg}°`);
      onRotateLayer(drag.layer, deg);
    }
  };

  const endDrag = () => {
    const finished = dragRef.current;
    dragRef.current = null;
    setSnapGuideX(null);
    setSnapGuideY(null);
    setLiveTooltip(null);
    if (finished) {
      onDragEnd?.(finished.layer, finished.mode);
    }
  };

  const bgFilter = `brightness(${design.background.brightness}%) contrast(${design.background.contrast}%) saturate(${design.background.saturate}%) blur(${design.background.blur}px)`;

  const selectionRingClass = (layer: AnyLayerId) => {
    if (isExporting) return '';
    if (selectedLayer === layer) {
      return isLayerLocked(layer)
        ? 'ring-2 ring-[#F5B800] ring-offset-2 ring-offset-transparent'
        : 'ring-2 ring-[#38BDF8] shadow-sm';
    }
    return 'hover:ring-1 hover:ring-[#38BDF8]/65';
  };

  const renderTransformGizmo = (
    layer: AnyLayerId,
    opts: {
      origX: number;
      origY: number;
      origWidth: number;
      origHeight: number;
      origScale?: number;
      origFontSize?: number;
      allowHeightResize?: boolean;
      allowWidthResize?: boolean;
      allowRotate?: boolean;
    }
  ) => {
    if (isExporting || selectedLayer !== layer || activeTool !== 'select' || editingTextId === layer) {
      return null;
    }
    const locked = isLayerLocked(layer);
    const invZoom = Math.max(0.55, Math.min(1.6, 1 / zoom));

    if (locked) {
      return (
        <div
          style={{ transform: `scale(${invZoom})`, transformOrigin: 'top right' }}
          className="pointer-events-none absolute -top-3.5 -right-3.5 w-6 h-6 rounded-full bg-[#F5B800] text-[#141716] flex items-center justify-center shadow-md z-50"
          title="طبقة مقفلة"
        >
          <Lock className="w-3.5 h-3.5" />
        </div>
      );
    }

    const handleClass =
      'absolute w-3 h-3 bg-white border-2 border-[#38BDF8] rounded-[2px] shadow-sm z-50';

    return (
      <>
        {opts.allowRotate !== false && (
          <div
            onPointerDown={(e) => {
              const parentBox = (e.currentTarget as HTMLElement).parentElement;
              startRotate(e, layer, parentBox);
            }}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            style={{
              transform: `translateX(-50%) scale(${invZoom})`,
              transformOrigin: 'bottom center',
            }}
            title="اسحب لتدوير الطبقة"
            className="absolute -top-9 left-1/2 flex flex-col items-center cursor-grab active:cursor-grabbing z-50"
          >
            <div className="w-6 h-6 rounded-full bg-[#181C1A] border-2 border-[#38BDF8] text-[#38BDF8] flex items-center justify-center shadow-md">
              <RotateCw className="w-3 h-3" />
            </div>
            <div className="w-[1.5px] h-3 bg-[#38BDF8]" />
          </div>
        )}

        {/* Corner Resize Handles */}
        {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => {
          const posStyle: React.CSSProperties = {
            top: corner.includes('n') ? -6 : undefined,
            bottom: corner.includes('s') ? -6 : undefined,
            left: corner.includes('w') ? -6 : undefined,
            right: corner.includes('e') ? -6 : undefined,
            cursor:
              corner === 'nw' || corner === 'se' ? 'nwse-resize' : 'nesw-resize',
            transform: `scale(${invZoom})`,
          };
          return (
            <div
              key={corner}
              style={posStyle}
              onPointerDown={(e) => startResize(e, layer, corner, opts)}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              className={handleClass}
            />
          );
        })}

        {/* Width Edge Handles (for text boxes & custom shapes) */}
        {opts.allowWidthResize && (
          <>
            <div
              style={{
                top: '50%',
                left: -5,
                transform: `translateY(-50%) scale(${invZoom})`,
                cursor: 'ew-resize',
              }}
              onPointerDown={(e) => startResize(e, layer, 'w', opts)}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              className="absolute w-2.5 h-5 bg-white border-2 border-[#38BDF8] rounded-full shadow-sm z-50"
            />
            <div
              style={{
                top: '50%',
                right: -5,
                transform: `translateY(-50%) scale(${invZoom})`,
                cursor: 'ew-resize',
              }}
              onPointerDown={(e) => startResize(e, layer, 'e', opts)}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              className="absolute w-2.5 h-5 bg-white border-2 border-[#38BDF8] rounded-full shadow-sm z-50"
            />
          </>
        )}
      </>
    );
  };

  const computeAutoFit = (cfg: TextLayerConfig): { fontSize: number; lineHeight: number } => {
    if (!design.context?.autoFitTypography) {
      return { fontSize: cfg.fontSize, lineHeight: cfg.lineHeight };
    }
    const len = cfg.text.trim().length;
    if (cfg.id === 'body') {
      return {
        fontSize: computeAutoFontSize(cfg.text, cfg.fontSize, 20),
        lineHeight: len > 180 ? Math.min(cfg.lineHeight, 1.55) : cfg.lineHeight,
      };
    }
    if (cfg.id === 'headline' && len > 28) {
      return {
        fontSize: computeAutoFontSize(cfg.text, cfg.fontSize, 32),
        lineHeight: cfg.lineHeight,
      };
    }
    return { fontSize: cfg.fontSize, lineHeight: cfg.lineHeight };
  };

  const hexToRgba = (hex: string, opacityPercent: number) => {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.substring(0, 2), 16) || 255;
    const g = parseInt(clean.substring(2, 4), 16) || 255;
    const b = parseInt(clean.substring(4, 6), 16) || 255;
    return `rgba(${r}, ${g}, ${b}, ${opacityPercent / 100})`;
  };

  const renderTextLayer = (cfg: TextLayerConfig) => {
    if (!cfg.visible) return null;
    const fitted = computeAutoFit(cfg);
    const meta = getLayerTransformMeta(design, cfg.id);
    const zIndex = getLayerZIndex(design, cfg.id);
    const shadow = cfg.shadowEnabled
      ? `0 4px ${cfg.shadowBlur}px ${cfg.shadowColor}`
      : 'none';
    const strokeStyle =
      cfg.strokeWidth > 0
        ? {
            WebkitTextStroke: `${cfg.strokeWidth}px ${cfg.strokeColor}`,
            paintOrder: 'stroke fill' as const,
          }
        : {};

    const lm = getLayerMotion(cfg.id);
    const finalOpacity = (lm.opacity * meta.opacity) / 100;
    const transformStr = [
      lm.translateX !== 0 || lm.translateY !== 0
        ? `translate(${lm.translateX}px, ${lm.translateY}px)`
        : '',
      lm.scale !== 1 ? `scale(${lm.scale})` : '',
      meta.rotation !== 0 ? `rotate(${meta.rotation}deg)` : '',
    ]
      .filter(Boolean)
      .join(' ');

    const isEditing = !isExporting && editingTextId === cfg.id;

    return (
      <div
        key={cfg.id}
        data-motion-layer={cfg.id}
        dir="rtl"
        onPointerDown={(e) => startDrag(e, cfg.id, cfg.x, cfg.y, cfg.width, fitted.fontSize * 2)}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onDoubleClick={(e) => {
          if (isExporting || isLayerLocked(cfg.id)) return;
          e.stopPropagation();
          setEditingTextId(cfg.id);
          setEditingDraft(cfg.text);
        }}
        style={{
          position: 'absolute',
          left: cfg.x,
          top: cfg.y,
          width: cfg.width,
          zIndex,
          fontSize: fitted.fontSize,
          fontFamily: `"${cfg.fontFamily}", "Cairo", sans-serif`,
          fontWeight: cfg.fontWeight,
          color: cfg.color,
          textAlign: cfg.align,
          lineHeight: fitted.lineHeight,
          letterSpacing: cfg.letterSpacing ? `${cfg.letterSpacing}px` : undefined,
          textShadow: shadow,
          cursor: isExporting ? 'default' : activeTool === 'hand' ? 'grab' : isLayerLocked(cfg.id) ? 'not-allowed' : 'move',
          userSelect: isEditing ? 'text' : 'none',
          whiteSpace: 'pre-wrap',
          opacity: finalOpacity,
          mixBlendMode: meta.blendMode,
          transform: transformStr || undefined,
          backgroundColor: cfg.backdropEnabled
            ? hexToRgba(cfg.backdropColor, cfg.backdropOpacity)
            : 'transparent',
          backdropFilter: cfg.backdropEnabled ? 'blur(8px)' : undefined,
          padding: cfg.backdropEnabled ? '20px 26px' : '4px 6px',
          borderRadius: cfg.backdropEnabled ? '20px' : '8px',
          boxShadow: cfg.backdropEnabled ? '0 10px 30px rgba(0,0,0,0.08)' : undefined,
          ...strokeStyle,
        }}
        className={`transition-shadow duration-100 ${selectionRingClass(cfg.id)}`}
      >
        {isEditing ? (
          <textarea
            autoFocus
            dir="rtl"
            value={editingDraft}
            onPointerDown={(e) => e.stopPropagation()}
            onChange={(e) => setEditingDraft(e.target.value)}
            onBlur={() => {
              onInlineEditText?.(cfg.id, editingDraft);
              setEditingTextId(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setEditingTextId(null);
              }
            }}
            rows={Math.max(2, editingDraft.split('\n').length)}
            style={{
              width: '100%',
              background: 'rgba(15, 23, 42, 0.72)',
              color: '#FFFFFF',
              border: '2px solid #38BDF8',
              borderRadius: 10,
              padding: '6px 10px',
              outline: 'none',
              font: 'inherit',
              textAlign: cfg.align,
              lineHeight: 'inherit',
            }}
          />
        ) : (
          cfg.text
        )}
        {renderTransformGizmo(cfg.id, {
          origX: cfg.x,
          origY: cfg.y,
          origWidth: cfg.width,
          origHeight: fitted.fontSize * 1.5,
          origFontSize: cfg.fontSize,
          allowWidthResize: true,
        })}
      </div>
    );
  };

  const renderCustomLayer = (layer: CustomCanvasLayer) => {
    if (!layer.visible) return null;
    const zIndex = getLayerZIndex(design, layer.id);
    const isEditing = !isExporting && editingTextId === layer.id;

    if (layer.kind === 'text') {
      const shadow = layer.shadowEnabled
        ? `0 4px ${layer.shadowBlur ?? 12}px ${layer.shadowColor || 'rgba(0,0,0,0.65)'}`
        : 'none';
      const strokeStyle =
        (layer.strokeWidth ?? 0) > 0
          ? {
              WebkitTextStroke: `${layer.strokeWidth}px ${layer.strokeColor || '#1E2421'}`,
              paintOrder: 'stroke fill' as const,
            }
          : {};

      return (
        <div
          key={layer.id}
          dir="rtl"
          onPointerDown={(e) => startDrag(e, layer.id, layer.x, layer.y, layer.width, layer.height)}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onDoubleClick={(e) => {
            if (isExporting || isLayerLocked(layer.id)) return;
            e.stopPropagation();
            setEditingTextId(layer.id);
            setEditingDraft(layer.text || '');
          }}
          style={{
            position: 'absolute',
            left: layer.x,
            top: layer.y,
            width: layer.width,
            zIndex,
            fontSize: layer.fontSize ?? 48,
            fontFamily: `"${layer.fontFamily || 'Cairo'}", "Cairo", sans-serif`,
            fontWeight: layer.fontWeight ?? 800,
            color: layer.color || '#FFFFFF',
            textAlign: layer.align || 'center',
            lineHeight: layer.lineHeight ?? 1.35,
            letterSpacing: layer.letterSpacing ? `${layer.letterSpacing}px` : undefined,
            textShadow: shadow,
            opacity: layer.opacity / 100,
            mixBlendMode: layer.blendMode,
            transform: layer.rotation ? `rotate(${layer.rotation}deg)` : undefined,
            cursor: isExporting ? 'default' : activeTool === 'hand' ? 'grab' : isLayerLocked(layer.id) ? 'not-allowed' : 'move',
            userSelect: isEditing ? 'text' : 'none',
            whiteSpace: 'pre-wrap',
            backgroundColor: layer.backdropEnabled
              ? hexToRgba(layer.backdropColor || '#1B7F3A', layer.backdropOpacity ?? 75)
              : 'transparent',
            backdropFilter: layer.backdropEnabled ? 'blur(8px)' : undefined,
            padding: layer.backdropEnabled ? '16px 22px' : '4px 6px',
            borderRadius: layer.backdropEnabled ? '18px' : '8px',
            ...strokeStyle,
          }}
          className={`transition-shadow duration-100 ${selectionRingClass(layer.id)}`}
        >
          {isEditing ? (
            <textarea
              autoFocus
              dir="rtl"
              value={editingDraft}
              onPointerDown={(e) => e.stopPropagation()}
              onChange={(e) => setEditingDraft(e.target.value)}
              onBlur={() => {
                onInlineEditText?.(layer.id, editingDraft);
                setEditingTextId(null);
              }}
              rows={Math.max(2, editingDraft.split('\n').length)}
              style={{
                width: '100%',
                background: 'rgba(15, 23, 42, 0.72)',
                color: '#FFFFFF',
                border: '2px solid #38BDF8',
                borderRadius: 10,
                padding: '6px 10px',
                outline: 'none',
                font: 'inherit',
                textAlign: layer.align || 'center',
              }}
            />
          ) : (
            layer.text || 'نص جديد'
          )}
          {renderTransformGizmo(layer.id, {
            origX: layer.x,
            origY: layer.y,
            origWidth: layer.width,
            origHeight: layer.height,
            origFontSize: layer.fontSize ?? 48,
            allowWidthResize: true,
          })}
        </div>
      );
    }

    if (layer.kind === 'shape') {
      const variant = layer.shapeVariant || 'rounded';
      const borderRadius =
        variant === 'circle'
          ? '9999px'
          : variant === 'pill'
            ? '9999px'
            : variant === 'rect'
              ? '0px'
              : `${layer.borderRadius ?? 24}px`;

      return (
        <div
          key={layer.id}
          onPointerDown={(e) => startDrag(e, layer.id, layer.x, layer.y, layer.width, layer.height)}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          style={{
            position: 'absolute',
            left: layer.x,
            top: layer.y,
            width: layer.width,
            height: layer.height,
            zIndex,
            opacity: layer.opacity / 100,
            mixBlendMode: layer.blendMode,
            transform: layer.rotation ? `rotate(${layer.rotation}deg)` : undefined,
            cursor: isExporting ? 'default' : activeTool === 'hand' ? 'grab' : isLayerLocked(layer.id) ? 'not-allowed' : 'move',
            userSelect: 'none',
          }}
          className={selectionRingClass(layer.id)}
        >
          {variant === 'badge-star' ? (
            <div
              className="w-full h-full"
              style={{
                filter: layer.shadow ? 'drop-shadow(0 12px 24px rgba(0,0,0,0.28))' : undefined,
              }}
            >
              <StarSealSvg
                fill={layer.fillColor || '#F5B800'}
                stroke={layer.borderColor || '#FFFFFF'}
                strokeWidth={layer.borderWidth ?? 3}
              />
            </div>
          ) : (
            <div
              className="w-full h-full"
              style={{
                background: layer.fillGradient || layer.fillColor || '#1B7F3A',
                borderRadius,
                border:
                  (layer.borderWidth ?? 0) > 0
                    ? `${layer.borderWidth}px solid ${layer.borderColor || '#FFFFFF'}`
                    : undefined,
                boxShadow: layer.shadow ? '0 14px 32px rgba(0,0,0,0.24)' : undefined,
              }}
            />
          )}
          {renderTransformGizmo(layer.id, {
            origX: layer.x,
            origY: layer.y,
            origWidth: layer.width,
            origHeight: layer.height,
            allowWidthResize: true,
          })}
        </div>
      );
    }

    // kind === 'image'
    const imgFilter = `brightness(${layer.brightness ?? 100}%) contrast(${layer.contrast ?? 100}%) saturate(${layer.saturate ?? 100}%) blur(${layer.blur ?? 0}px)${
      layer.shadow ? ' drop-shadow(0 14px 24px rgba(0,0,0,0.28))' : ''
    }`;
    const flipTransform = `${layer.flipX ? 'scaleX(-1)' : ''} ${layer.flipY ? 'scaleY(-1)' : ''}`.trim();

    return (
      <div
        key={layer.id}
        onPointerDown={(e) => startDrag(e, layer.id, layer.x, layer.y, layer.width, layer.height)}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        style={{
          position: 'absolute',
          left: layer.x,
          top: layer.y,
          width: layer.width,
          height: layer.height,
          zIndex,
          opacity: layer.opacity / 100,
          mixBlendMode: layer.blendMode,
          transform: layer.rotation ? `rotate(${layer.rotation}deg)` : undefined,
          cursor: isExporting ? 'default' : activeTool === 'hand' ? 'grab' : isLayerLocked(layer.id) ? 'not-allowed' : 'move',
          userSelect: 'none',
        }}
        className={selectionRingClass(layer.id)}
      >
        <div
          className="w-full h-full overflow-hidden"
          style={{
            borderRadius: `${layer.borderRadius ?? 12}px`,
            border:
              (layer.borderWidth ?? 0) > 0
                ? `${layer.borderWidth}px solid ${layer.borderColor || '#FFFFFF'}`
                : undefined,
          }}
        >
          {layer.imageUrl && (
            <img
              src={layer.imageUrl}
              alt={layer.name}
              className="w-full h-full pointer-events-none"
              style={{
                objectFit: layer.objectFit || 'contain',
                filter: imgFilter,
                transform: flipTransform || undefined,
              }}
            />
          )}
        </div>
        {renderTransformGizmo(layer.id, {
          origX: layer.x,
          origY: layer.y,
          origWidth: layer.width,
          origHeight: layer.height,
        })}
      </div>
    );
  };

  // Ruler tick values
  const xTicks = useMemo(() => {
    const list: number[] = [];
    for (let px = 0; px <= ratio.width; px += 200) list.push(px);
    return list;
  }, [ratio.width]);

  const yTicks = useMemo(() => {
    const list: number[] = [];
    for (let px = 0; px <= ratio.height; px += 200) list.push(px);
    return list;
  }, [ratio.height]);

  const productMeta = getLayerTransformMeta(design, 'productImage');
  const groomMeta = getLayerTransformMeta(design, 'groomPhoto');
  const stripMeta = getLayerTransformMeta(design, 'featureStrip');
  const weightMeta = getLayerTransformMeta(design, 'weightBadge');
  const logoMeta = getLayerTransformMeta(design, 'logoBlock');
  const tollMeta = getLayerTransformMeta(design, 'tollFreeBadge');
  const socialMeta = getLayerTransformMeta(design, 'socialBlock');

  return (
    <div
      className={`relative flex items-center justify-center p-3 sm:p-6 md:p-8 min-h-full min-w-full touch-pan-x touch-pan-y select-none ${
        activeTool === 'hand' ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
      onClick={() => {
        setEditingTextId(null);
        onSelectLayer(null);
      }}
    >
      {/* Wrapper including Rulers + Scaled Artboard */}
      <div className="relative flex flex-col items-start" dir="ltr">
        {/* Horizontal Pixel Ruler */}
        {!isExporting && showRulers && (
          <div
            style={{ width: ratio.width * zoom, marginLeft: 22 }}
            className="h-5 mb-1 relative border-b border-black/15 dark:border-white/15 bg-black/5 dark:bg-[#181C1A]/90 text-[9px] font-mono tabular-nums text-[#5F6D64] dark:text-[#8E9B93] select-none overflow-hidden rounded-t-xs"
          >
            {xTicks.map((px) => (
              <div
                key={px}
                style={{ left: px * zoom }}
                className="absolute top-0 bottom-0 border-l border-black/20 dark:border-white/20 pl-1 pt-0.5 leading-none"
              >
                {px}
              </div>
            ))}
          </div>
        )}

        <div className="flex items-start">
          {/* Vertical Pixel Ruler */}
          {!isExporting && showRulers && (
            <div
              style={{ height: ratio.height * zoom }}
              className="w-5 mr-1 relative border-r border-black/15 dark:border-white/15 bg-black/5 dark:bg-[#181C1A]/90 text-[9px] font-mono tabular-nums text-[#5F6D64] dark:text-[#8E9B93] select-none overflow-hidden rounded-l-xs shrink-0"
            >
              {yTicks.map((px) => (
                <div
                  key={px}
                  style={{ top: px * zoom }}
                  className="absolute left-0 right-0 border-t border-black/20 dark:border-white/20 pt-0.5 text-center leading-none"
                >
                  {px}
                </div>
              ))}
            </div>
          )}

          {/* Scaled layout box so scrollbars reflect zoomed dimensions */}
          <div
            dir="ltr"
            style={{
              width: ratio.width * zoom,
              height: ratio.height * zoom,
              position: 'relative',
              flexShrink: 0,
            }}
            className="shadow-[0_28px_80px_rgba(0,0,0,0.45)] ring-1 ring-black/15 dark:ring-white/15 rounded-xs overflow-visible bg-white"
          >
            {/* Full 1080px Coordinate Artboard */}
            <div
              ref={exportRef}
              dir="ltr"
              style={{
                width: ratio.width,
                height: ratio.height,
                transform: `scale(${zoom})`,
                transformOrigin: 'top left',
                position: 'absolute',
                top: 0,
                left: 0,
                overflow: 'hidden',
                backgroundColor: design.background.baseColor,
              }}
            >
              {/* 1 & 2. Background Layer + Readability Guard Scrims */}
              <div
                data-motion-layer="bg"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingTextId(null);
                  onSelectLayer('background');
                }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 1,
                  transform:
                    bgMotion.translateX !== 0 || bgMotion.translateY !== 0 || bgMotion.scale !== 1
                      ? `translate(${bgMotion.translateX}px, ${bgMotion.translateY}px) scale(${bgMotion.scale})`
                      : undefined,
                  transformOrigin: 'center center',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    filter: bgFilter,
                    transform: design.background.blur > 0 ? 'scale(1.03)' : undefined,
                  }}
                >
                  {design.background.customUrl ? (
                    <img
                      src={design.background.customUrl}
                      alt="خلفية التصميم"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <SceneArtwork
                      presetScene={design.background.presetScene}
                      baseColor={design.background.baseColor}
                      accentColor={design.background.accentColor}
                    />
                  )}
                </div>

                {design.background.topScrimOpacity > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '38%',
                      pointerEvents: 'none',
                      background: `linear-gradient(to bottom, ${design.background.scrimColor}, transparent)`,
                      opacity: design.background.topScrimOpacity / 100,
                    }}
                  />
                )}
                {design.background.bottomScrimOpacity > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: '36%',
                      pointerEvents: 'none',
                      background: `linear-gradient(to top, ${design.background.scrimColor}, transparent)`,
                      opacity: design.background.bottomScrimOpacity / 100,
                    }}
                  />
                )}
              </div>

              {/* Subtle Ambient Golden Glow Overlay */}
              {activeMotionPreset !== 'none' &&
                design.motion?.ambientGlow &&
                motionProgress !== null && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      zIndex: 4,
                      background: `radial-gradient(circle at ${
                        25 + 50 * (0.5 + 0.5 * Math.sin(motionProgress * Math.PI * 2))
                      }% ${20 + 15 * Math.cos(motionProgress * Math.PI * 2)}%, rgba(245, 184, 0, 0.16) 0%, rgba(245, 184, 0, 0.04) 42%, transparent 70%)`,
                    }}
                  />
                )}

              {/* 3. Product Layer */}
              {design.product.visible && design.product.presetId !== 'none' && (() => {
                const pm = getLayerMotion('productImage');
                const zIndex = getLayerZIndex(design, 'productImage');
                const productBaseWidth =
                  design.product.presetId === 'liver-cylinder' ||
                  design.product.presetId === 'chicken-cylinder'
                    ? 260
                    : design.product.presetId === 'chicken-breasts-bag' ||
                        design.product.presetId === 'chicken-thighs-bag' ||
                        design.product.presetId === 'chicken-wings-bag' ||
                        design.product.presetId === 'chicken-fillet-pack' ||
                        design.product.presetId === 'chicken-tray' ||
                        design.product.presetId === 'egg-tray'
                      ? 440
                      : design.product.presetId === 'chilled-chicken-whole'
                        ? 420
                        : 400;
                const productBaseHeight =
                  design.product.presetId === 'liver-cylinder' ||
                  design.product.presetId === 'chicken-cylinder'
                    ? 540
                    : design.product.presetId === 'chicken-dome-bag'
                      ? 500
                      : design.product.presetId === 'chicken-breasts-bag' ||
                          design.product.presetId === 'chicken-thighs-bag' ||
                          design.product.presetId === 'chicken-wings-bag' ||
                          design.product.presetId === 'chicken-fillet-pack'
                        ? 340
                        : design.product.presetId === 'chicken-tray'
                          ? 330
                          : design.product.presetId === 'chilled-chicken-whole'
                            ? 400
                            : design.product.presetId === 'egg-tray'
                              ? 380
                              : design.product.presetId === 'egg-bowl'
                                ? 330
                                : 560;
                return (
                  <div
                    data-motion-layer="productImage"
                    onPointerDown={(e) =>
                      startDrag(
                        e,
                        'productImage',
                        design.product.x,
                        design.product.y,
                        productBaseWidth * design.product.scale,
                        productBaseHeight * design.product.scale
                      )
                    }
                    onPointerMove={handlePointerMove}
                    onPointerUp={endDrag}
                    style={{
                      position: 'absolute',
                      left: design.product.x,
                      top: design.product.y,
                      width: productBaseWidth,
                      zIndex,
                      opacity: (pm.opacity * productMeta.opacity) / 100,
                      mixBlendMode: productMeta.blendMode,
                      transform: `translate(${pm.translateX}px, ${pm.translateY}px) scale(${
                        design.product.scale * pm.scale
                      }) rotate(${productMeta.rotation}deg)`,
                      transformOrigin: 'top left',
                      cursor: isExporting ? 'default' : activeTool === 'hand' ? 'grab' : isLayerLocked('productImage') ? 'not-allowed' : 'move',
                      userSelect: 'none',
                    }}
                    className={`relative rounded-xl ${selectionRingClass('productImage')}`}
                  >
                    {design.product.softBackdrop && (
                      <div
                        className="pointer-events-none absolute -inset-12 rounded-full"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(255,255,255,0.62) 0%, rgba(255,248,225,0.26) 46%, transparent 74%)',
                        }}
                      />
                    )}

                    {design.product.groundedShadow && (
                      <div
                        className="pointer-events-none absolute"
                        style={{
                          left: '12%',
                          width: '76%',
                          bottom: -14,
                          height: 36,
                          borderRadius: '9999px',
                          background:
                            'radial-gradient(ellipse at center, rgba(16, 22, 18, 0.46) 0%, rgba(16, 22, 18, 0.16) 54%, transparent 78%)',
                          filter: 'blur(7px)',
                        }}
                      />
                    )}

                    <div
                      style={{
                        position: 'relative',
                        filter: `brightness(${design.product.brightness}%) contrast(${
                          design.product.contrast + Math.round((design.product.sharpness ?? 0) * 0.25)
                        }%) saturate(${design.product.saturate ?? 100}%) hue-rotate(${
                          design.product.hueRotate ?? 0
                        }deg)${
                          design.product.shadow ? ' drop-shadow(0 20px 28px rgba(0,0,0,0.30))' : ''
                        }`,
                      }}
                    >
                      {design.product.customUrl ? (
                        <div className="relative">
                          <img
                            src={design.product.customUrl}
                            alt="صورة المنتج"
                            className="w-full h-auto object-contain pointer-events-none"
                          />

                          {(() => {
                            const emb = { ...DEFAULT_PRODUCT_EMBLEM, ...design.product.emblem };
                            if (!emb.visible || !emb.showOnCustomProduct || emb.preset === 'none') {
                              return null;
                            }
                            return (
                              <div className="pointer-events-none absolute inset-x-0 top-[14%] flex justify-center">
                                <div className="w-[54%] aspect-square">
                                  <ProductEmblemOverlaySvg
                                    emblem={emb}
                                    customCompanyLogoUrl={
                                      lockedLogo.imageDataUrl || brand.customLogoUrl
                                    }
                                    className="w-full h-full"
                                  />
                                </div>
                              </div>
                            );
                          })()}

                          {design.product.packagingCopy?.enabled &&
                            Boolean(design.product.packagingCopy.overlayOnCustomImage) && (() => {
                              const pkgColors = {
                                ...DEFAULT_PACKAGING_COLORS,
                                ...design.product.packagingColors,
                              };
                              return (
                                <div
                                  className="pointer-events-none absolute left-1/2 bottom-[14%] -translate-x-1/2 w-[84%] p-3.5 rounded-2xl backdrop-blur-md border-2 text-center space-y-1.5"
                                  style={{
                                    backgroundColor: `${pkgColors.bagBaseColor}F0`,
                                    borderColor: `${pkgColors.stripePrimaryColor}75`,
                                    boxShadow: '0 14px 30px rgba(0,0,0,0.24)',
                                  }}
                                >
                                  <div className="flex items-center justify-between gap-1 px-1">
                                    <span
                                      className="px-2.5 py-0.5 rounded-full text-white text-[12px] font-extrabold"
                                      style={{ backgroundColor: pkgColors.brandTitleColor }}
                                    >
                                      {design.product.packagingCopy.brandTitle || 'الزيلعي'}
                                    </span>
                                    <span
                                      className="px-2.5 py-0.5 rounded-full text-white text-[11px] font-extrabold tabular-nums"
                                      style={{ backgroundColor: pkgColors.weightBadgeColor }}
                                    >
                                      {design.product.packagingCopy.weightLabel?.trim() ||
                                        design.weightBadge.text ||
                                        '1000g'}
                                    </span>
                                  </div>
                                  <div className="text-[13px] font-extrabold text-[#1E2421]">
                                    {design.product.packagingCopy.productType || 'دجاج مجمد فاخر'}
                                  </div>
                                  <div
                                    className="text-[11px] font-bold"
                                    style={{ color: pkgColors.badgePrimaryColor }}
                                  >
                                    {design.product.packagingCopy.badgePrimary || 'بلدي 100%'} ·{' '}
                                    {design.product.packagingCopy.tagline || 'جودة مضمونة'}
                                  </div>
                                  <div className="flex items-center justify-center gap-1.5 pt-0.5 text-[9.5px] font-bold text-white">
                                      <span
                                      className="px-2 py-0.5 rounded"
                                      style={{ backgroundColor: pkgColors.badge1Color }}
                                    >
                                      {design.product.packagingCopy.badge1 || 'مغذي نباتياً'}
                                    </span>
                                    <span
                                      className="px-2 py-0.5 rounded text-white"
                                      style={{ backgroundColor: pkgColors.badge2Color }}
                                    >
                                      {design.product.packagingCopy.badge2 || 'درجة أولى'}
                                    </span>
                                    <span
                                      className="px-2 py-0.5 rounded"
                                      style={{ backgroundColor: pkgColors.badge3Color }}
                                    >
                                      {design.product.packagingCopy.badge3 || 'مذبوح باليد'}
                                    </span>
                                  </div>
                                </div>
                              );
                            })()}
                        </div>
                      ) : design.product.presetId === 'egg-tray' ? (
                        <div className="relative">
                          <ZailaiEggTraySvg
                            packagingCopy={design.product.packagingCopy}
                            emblem={design.product.emblem}
                            packagingColors={design.product.packagingColors}
                            customCompanyLogoUrl={lockedLogo.imageDataUrl || brand.customLogoUrl}
                            fallbackWeight={
                              design.mode === 'products' && design.weightBadge.visible
                                ? design.weightBadge.text
                                : undefined
                            }
                            className="w-full h-auto pointer-events-none"
                          />
                          {(() => {
                            const emb = { ...DEFAULT_PRODUCT_EMBLEM, ...design.product.emblem };
                            if (!emb.visible || !emb.showOnCustomProduct || emb.preset === 'none') {
                              return null;
                            }
                            return (
                              <div className="pointer-events-none absolute inset-x-0 top-[6%] flex justify-center">
                                <div className="w-[46%] aspect-square">
                                  <ProductEmblemOverlaySvg
                                    emblem={emb}
                                    customCompanyLogoUrl={
                                      lockedLogo.imageDataUrl || brand.customLogoUrl
                                    }
                                    className="w-full h-full"
                                  />
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      ) : design.product.presetId === 'egg-bowl' ? (
                        <div className="relative">
                          <FreshEggsBowlSvg
                            className="w-full h-auto pointer-events-none"
                            weightLabel={
                              design.mode === 'products' && design.weightBadge.visible
                                ? design.product.packagingCopy?.enabled &&
                                  design.product.packagingCopy.weightLabel?.trim()
                                  ? design.product.packagingCopy.weightLabel
                                  : design.weightBadge.text
                                : undefined
                            }
                            badgeColor={
                              design.product.packagingColors?.weightBadgeColor ||
                              design.weightBadge.bgColor
                            }
                          />
                          {(() => {
                            const emb = { ...DEFAULT_PRODUCT_EMBLEM, ...design.product.emblem };
                            if (!emb.visible || !emb.showOnCustomProduct || emb.preset === 'none') {
                              return null;
                            }
                            return (
                              <div className="pointer-events-none absolute inset-x-0 top-[6%] flex justify-center">
                                <div className="w-[46%] aspect-square">
                                  <ProductEmblemOverlaySvg
                                    emblem={emb}
                                    customCompanyLogoUrl={
                                      lockedLogo.imageDataUrl || brand.customLogoUrl
                                    }
                                    className="w-full h-full"
                                  />
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      ) : design.product.presetId === 'chilled-chicken-whole' ? (
                        <ZailaiChilledWholeChickenSvg
                          packagingCopy={design.product.packagingCopy}
                          emblem={design.product.emblem}
                          packagingColors={design.product.packagingColors}
                          customCompanyLogoUrl={lockedLogo.imageDataUrl || brand.customLogoUrl}
                          fallbackWeight={design.weightBadge.text}
                          className="w-full h-auto pointer-events-none"
                        />
                      ) : design.product.presetId === 'liver-cylinder' ? (
                        <ZailaiCylinderRollSvg
                          variant="liver"
                          packagingCopy={design.product.packagingCopy}
                          emblem={design.product.emblem}
                          packagingColors={design.product.packagingColors}
                          customCompanyLogoUrl={lockedLogo.imageDataUrl || brand.customLogoUrl}
                          fallbackWeight={design.weightBadge.text}
                          className="w-full h-auto pointer-events-none"
                        />
                      ) : design.product.presetId === 'chicken-cylinder' ? (
                        <ZailaiCylinderRollSvg
                          variant="minced"
                          packagingCopy={design.product.packagingCopy}
                          emblem={design.product.emblem}
                          packagingColors={design.product.packagingColors}
                          customCompanyLogoUrl={lockedLogo.imageDataUrl || brand.customLogoUrl}
                          fallbackWeight={design.weightBadge.text}
                          className="w-full h-auto pointer-events-none"
                        />
                      ) : design.product.presetId === 'chicken-gold-bag' ? (
                        <ZailaiGoldChickenBagSvg
                          packagingCopy={design.product.packagingCopy}
                          emblem={design.product.emblem}
                          packagingColors={design.product.packagingColors}
                          customCompanyLogoUrl={lockedLogo.imageDataUrl || brand.customLogoUrl}
                          fallbackWeight={design.weightBadge.text}
                          className="w-full h-auto pointer-events-none"
                        />
                      ) : design.product.presetId === 'chicken-dome-bag' ? (
                        <ZailaiDomeBagSvg
                          packagingCopy={design.product.packagingCopy}
                          emblem={design.product.emblem}
                          packagingColors={design.product.packagingColors}
                          customCompanyLogoUrl={lockedLogo.imageDataUrl || brand.customLogoUrl}
                          fallbackWeight={design.weightBadge.text}
                          className="w-full h-auto pointer-events-none"
                        />
                      ) : design.product.presetId === 'chicken-breasts-bag' ? (
                        <ZailaiBreastsBagSvg
                          packagingCopy={design.product.packagingCopy}
                          emblem={design.product.emblem}
                          packagingColors={design.product.packagingColors}
                          customCompanyLogoUrl={lockedLogo.imageDataUrl || brand.customLogoUrl}
                          fallbackWeight={design.weightBadge.text}
                          className="w-full h-auto pointer-events-none"
                        />
                      ) : design.product.presetId === 'chicken-thighs-bag' ? (
                        <ZailaiThighsBagSvg
                          packagingCopy={design.product.packagingCopy}
                          emblem={design.product.emblem}
                          packagingColors={design.product.packagingColors}
                          customCompanyLogoUrl={lockedLogo.imageDataUrl || brand.customLogoUrl}
                          fallbackWeight={design.weightBadge.text}
                          className="w-full h-auto pointer-events-none"
                        />
                      ) : design.product.presetId === 'chicken-wings-bag' ? (
                        <ZailaiWingsBagSvg
                          packagingCopy={design.product.packagingCopy}
                          emblem={design.product.emblem}
                          packagingColors={design.product.packagingColors}
                          customCompanyLogoUrl={lockedLogo.imageDataUrl || brand.customLogoUrl}
                          fallbackWeight={design.weightBadge.text}
                          className="w-full h-auto pointer-events-none"
                        />
                      ) : design.product.presetId === 'chicken-fillet-pack' ? (
                        <ZailaiFilletPackSvg
                          packagingCopy={design.product.packagingCopy}
                          emblem={design.product.emblem}
                          packagingColors={design.product.packagingColors}
                          customCompanyLogoUrl={lockedLogo.imageDataUrl || brand.customLogoUrl}
                          fallbackWeight={design.weightBadge.text}
                          className="w-full h-auto pointer-events-none"
                        />
                      ) : design.product.presetId === 'chicken-tray' ? (
                        <ZailaiLiverTraySvg
                          packagingCopy={design.product.packagingCopy}
                          emblem={design.product.emblem}
                          packagingColors={design.product.packagingColors}
                          customCompanyLogoUrl={lockedLogo.imageDataUrl || brand.customLogoUrl}
                          fallbackWeight={design.weightBadge.text}
                          className="w-full h-auto pointer-events-none"
                        />
                      ) : (
                        <ZailaiChickenBagSvg
                          packagingCopy={design.product.packagingCopy}
                          emblem={design.product.emblem}
                          packagingColors={design.product.packagingColors}
                          customCompanyLogoUrl={lockedLogo.imageDataUrl || brand.customLogoUrl}
                          fallbackWeight={design.weightBadge.text}
                          className="w-full h-auto pointer-events-none"
                        />
                      )}
                    </div>

                    {renderTransformGizmo('productImage', {
                      origX: design.product.x,
                      origY: design.product.y,
                      origWidth: productBaseWidth,
                      origHeight: productBaseHeight,
                      origScale: design.product.scale,
                    })}
                  </div>
                );
              })()}

              {/* 3.5 Wedding Groom Photo Luxury Frames */}
              {design.mode === 'weddings' &&
                design.groomPhoto?.visible &&
                (design.groomPhoto.url || !isExporting) && (() => {
                  const gm = getLayerMotion('groomPhoto');
                  const zIndex = getLayerZIndex(design, 'groomPhoto');
                  const shape = design.groomPhoto.frameShape || 'arch';
                  const isTall =
                    shape === 'cutout-fade' || shape === 'arch' || shape === 'emerald-arch';
                  const frameWidth = design.groomPhoto.size;
                  const frameHeight =
                    shape === 'cutout-fade'
                      ? Math.round(frameWidth * 1.38)
                      : shape === 'emerald-arch'
                        ? Math.round(frameWidth * 1.24)
                        : frameWidth;
                  const transformStr = [
                    gm.translateX !== 0 || gm.translateY !== 0 || gm.scale !== 1
                      ? `translate(${gm.translateX}px, ${gm.translateY}px) scale(${gm.scale})`
                      : '',
                    groomMeta.rotation !== 0 ? `rotate(${groomMeta.rotation}deg)` : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  const isCutout = shape === 'cutout-fade';
                  const isRoyalPearl = shape === 'royal-pearl';
                  const isEmeraldArch = shape === 'emerald-arch';
                  const isOctagon = shape === 'octagon-gold';

                  const outerRadius =
                    shape === 'circle' || isRoyalPearl
                      ? '9999px'
                      : isOctagon
                        ? '0px'
                        : isCutout
                          ? '28px'
                          : '9999px 9999px 26px 26px';

                  const innerRadius =
                    shape === 'circle' || isRoyalPearl
                      ? '9999px'
                      : isOctagon
                        ? '0px'
                        : isCutout
                          ? '24px'
                          : '9999px 9999px 20px 20px';

                  const octagonClip =
                    'polygon(29% 0%, 71% 0%, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0% 71%, 0% 29%)';

                  const outerBg = isCutout
                    ? 'transparent'
                    : isEmeraldArch
                      ? 'linear-gradient(145deg, #103B24 0%, #D4A843 50%, #103B24 100%)'
                      : isRoyalPearl
                        ? 'linear-gradient(135deg, #F5D98B 0%, #B88628 52%, #6E4C14 100%)'
                        : 'linear-gradient(135deg, #F5B800 0%, #C89B3C 55%, #8C6226 100%)';

                  return (
                    <div
                      data-motion-layer="groomPhoto"
                      onPointerDown={(e) =>
                        startDrag(
                          e,
                          'groomPhoto',
                          design.groomPhoto!.x,
                          design.groomPhoto!.y,
                          frameWidth,
                          frameHeight
                        )
                      }
                      onPointerMove={handlePointerMove}
                      onPointerUp={endDrag}
                      style={{
                        position: 'absolute',
                        left: design.groomPhoto.x,
                        top: design.groomPhoto.y,
                        width: frameWidth,
                        height: frameHeight,
                        zIndex,
                        opacity: (gm.opacity * groomMeta.opacity) / 100,
                        mixBlendMode: groomMeta.blendMode,
                        transform: transformStr || undefined,
                        cursor: isExporting
                          ? 'default'
                          : activeTool === 'hand'
                            ? 'grab'
                            : isLayerLocked('groomPhoto')
                              ? 'not-allowed'
                              : 'move',
                        userSelect: 'none',
                        padding: isCutout ? 0 : isRoyalPearl ? 16 : 8,
                        background: outerBg,
                        boxShadow: isCutout
                          ? 'none'
                          : isRoyalPearl
                            ? '0 18px 42px rgba(48, 34, 10, 0.34)'
                            : '0 14px 32px rgba(96, 66, 20, 0.24)',
                        borderRadius: outerRadius,
                        clipPath: isOctagon ? octagonClip : undefined,
                      }}
                      className={selectionRingClass('groomPhoto')}
                    >
                      {/* Royal Pearl Decorative Beaded Ring */}
                      {isRoyalPearl && (
                        <svg
                          viewBox="0 0 200 200"
                          className="pointer-events-none absolute inset-0 w-full h-full"
                        >
                          <circle
                            cx="100"
                            cy="100"
                            r="96"
                            fill="none"
                            stroke="#103B24"
                            strokeWidth="4"
                          />
                          <circle
                            cx="100"
                            cy="100"
                            r="91"
                            fill="none"
                            stroke="#FFFDF4"
                            strokeWidth="4.5"
                            strokeDasharray="1.5 9.5"
                            strokeLinecap="round"
                          />
                          <circle
                            cx="100"
                            cy="100"
                            r="85"
                            fill="none"
                            stroke="#F5D98B"
                            strokeWidth="2"
                          />
                        </svg>
                      )}

                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          overflow: 'hidden',
                          position: 'relative',
                          backgroundColor: isCutout ? 'transparent' : '#FAF5EB',
                          border: isCutout
                            ? 'none'
                            : isEmeraldArch
                              ? '3px solid #E7C873'
                              : '3px solid #FFFDF8',
                          borderRadius: innerRadius,
                          clipPath: isOctagon ? octagonClip : undefined,
                          WebkitMaskImage: isCutout
                            ? 'linear-gradient(to bottom, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 100%)'
                            : undefined,
                          maskImage: isCutout
                            ? 'linear-gradient(to bottom, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 100%)'
                            : undefined,
                        }}
                        className="flex items-center justify-center"
                      >
                        {design.groomPhoto.url ? (
                          <>
                            <img
                              src={design.groomPhoto.url}
                              alt={design.context.groomName || 'صورة العريس'}
                              className="w-full h-full object-cover pointer-events-none"
                              style={{
                                objectPosition: isTall ? 'center top' : 'center center',
                                transform: `translate(${design.groomPhoto.panX}px, ${design.groomPhoto.panY}px) scale(${design.groomPhoto.zoom})`,
                                transformOrigin: 'center center',
                              }}
                            />
                            {design.groomPhoto.vignette && !isCutout && (
                              <div
                                className="pointer-events-none absolute inset-0"
                                style={{
                                  background:
                                    'radial-gradient(circle, transparent 58%, rgba(28, 22, 12, 0.42) 100%)',
                                }}
                              />
                            )}
                          </>
                        ) : (
                          <div
                            dir="rtl"
                            className={`flex flex-col items-center justify-center w-full h-full text-center px-4 font-bold text-[17px] leading-snug ${
                              isCutout
                                ? 'bg-[#FFFDF7]/55 border-2 border-dashed border-[#C89B3C]/65 rounded-3xl text-[#8C6226]'
                                : 'text-[#8C6226]/80'
                            }`}
                          >
                            <svg
                              viewBox="0 0 80 80"
                              className="w-16 h-16 mb-2 opacity-35"
                              fill="none"
                            >
                              <circle cx="40" cy="26" r="14" fill="#8C6226" />
                              <path
                                d="M 14 70 C 16 50, 26 44, 40 44 C 54 44, 64 50, 66 70 Z"
                                fill="#8C6226"
                              />
                            </svg>
                            <span>إطار صورة العريس</span>
                            <span className="text-[12px] font-normal mt-1">
                              ارفع الصورة من لوحة المحتوى
                            </span>
                          </div>
                        )}
                      </div>
                      {renderTransformGizmo('groomPhoto', {
                        origX: design.groomPhoto.x,
                        origY: design.groomPhoto.y,
                        origWidth: frameWidth,
                        origHeight: frameHeight,
                      })}
                    </div>
                  );
                })()}

              {/* 4. Typography Layers */}
              {renderTextLayer(design.headline)}
              {renderTextLayer(design.subheadline)}
              {renderTextLayer(design.body)}

              {/* 5. Feature Strip / Working Hours */}
              {design.featureStrip.visible && (() => {
                const fm = getLayerMotion('featureStrip');
                const zIndex = getLayerZIndex(design, 'featureStrip');
                const transformStr = [
                  fm.translateX !== 0 || fm.translateY !== 0 || fm.scale !== 1
                    ? `translate(${fm.translateX}px, ${fm.translateY}px) scale(${fm.scale})`
                    : '',
                  stripMeta.rotation !== 0 ? `rotate(${stripMeta.rotation}deg)` : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <div
                    data-motion-layer="featureStrip"
                    dir="rtl"
                    onPointerDown={(e) =>
                      startDrag(e, 'featureStrip', design.featureStrip.x, design.featureStrip.y, design.featureStrip.width, 64)
                    }
                    onPointerMove={handlePointerMove}
                    onPointerUp={endDrag}
                    style={{
                      position: 'absolute',
                      left: design.featureStrip.x,
                      top: design.featureStrip.y,
                      width: design.featureStrip.width,
                      zIndex,
                      opacity: (fm.opacity * stripMeta.opacity) / 100,
                      mixBlendMode: stripMeta.blendMode,
                      transform: transformStr || undefined,
                      cursor: isExporting ? 'default' : activeTool === 'hand' ? 'grab' : isLayerLocked('featureStrip') ? 'not-allowed' : 'move',
                      userSelect: 'none',
                      fontFamily: '"Cairo", sans-serif',
                      fontSize: design.featureStrip.fontSize,
                      fontWeight: 800,
                      color: design.featureStrip.textColor,
                      backgroundColor:
                        design.featureStrip.styleVariant === 'underline'
                          ? 'transparent'
                          : design.featureStrip.bgColor,
                      borderBottom:
                        design.featureStrip.styleVariant === 'underline'
                          ? `6px solid ${design.featureStrip.bgColor}`
                          : undefined,
                      padding:
                        design.featureStrip.styleVariant === 'underline' ? '8px 10px' : '12px 24px',
                      borderRadius: design.featureStrip.styleVariant === 'card' ? '14px' : '4px',
                      textAlign: 'center',
                      boxShadow:
                        design.featureStrip.styleVariant !== 'underline'
                          ? '0 10px 24px rgba(0,0,0,0.22)'
                          : undefined,
                    }}
                    className={selectionRingClass('featureStrip')}
                  >
                    {design.featureStrip.text}
                    {renderTransformGizmo('featureStrip', {
                      origX: design.featureStrip.x,
                      origY: design.featureStrip.y,
                      origWidth: design.featureStrip.width,
                      origHeight: 60,
                      origFontSize: design.featureStrip.fontSize,
                      allowWidthResize: true,
                    })}
                  </div>
                );
              })()}

              {/* 6. Weight / Offer Badge */}
              {design.weightBadge.visible && (() => {
                const wm = getLayerMotion('weightBadge');
                const zIndex = getLayerZIndex(design, 'weightBadge');
                return (
                  <div
                    data-motion-layer="weightBadge"
                    dir="rtl"
                    onPointerDown={(e) =>
                      startDrag(e, 'weightBadge', design.weightBadge.x, design.weightBadge.y, 130, 130)
                    }
                    onPointerMove={handlePointerMove}
                    onPointerUp={endDrag}
                    style={{
                      position: 'absolute',
                      left: design.weightBadge.x,
                      top: design.weightBadge.y,
                      zIndex,
                      opacity: (wm.opacity * weightMeta.opacity) / 100,
                      mixBlendMode: weightMeta.blendMode,
                      transform: `translate(${wm.translateX}px, ${wm.translateY}px) scale(${
                        design.weightBadge.scale * wm.scale
                      }) rotate(${weightMeta.rotation}deg)`,
                      transformOrigin: 'top left',
                      cursor: isExporting ? 'default' : activeTool === 'hand' ? 'grab' : isLayerLocked('weightBadge') ? 'not-allowed' : 'move',
                      userSelect: 'none',
                      backgroundColor: design.weightBadge.bgColor,
                      color: design.weightBadge.textColor,
                      fontFamily: '"Cairo", sans-serif',
                      border: '4px solid #FFFFFF',
                      boxShadow: '0 10px 24px rgba(0,0,0,0.25)',
                    }}
                    className={`min-w-[116px] min-h-[116px] px-4 py-3 rounded-full flex flex-col items-center justify-center text-center ${selectionRingClass(
                      'weightBadge'
                    )}`}
                  >
                    <span className="text-[26px] font-black leading-none tabular-nums" dir="ltr">
                      {design.weightBadge.text}
                    </span>
                    {design.weightBadge.subtext && (
                      <span className="text-[14px] font-bold mt-1 opacity-95">
                        {design.weightBadge.subtext}
                      </span>
                    )}
                    {renderTransformGizmo('weightBadge', {
                      origX: design.weightBadge.x,
                      origY: design.weightBadge.y,
                      origWidth: 120,
                      origHeight: 120,
                      origScale: design.weightBadge.scale,
                    })}
                  </div>
                );
              })()}

              {/* 7. Top Brand Lockup (Immutable Official Locked Logo Artwork) */}
              {design.brand.logoVisible && (
                <div
                  data-motion-layer="logoBlock"
                  dir="ltr"
                  onPointerDown={(e) =>
                    startDrag(e, 'logoBlock', design.brand.logoX, design.brand.logoY, 390, 100)
                  }
                  onPointerMove={handlePointerMove}
                  onPointerUp={endDrag}
                  style={{
                    position: 'absolute',
                    left: design.brand.logoX,
                    top: design.brand.logoY,
                    zIndex: getLayerZIndex(design, 'logoBlock'),
                    transform: `scale(${design.brand.logoScale})`,
                    transformOrigin: 'top left',
                    cursor: isExporting
                      ? 'default'
                      : activeTool === 'hand'
                        ? 'grab'
                        : isLayerLocked('logoBlock')
                          ? 'not-allowed'
                          : 'move',
                    userSelect: 'none',
                  }}
                  className={`relative flex items-center gap-3.5 rounded-xl p-1.5 ${selectionRingClass('logoBlock')}`}
                >
                  {!isExporting &&
                    selectedLayer === 'logoBlock' &&
                    isLayerLocked('logoBlock') && (
                      <span
                        title="الشعار مقفّل ومحمي عبر القوالب"
                        className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-[#F5B800] text-[#141716] flex items-center justify-center shadow"
                      >
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                    )}

                  {brand.customLogoUrl ? (
                    <img
                      src={brand.customLogoUrl}
                      alt={brand.companyName}
                      className="w-[92px] h-[92px] object-contain pointer-events-none shrink-0 rounded-full bg-white p-0.5 drop-shadow-sm"
                    />
                  ) : !logoImgError ? (
                    <img
                      src={lockedLogo.imageDataUrl || OFFICIAL_ZAILCO_LOGO_URL}
                      alt={brand.companyName}
                      onError={() => setLogoImgError(true)}
                      className="w-[92px] h-[92px] object-contain pointer-events-none shrink-0 rounded-full bg-white p-0.5 drop-shadow-sm"
                    />
                  ) : (
                    <ZailaiLogoMark size={92} className="shrink-0 drop-shadow-sm" />
                  )}

                  <div
                    style={{
                      width: 2,
                      height: 54,
                      backgroundColor: design.brand.logoTextColor,
                      opacity: 0.75,
                    }}
                  />

                  <div
                    dir="rtl"
                    style={{
                      color: design.brand.logoTextColor,
                      fontFamily: '"Cairo", sans-serif',
                      maxWidth: 265,
                    }}
                    className="text-[21px] font-extrabold leading-[1.35] text-right"
                  >
                    {brand.companyName}
                  </div>

                  {renderTransformGizmo('logoBlock', {
                    origX: design.brand.logoX,
                    origY: design.brand.logoY,
                    origWidth: 390,
                    origHeight: 100,
                    origScale: design.brand.logoScale,
                    allowRotate: false,
                  })}
                </div>
              )}

              {/* 8. Toll-Free Badge */}
              {design.brand.tollFreeVisible && (() => {
                const tm = getLayerMotion('tollFreeBadge');
                const zIndex = getLayerZIndex(design, 'tollFreeBadge');
                return (
                  <div
                    data-motion-layer="tollFreeBadge"
                    dir="ltr"
                    onPointerDown={(e) =>
                      startDrag(e, 'tollFreeBadge', design.brand.tollFreeX, design.brand.tollFreeY, 215, 84)
                    }
                    onPointerMove={handlePointerMove}
                    onPointerUp={endDrag}
                    style={{
                      position: 'absolute',
                      left: design.brand.tollFreeX,
                      top: design.brand.tollFreeY,
                      zIndex,
                      opacity: (tm.opacity * tollMeta.opacity) / 100,
                      mixBlendMode: tollMeta.blendMode,
                      transform: `translate(${tm.translateX}px, ${tm.translateY}px) scale(${
                        design.brand.tollFreeScale * tm.scale
                      }) rotate(${tollMeta.rotation}deg)`,
                      transformOrigin: 'top left',
                      cursor: isExporting ? 'default' : activeTool === 'hand' ? 'grab' : isLayerLocked('tollFreeBadge') ? 'not-allowed' : 'move',
                      userSelect: 'none',
                      width: 215,
                    }}
                    className={`flex flex-col items-center gap-1.5 rounded-xl p-1 ${selectionRingClass(
                      'tollFreeBadge'
                    )}`}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <div
                        className="h-[2px] flex-1 opacity-70"
                        style={{ backgroundColor: design.brand.tollFreeLabelColor }}
                      />
                      <span
                        dir="rtl"
                        style={{
                          color: design.brand.tollFreeLabelColor,
                          fontFamily: '"Cairo", sans-serif',
                        }}
                        className="text-[18px] font-bold whitespace-nowrap"
                      >
                        {brand.tollFreeLabel}
                      </span>
                      <div
                        className="h-[2px] flex-1 opacity-70"
                        style={{ backgroundColor: design.brand.tollFreeLabelColor }}
                      />
                    </div>

                    <div
                      style={{
                        backgroundColor: brand.secondaryColor || '#F5B800',
                        color: '#FFFFFF',
                        boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
                      }}
                      className="w-full py-1.5 px-4 rounded-xl flex items-center justify-center gap-2.5"
                    >
                      <Phone className="w-5 h-5 fill-current shrink-0" />
                      <span
                        style={{ fontFamily: '"Cairo", sans-serif' }}
                        className="text-[29px] font-black leading-none tracking-wide tabular-nums"
                      >
                        {brand.tollFreeNumber}
                      </span>
                    </div>

                    {renderTransformGizmo('tollFreeBadge', {
                      origX: design.brand.tollFreeX,
                      origY: design.brand.tollFreeY,
                      origWidth: 215,
                      origHeight: 84,
                      origScale: design.brand.tollFreeScale,
                    })}
                  </div>
                );
              })()}

              {/* 9. Social & Contact Block */}
              {design.brand.socialVisible && (() => {
                const sm = getLayerMotion('socialBlock');
                const zIndex = getLayerZIndex(design, 'socialBlock');
                return (
                  <div
                    data-motion-layer="socialBlock"
                    dir="ltr"
                    onPointerDown={(e) =>
                      startDrag(e, 'socialBlock', design.brand.socialX, design.brand.socialY, 255, 110)
                    }
                    onPointerMove={handlePointerMove}
                    onPointerUp={endDrag}
                    style={{
                      position: 'absolute',
                      left: design.brand.socialX,
                      top: design.brand.socialY,
                      zIndex,
                      opacity: (sm.opacity * socialMeta.opacity) / 100,
                      mixBlendMode: socialMeta.blendMode,
                      transform: `translate(${sm.translateX}px, ${sm.translateY}px) scale(${
                        design.brand.socialScale * sm.scale
                      }) rotate(${socialMeta.rotation}deg)`,
                      transformOrigin: 'top left',
                      cursor: isExporting ? 'default' : activeTool === 'hand' ? 'grab' : isLayerLocked('socialBlock') ? 'not-allowed' : 'move',
                      userSelect: 'none',
                      backgroundColor: design.brand.socialScrimEnabled
                        ? 'rgba(15, 24, 18, 0.42)'
                        : 'transparent',
                      backdropFilter: design.brand.socialScrimEnabled ? 'blur(6px)' : undefined,
                      padding: '10px 14px',
                      borderRadius: '14px',
                    }}
                    className={`flex flex-col gap-2 ${selectionRingClass('socialBlock')}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <FacebookBadgeIcon />
                      <span
                        style={{
                          color: design.brand.socialTextColor,
                          fontFamily: '"Cairo", sans-serif',
                        }}
                        className="text-[22px] font-bold leading-none tracking-tight"
                      >
                        {brand.facebook}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <InstagramBadgeIcon />
                      <span
                        style={{
                          color: design.brand.socialTextColor,
                          fontFamily: '"Cairo", sans-serif',
                        }}
                        className="text-[22px] font-bold leading-none tracking-tight"
                      >
                        {brand.instagram}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <WhatsAppBadgeIcon />
                      <span
                        style={{
                          color: design.brand.socialTextColor,
                          fontFamily: '"Cairo", sans-serif',
                        }}
                        className="text-[22px] font-bold leading-none tabular-nums"
                      >
                        {brand.whatsapp}
                      </span>
                    </div>

                    {renderTransformGizmo('socialBlock', {
                      origX: design.brand.socialX,
                      origY: design.brand.socialY,
                      origWidth: 255,
                      origHeight: 110,
                      origScale: design.brand.socialScale,
                    })}
                  </div>
                );
              })()}

              {/* 10. Custom Free Layers (Texts, Shapes, Frames, Added Images) */}
              {(design.customLayers || []).map((cl) => renderCustomLayer(cl))}

              {/* Alignment Grid & Smart Snap Guides (hidden during export) */}
              {!isExporting && showGrid && (
                <div className="pointer-events-none absolute inset-0" style={{ zIndex: 90 }}>
                  <div className="absolute inset-y-0 left-1/2 w-[1.5px] bg-[#38BDF8]/40" />
                  <div className="absolute inset-x-0 top-1/2 h-[1.5px] bg-[#38BDF8]/40" />
                  <div className="absolute inset-[48px] border border-dashed border-[#38BDF8]/35 rounded-xs" />
                </div>
              )}
              {!isExporting && snapGuideX && (
                <div
                  style={{
                    zIndex: 95,
                    left:
                      snapGuideX === 'center'
                        ? '50%'
                        : snapGuideX === 'left-margin'
                          ? 48
                          : ratio.width - 48,
                  }}
                  className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#F5B800]"
                />
              )}
              {!isExporting && snapGuideY && (
                <div
                  style={{
                    zIndex: 95,
                    top:
                      snapGuideY === 'center'
                        ? '50%'
                        : snapGuideY === 'top-margin'
                          ? 48
                          : ratio.height - 48,
                  }}
                  className="pointer-events-none absolute inset-x-0 h-[2px] bg-[#F5B800]"
                />
              )}
            </div>

            {/* Live Coordinate / Transform Readout Badge */}
            {!isExporting && liveTooltip && (
              <div
                dir="ltr"
                className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded bg-[#181C1A] text-[#38BDF8] border border-[#2D3430] text-[11px] font-mono font-bold tabular-nums shadow-lg whitespace-nowrap z-50"
              >
                {liveTooltip}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
