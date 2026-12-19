import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';
import { StatusBar, Style as StatusBarStyle } from '@capacitor/status-bar';
import { toJpeg, toPng } from 'html-to-image';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eye,
  Film,
  Gift,
  Grid,
  Hand,
  ImagePlus,
  KeyRound,
  Layers,
  LayoutGrid,
  Lock,
  Maximize2,
  MessageSquareText,
  Moon,
  MousePointer2,
  PanelLeft,
  PanelRight,
  Pause,
  PenLine,
  Phone,
  Play,
  Redo2,
  RefreshCw,
  RotateCcw,
  Ruler,
  Settings,
  Shapes,
  Share2,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Wand2,
  Wifi,
  WifiOff,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CanvasStage, LayerResizePatch } from './components/CanvasStage';
import { DispatchCenterModal } from './components/DispatchCenterModal';
import { ExitConfirmModal } from './components/ExitConfirmModal';
import { ExportSuccessModal } from './components/ExportSuccessModal';
import { LeftPanel } from './components/LeftPanel';
import {
  BrandSettingsModal,
  CaptionCompanionModal,
  SavedDesignsModal,
  SettingsPinModal,
} from './components/Modals';
import { NotificationsPanel } from './components/NotificationsPanel';
import { PreExportInspectionModal } from './components/PreExportInspectionModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RightPanel } from './components/RightPanel';
import { ZailaiLogoMark } from './components/BrandAssets';
import {
  ExportResult,
  exportPosterToFile,
  openExportedPosterInGallery,
  renderArtboardToDataUrl,
  shareExportedPoster,
} from './utils/exportEngine';
import { getSafeFontEmbedCSS } from './utils/exportFonts';
import {
  adaptDesignToAspectRatio,
  applyDesignPresetToDesign,
  cloneTemplateToDesign,
  POSTER_TEMPLATES,
} from './data/templates';
import {
  AnyLayerId,
  ASPECT_RATIOS,
  AspectRatioId,
  BlendMode,
  BrandKit,
  CatalogProduct,
  DesignPreset,
  EditorMode,
  LibraryMessageItem,
  LibraryPools,
  PosterDesign,
  PosterTemplate,
  PreparationRule,
  ReadyDraftItem,
  SavedAssetItem,
  SavedDesignItem,
  StudioMode,
  StudioToolId,
  WordFilterRule,
} from './types/studio';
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
  resolveLayerOverlaps,
  updateLayerTransformMeta,
} from './utils/layerEngine';
import {
  buildDesignFromReadyDraft,
  buildDraftFromRule,
  computeNextOccurrence,
  DEFAULT_PREPARATION_RULES,
  triggerDeviceNotification,
} from './utils/dispatchEngine';
import {
  LockedLogoState,
  OFFICIAL_ZAILCO_LOGO_URL,
  applyLockedLogoToDesign,
  loadLockedLogo,
  saveLockedLogo,
} from './utils/lockedLogo';
import {
  deleteCustomTemplate,
  deletePreparationRule,
  deleteReadyDraft,
  deleteSavedAsset,
  deleteSavedDesign,
  exportFullBackup,
  importFullBackup,
  loadBrandKit,
  loadCurrentDesign,
  loadCustomTemplates,
  loadDesignPresets,
  loadLibraryMessages,
  loadLibraryPools,
  loadPreparationRules,
  loadProductCatalog,
  loadProductCatalogSync,
  loadReadyDrafts,
  loadSavedAssets,
  loadSavedDesigns,
  loadSettingsPin,
  loadWordFilterRules,
  saveAllProductCatalog,
  saveAllWordFilterRules,
  saveAssetItem,
  saveBrandKit,
  saveCurrentDesign,
  saveCustomTemplate,
  saveDesignItem,
  savePreparationRule,
  saveReadyDraft,
  saveSettingsPin,
  toggleLibraryFavorite,
} from './utils/storage';
import {
  buildDailyGiftCollection,
  DailyGiftCollection,
  enrichLibraryWhenOnline,
  getLocalDateKey,
  loadDailyGiftCollectionSync,
  shouldEnrichOnlineToday,
  shouldRunDailyGiftToday,
} from './utils/autonomousDailyEngine';
import {
  applyWordRules,
  applyWordRulesToDesign,
  loadWordFilterRulesSync,
  sanitizeBrandKit,
  sanitizeCatalogProduct,
  sanitizeDesignWithReport,
  sanitizeLibraryMessage,
} from './utils/wordFilter';
import { getRecommendedMotionForMode } from './utils/motionEngine';
import { exportAnimatedPosterVideo } from './utils/motionVideoExporter';
import { getNextLayoutPreset, applyLayoutPresetToDesign } from './utils/layoutPresets';
import { composeSmartAlgorithmicMessage } from './data/offlineLibrary';
import { syncDesignWithText } from './data/productCatalog';
import {
  generateProceduralSceneImage,
  SCENE_PROMPT_PRESETS,
} from './utils/proceduralScenes';

const INITIAL_DESIGN = cloneTemplateToDesign(POSTER_TEMPLATES[0]);

export default function App() {
  const [brand, setBrand] = useState<BrandKit>(() => sanitizeBrandKit(loadBrandKit()).brand);
  const [wordRules, setWordRules] = useState<WordFilterRule[]>(() => loadWordFilterRulesSync());
  const [lockedLogo, setLockedLogo] = useState<LockedLogoState>(() => loadLockedLogo());
  const [design, setDesign] = useState<PosterDesign>(() => {
    const saved = loadCurrentDesign();
    const initialLocked = loadLockedLogo();
    const initialRules = loadWordFilterRulesSync();
    if (saved) return sanitizeDesignWithReport(saved, initialRules).design;
    return sanitizeDesignWithReport(
      applyLockedLogoToDesign(INITIAL_DESIGN, initialLocked),
      initialRules
    ).design;
  });
  const [history, setHistory] = useState<PosterDesign[]>([]);
  const [redoStack, setRedoStack] = useState<PosterDesign[]>([]);
  const [selectedLayer, setSelectedLayer] = useState<AnyLayerId | null>('headline');

  const [studioTheme, setStudioTheme] = useState<'dark' | 'light'>(() => {
    try {
      const savedTheme = localStorage.getItem('zailco_studio_theme_v2');
      return savedTheme === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [activeTool, setActiveTool] = useState<StudioToolId>('select');
  const [spacePanning, setSpacePanning] = useState<boolean>(false);
  const [showRulers, setShowRulers] = useState<boolean>(true);
  const [autoPreventOverlap, setAutoPreventOverlap] = useState<boolean>(true);
  const [inspectorTab, setInspectorTab] = useState<'layers' | 'properties' | 'fx'>('layers');

  const [zoom, setZoom] = useState<number>(0.54);
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [aiAvailable, setAiAvailable] = useState<boolean>(false);

  const [savedItems, setSavedItems] = useState<SavedDesignItem[]>([]);
  const [library, setLibrary] = useState<LibraryMessageItem[]>([]);
  const [libraryPools, setLibraryPools] = useState<LibraryPools>(() => loadLibraryPools());
  const [designPresets, setDesignPresets] = useState<DesignPreset[]>(() => loadDesignPresets());
  const [customTemplates, setCustomTemplates] = useState<PosterTemplate[]>([]);
  const [savedAssets, setSavedAssets] = useState<SavedAssetItem[]>([]);
  const [productCatalog, setProductCatalog] = useState<CatalogProduct[]>(() =>
    loadProductCatalogSync()
  );
  const [prepRules, setPrepRules] = useState<PreparationRule[]>([]);
  const [readyDrafts, setReadyDrafts] = useState<ReadyDraftItem[]>([]);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(false);

  const [editorMode, setEditorMode] = useState<EditorMode>('studio');
  const [settingsPin, setSettingsPin] = useState<string>(() => loadSettingsPin());
  const [pinPromptOpen, setPinPromptOpen] = useState<boolean>(false);
  const [headerLogoErr, setHeaderLogoErr] = useState<boolean>(false);

  const [brandModalOpen, setBrandModalOpen] = useState<boolean>(false);
  const [captionModalOpen, setCaptionModalOpen] = useState<boolean>(false);
  const [savedModalOpen, setSavedModalOpen] = useState<boolean>(false);
  const [dispatchModalOpen, setDispatchModalOpen] = useState<boolean>(false);
  const [dispatchInitialTab, setDispatchInitialTab] = useState<'queue' | 'rules' | 'targets'>('queue');
  const [notifMenuOpen, setNotifMenuOpen] = useState<boolean>(false);
  const [notifInitialTab, setNotifInitialTab] = useState<'all' | 'gifts'>('all');
  const [rightDrawerOpen, setRightDrawerOpen] = useState<boolean>(false);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState<boolean>(false);
  const [alertsDrawerOpen, setAlertsDrawerOpen] = useState<boolean>(false);
  const [dailyGiftCollection, setDailyGiftCollection] = useState<DailyGiftCollection | null>(() =>
    loadDailyGiftCollectionSync()
  );
  const [dailyGiftBannerDismissed, setDailyGiftBannerDismissed] = useState<boolean>(false);
  const [topBannerCollapsed, setTopBannerCollapsed] = useState<boolean>(true);
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [lastExportResult, setLastExportResult] = useState<ExportResult | null>(null);
  const [inspectionModalOpen, setInspectionModalOpen] = useState<boolean>(false);
  const [inspectionDataUrl, setInspectionDataUrl] = useState<string | null>(null);
  const [exitConfirmOpen, setExitConfirmOpen] = useState<boolean>(false);
  const [sanitizedGuardTags, setSanitizedGuardTags] = useState<string[]>([]);
  const guardNoticeTimerRef = useRef<number | null>(null);

  const [isPlayingMotion, setIsPlayingMotion] = useState<boolean>(false);
  const [motionProgress, setMotionProgress] = useState<number>(1);
  const [isVideoExporting, setIsVideoExporting] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [videoError, setVideoError] = useState<string | null>(null);

  const exportRef = useRef<HTMLDivElement | null>(null);
  const lastExportedDesignRef = useRef<PosterDesign | null>(null);
  const backExitArmedUntilRef = useRef<number>(0);
  const allowingBrowserExitRef = useRef<boolean>(false);
  const handleHardwareBackRef = useRef<() => void>(() => {});
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const notifMenuRef = useRef<HTMLDivElement | null>(null);
  const quickImageInputRef = useRef<HTMLInputElement | null>(null);
  const quickProductSwapInputRef = useRef<HTMLInputElement | null>(null);
  const productPhotoStepRef = useRef<number>(0);
  const pinchRef = useRef<{ initialDistance: number; initialZoom: number } | null>(null);
  const panDragRef = useRef<{
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  } | null>(null);
  const regenStepRef = useRef<number>(0);
  const brandRef = useRef<BrandKit>(brand);
  brandRef.current = brand;
  const designRef = useRef<PosterDesign>(design);
  designRef.current = design;
  const lockedLogoRef = useRef<LockedLogoState>(lockedLogo);
  lockedLogoRef.current = lockedLogo;
  const wordRulesRef = useRef<WordFilterRule[]>(wordRules);
  wordRulesRef.current = wordRules;
  const autoPreventOverlapRef = useRef<boolean>(autoPreventOverlap);
  autoPreventOverlapRef.current = autoPreventOverlap;
  const selectedLayerRef = useRef<AnyLayerId | null>(selectedLayer);
  selectedLayerRef.current = selectedLayer;
  const motionProgressRef = useRef<number>(motionProgress);
  motionProgressRef.current = motionProgress;
  const productCatalogRef = useRef<CatalogProduct[]>(productCatalog);
  productCatalogRef.current = productCatalog;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', studioTheme === 'dark');
    try {
      localStorage.setItem('zailco_studio_theme_v2', studioTheme);
    } catch {
      // Ignore
    }

    if (!Capacitor.isNativePlatform()) return;

    const isDark = studioTheme === 'dark';
    const syncNativeBars = async () => {
      try {
        await SystemBars.show({ bar: SystemBarType.StatusBar });
        await SystemBars.setStyle({
          bar: SystemBarType.StatusBar,
          style: isDark ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
        });
      } catch {
        // Ignore on unsupported runtimes
      }

      try {
        await StatusBar.show();
        await StatusBar.setStyle({
          style: isDark ? StatusBarStyle.Dark : StatusBarStyle.Light,
        });
        try {
          await StatusBar.setOverlaysWebView({ overlay: false });
          await StatusBar.setBackgroundColor({
            color: isDark ? '#181C1A' : '#FFFFFF',
          });
        } catch {
          // Android 15+ enforces Edge-to-Edge and ignores setOverlaysWebView/setBackgroundColor
        }
      } catch {
        // Ignore if StatusBar plugin is unavailable
      }
    };

    void syncNativeBars();
  }, [studioTheme]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }, []);

  const reportSanitizedTags = useCallback((tags: string[]) => {
    if (!tags || tags.length === 0) return;
    setSanitizedGuardTags(Array.from(new Set(tags)).slice(0, 4));
    if (guardNoticeTimerRef.current) {
      window.clearTimeout(guardNoticeTimerRef.current);
    }
    guardNoticeTimerRef.current = window.setTimeout(() => {
      setSanitizedGuardTags([]);
    }, 8000);
  }, []);

  useEffect(() => {
    if (!notifMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target as Node)) {
        setNotifMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [notifMenuOpen]);

  useEffect(() => {
    if (!rightDrawerOpen && !leftDrawerOpen && !alertsDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRightDrawerOpen(false);
        setLeftDrawerOpen(false);
        setAlertsDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [rightDrawerOpen, leftDrawerOpen, alertsDrawerOpen]);


  const runAutonomousDailyRoutine = useCallback(
    async (opts?: { forceDaily?: boolean; fromOnlineEvent?: boolean }) => {
      const now = new Date();
      const todayKey = getLocalDateKey(now);
      const currentBrand = brandRef.current;
      let currentLib = await loadLibraryMessages();
      let currentPools = loadLibraryPools();
      const currentCatalog = productCatalogRef.current;
      let enriched = false;

      if (typeof navigator !== 'undefined' && navigator.onLine && (opts?.fromOnlineEvent || shouldEnrichOnlineToday(now))) {
        try {
          const res = await enrichLibraryWhenOnline({
            brand: currentBrand,
            catalog: currentCatalog,
            force: Boolean(opts?.fromOnlineEvent),
          });
          if (res.addedCount > 0 || res.usedGemini) {
            currentLib = await loadLibraryMessages();
            currentPools = loadLibraryPools();
            setLibrary(currentLib);
            setLibraryPools(currentPools);
            setDesignPresets(loadDesignPresets());
            enriched = true;
            showToast(
              res.addedCount > 0
                ? `تم تحديث المكتبة عبر الإنترنت بعبارات فاخرة وإعلانية (+${res.addedCount})`
                : `تم تحديث المكتبة (${res.sourceLabel})`
            );
          }
        } catch {
          // Continue cleanly using local self-intelligence
        }
      }

      const existingPack = loadDailyGiftCollectionSync();
      if (
        opts?.forceDaily ||
        shouldRunDailyGiftToday(now) ||
        !existingPack ||
        existingPack.dateKey !== todayKey
      ) {
        const { collection, heroDraft } = buildDailyGiftCollection({
          now,
          library: currentLib,
          libraryPools: currentPools,
          catalog: currentCatalog,
          context: designRef.current.context,
          brand: currentBrand,
          wordRules: wordRulesRef.current,
          enrichedOnline: enriched || Boolean(existingPack?.enrichedOnline),
        });
        setDailyGiftCollection(collection);
        setDailyGiftBannerDismissed(false);

        const existingDrafts = await loadReadyDrafts();
        if (!existingDrafts.some((d) => d.eventKey === heroDraft.eventKey)) {
          await saveReadyDraft(heroDraft);
          setReadyDrafts(await loadReadyDrafts());
          await triggerDeviceNotification(
            '🎁 هدية اليوم من استوديو الزيلعي',
            `تصميم تلقائي جاهز لكل الأنواع والمنتجات — ${heroDraft.posterText.headline}`
          );
          showToast(
            `🎁 هدية اليوم جاهزة: ${heroDraft.eventTitle.replace(/^🎁\s*هدية اليوم\s*·\s*/, '')}`
          );
        }
      }
    },
    [showToast]
  );

  // Track real browser network state & load IndexedDB stores
  useEffect(() => {
    let cancelled = false;
    const goOnline = () => {
      setIsOnline(true);
      void runAutonomousDailyRoutine({ forceDaily: false });
    };
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);

    fetch('/api/ai/status')
      .then((r) => (r.ok ? r.json() : { available: false }))
      .then((data) => setAiAvailable(Boolean(data.available)))
      .catch(() => setAiAvailable(false));

    Promise.all([
      loadSavedDesigns(),
      loadLibraryMessages(),
      loadCustomTemplates(),
      loadSavedAssets(),
      loadPreparationRules(DEFAULT_PREPARATION_RULES),
      loadReadyDrafts(),
      loadWordFilterRules(),
      loadProductCatalog(),
    ]).then(async ([saved, lib, customTpls, assets, rules, drafts, wfRules, catalog]) => {
      if (cancelled) return;
      const sanitizedBrandRes = sanitizeBrandKit(loadBrandKit(), wfRules);
      if (sanitizedBrandRes.removedTags.length > 0) {
        setBrand(sanitizedBrandRes.brand);
      }
      const sanitizedLib = lib.map((item) => sanitizeLibraryMessage(item, wfRules).item);
      const sanitizedCatalog = catalog.map((prod) => sanitizeCatalogProduct(prod, wfRules).product);
      setSavedItems(saved);
      setLibrary(sanitizedLib);
      setCustomTemplates(customTpls);
      setSavedAssets(assets);
      setPrepRules(rules);
      setWordRules(wfRules);
      setProductCatalog(sanitizedCatalog);
      productCatalogRef.current = sanitizedCatalog;
      setDesign((curr) => {
        const res = sanitizeDesignWithReport(curr, wfRules);
        const allCaught = [...sanitizedBrandRes.removedTags, ...res.removedTags];
        if (allCaught.length > 0) {
          queueMicrotask(() => reportSanitizedTags(allCaught));
        }
        return res.design;
      });

      // Seed one ready draft on very first launch so the Ready-to-Publish banner & WhatsApp queue are immediately useful
      const seededKey = 'zailco_initial_draft_seeded_v3';
      if (drafts.length === 0 && !localStorage.getItem(seededKey)) {
        const fridayRule = rules.find((r) => r.eventType === 'weekly_friday') || rules[0];
        if (fridayRule) {
          const occ = computeNextOccurrence(fridayRule);
          const initialDraft = buildDraftFromRule({
            rule: fridayRule,
            eventDate: occ.date,
            eventKey: `initial_${occ.eventKey}`,
            library: sanitizedLib,
            context: designRef.current.context,
            brand: sanitizedBrandRes.brand,
            wordRules: wfRules,
          });
          await saveReadyDraft(initialDraft);
          setReadyDrafts([initialDraft]);
          try {
            localStorage.setItem(seededKey, '1');
          } catch {
            // Ignore
          }
        }
      } else {
        setReadyDrafts(drafts);
      }

      // Run autonomous daily 'هدية اليوم' auto-design & online luxury enrichment
      if (!cancelled) {
        await runAutonomousDailyRoutine();
      }
    });

    const dailyRolloverTimer = window.setInterval(() => {
      if (shouldRunDailyGiftToday()) {
        void runAutonomousDailyRoutine();
      }
    }, 60_000);

    return () => {
      cancelled = true;
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
      window.clearInterval(dailyRolloverTimer);
    };
  }, [runAutonomousDailyRoutine, reportSanitizedTags]);

  // Pre-Event Preparation Scheduler (runs on rule/library change and every 60 seconds)
  useEffect(() => {
    if (prepRules.length === 0 || library.length === 0) return;

    let cancelled = false;
    const evaluateRules = async () => {
      const now = new Date();
      let createdAny = false;
      const nextRules = [...prepRules];
      const nextDrafts = [...readyDrafts];

      for (let i = 0; i < nextRules.length; i++) {
        const rule = nextRules[i];
        const occ = computeNextOccurrence(rule, now);
        const alreadyExists =
          rule.lastTriggeredForEventKey === occ.eventKey ||
          nextDrafts.some((d) => d.eventKey === occ.eventKey);

        if (occ.isWithinLeadWindow && !alreadyExists) {
          const generated = buildDraftFromRule({
            rule,
            eventDate: occ.date,
            eventKey: occ.eventKey,
            library,
            context: designRef.current.context,
            brand,
            wordRules: wordRulesRef.current,
          });
          await saveReadyDraft(generated);
          const updatedRule: PreparationRule = {
            ...rule,
            lastTriggeredForEventKey: occ.eventKey,
          };
          await savePreparationRule(updatedRule);
          nextRules[i] = updatedRule;
          nextDrafts.unshift(generated);
          createdAny = true;

          await triggerDeviceNotification(
            `جاهز للنشر: ${generated.eventTitle}`,
            `تم تجهيز تصميم (${ASPECT_RATIOS[generated.aspectRatio].subtitle}) ونص الواتساب تلقائياً.`
          );
        }
      }

      if (!cancelled && createdAny) {
        setPrepRules(nextRules);
        setReadyDrafts(nextDrafts);
        setBannerDismissed(false);
        showToast('تم تجهيز مسودة مناسبة قادمة في قائمة جاهز للنشر');
      }
    };

    evaluateRules();
    const intervalId = window.setInterval(evaluateRules, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [prepRules, library, brand, readyDrafts, showToast]);

  // Auto-save current design locally
  useEffect(() => {
    const timer = setTimeout(() => {
      saveCurrentDesign(design);
    }, 350);
    return () => clearTimeout(timer);
  }, [design]);

  const isMotionEnabled = Boolean(
    design.motion?.enabled && design.motion.preset !== 'none'
  );

  // Smooth live preview playback loop for animated cards
  useEffect(() => {
    if (!isMotionEnabled || !isPlayingMotion || isVideoExporting || isExporting) {
      return;
    }
    const durationMs = (design.motion?.durationSec || 8) * 1000;
    let rafId = 0;
    let startTime = performance.now() - motionProgressRef.current * durationMs;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed >= durationMs) {
        startTime = now;
        motionProgressRef.current = 0;
        setMotionProgress(0);
      } else {
        const nextP = elapsed / durationMs;
        motionProgressRef.current = nextP;
        setMotionProgress(nextP);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isMotionEnabled, isPlayingMotion, design.motion?.durationSec, isVideoExporting, isExporting]);

  useEffect(() => {
    if (!isMotionEnabled) {
      setIsPlayingMotion(false);
      setMotionProgress(1);
    }
  }, [isMotionEnabled]);

  const fitToViewport = useCallback(
    (ratioId: AspectRatioId = design.aspectRatio) => {
      const container = viewportRef.current;
      if (!container) return;
      if (container.clientWidth < 100 || container.clientHeight < 100) return;
      const spec = ASPECT_RATIOS[ratioId];
      // Adaptive padding to prevent canvas from touching viewport edges or triggering scrollbar jitter
      const isMobile = container.clientWidth < 640;
      const padW = isMobile ? 36 : 80;
      const padH = isMobile ? 44 : 88;
      const availW = Math.max(120, container.clientWidth - padW);
      const availH = Math.max(120, container.clientHeight - padH);
      const targetZoom = Math.max(
        0.18,
        Math.min(0.85, Math.min(availW / spec.width, availH / spec.height))
      );
      const roundedZoom = Number(targetZoom.toFixed(2));
      setZoom((prevZoom) => {
        // Hysteresis dead-band: ignore microscopic differences to eliminate visual vibration
        if (Math.abs(prevZoom - roundedZoom) < 0.025) {
          return prevZoom;
        }
        return roundedZoom;
      });
    },
    [design.aspectRatio]
  );

  useEffect(() => {
    fitToViewport(design.aspectRatio);
  }, [design.aspectRatio, rightDrawerOpen, leftDrawerOpen, alertsDrawerOpen, fitToViewport]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let timer: number | null = null;
    let lastW = el.clientWidth;
    let lastH = el.clientHeight;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        // Ignore minor subpixel or scrollbar toggles under 24px
        if (Math.abs(width - lastW) >= 24 || Math.abs(height - lastH) >= 24) {
          lastW = width;
          lastH = height;
          if (timer) window.clearTimeout(timer);
          timer = window.setTimeout(() => {
            fitToViewport(designRef.current.aspectRatio);
          }, 150);
        }
      }
    });
    observer.observe(el);
    return () => {
      if (timer) window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [fitToViewport]);

  const handleViewportTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = {
        initialDistance: Math.hypot(dx, dy),
        initialZoom: zoom,
      };
    }
  };

  const handleViewportTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (pinchRef.current.initialDistance > 0) {
        const scale = dist / pinchRef.current.initialDistance;
        const nextZoom = Math.max(
          0.25,
          Math.min(2.0, Number((pinchRef.current.initialZoom * scale).toFixed(2)))
        );
        setZoom(nextZoom);
      }
    }
  };

  const handleViewportTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchRef.current = null;
    }
  };

  const effectiveTool = spacePanning ? 'hand' : activeTool;

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (effectiveTool !== 'hand') return;
    const container = viewportRef.current;
    if (!container) return;
    e.preventDefault();
    panDragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: container.scrollLeft,
      scrollTop: container.scrollTop,
    };
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panDragRef.current || !viewportRef.current) return;
    const dx = e.clientX - panDragRef.current.startX;
    const dy = e.clientY - panDragRef.current.startY;
    viewportRef.current.scrollLeft = panDragRef.current.scrollLeft - dx;
    viewportRef.current.scrollTop = panDragRef.current.scrollTop - dy;
  };

  const handleViewportPointerUp = () => {
    panDragRef.current = null;
  };

  const updateDesignWithHistory = useCallback(
    (
      updater: (prev: PosterDesign) => PosterDesign,
      recordHistory = true,
      syncLogoPrefs = true
    ) => {
      const current = designRef.current;
      let next = { ...updater(current), updatedAt: Date.now() };
      if (autoPreventOverlapRef.current && recordHistory) {
        next = resolveLayerOverlaps(
          next,
          selectedLayerRef.current,
          lockedLogoRef.current.lockImageOnTemplateSwitch
        );
      }
      setDesign(next);
      if (recordHistory) {
        setHistory((h) => [...h.slice(-29), current]);
        setRedoStack([]);
      }
      if (
        syncLogoPrefs &&
        lockedLogoRef.current.lockImageOnTemplateSwitch &&
        (next.brand.logoScale !== current.brand.logoScale ||
          next.brand.logoVisible !== current.brand.logoVisible ||
          next.brand.logoX !== current.brand.logoX ||
          next.brand.logoY !== current.brand.logoY)
      ) {
        const nextSize = Math.round(92 * next.brand.logoScale);
        const nextLocked: LockedLogoState = {
          ...lockedLogoRef.current,
          x: next.brand.logoX,
          y: next.brand.logoY,
          width: nextSize,
          height: nextSize,
          visible: next.brand.logoVisible,
        };
        setLockedLogo(nextLocked);
        saveLockedLogo(nextLocked);
      }
    },
    []
  );

  const handleToggleLogoLock = useCallback(() => {
    const currentLocked = lockedLogoRef.current;
    const nextLockState = !currentLocked.lockImageOnTemplateSwitch;
    const currentBrand = designRef.current.brand;
    const currentSize = Math.round(92 * currentBrand.logoScale);
    const nextLocked: LockedLogoState = {
      ...currentLocked,
      lockImageOnTemplateSwitch: nextLockState,
      x: nextLockState ? currentBrand.logoX : currentLocked.x,
      y: nextLockState ? currentBrand.logoY : currentLocked.y,
      width: nextLockState ? currentSize : currentLocked.width,
      height: nextLockState ? currentSize : currentLocked.height,
      visible: nextLockState ? currentBrand.logoVisible : currentLocked.visible,
    };
    setLockedLogo(nextLocked);
    saveLockedLogo(nextLocked);
    showToast(
      nextLockState
        ? 'تم قفل الشعار وتثبيته عبر جميع القوالب'
        : 'تم إلغاء قفل موضع الشعار (تبقى صورة الشعار محمية)'
    );
  }, [showToast]);

  const handleMoveLayer = useCallback((layer: AnyLayerId, x: number, y: number) => {
    if (layer === 'background') return;
    if (layer === 'logoBlock' && lockedLogoRef.current.lockImageOnTemplateSwitch) {
      const nextLocked: LockedLogoState = {
        ...lockedLogoRef.current,
        x,
        y,
      };
      setLockedLogo(nextLocked);
      saveLockedLogo(nextLocked);
    }
    setDesign((prev) => {
      if (isCustomLayerId(layer)) {
        return {
          ...prev,
          customLayers: (prev.customLayers || []).map((cl) =>
            cl.id === layer ? { ...cl, x, y } : cl
          ),
        };
      }
      switch (layer) {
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
            groomPhoto: prev.groomPhoto
              ? { ...prev.groomPhoto, x, y }
              : {
                  visible: true,
                  url: null,
                  frameShape: 'arch',
                  x,
                  y,
                  size: 260,
                  zoom: 1,
                  panX: 0,
                  panY: 0,
                  vignette: true,
                },
          };
        case 'logoBlock':
          return { ...prev, brand: { ...prev.brand, logoX: x, logoY: y } };
        case 'tollFreeBadge':
          return { ...prev, brand: { ...prev.brand, tollFreeX: x, tollFreeY: y } };
        case 'socialBlock':
          return { ...prev, brand: { ...prev.brand, socialX: x, socialY: y } };
      }
    });
  }, []);

  const handleResizeLayer = useCallback((layer: AnyLayerId, patch: LayerResizePatch) => {
    if (layer === 'background') return;
    const maybeResolve = (next: PosterDesign): PosterDesign =>
      patch.fontSize !== undefined && autoPreventOverlapRef.current
        ? resolveLayerOverlaps(next, layer, lockedLogoRef.current.lockImageOnTemplateSwitch)
        : next;
    setDesign((prev) => {
      if (isCustomLayerId(layer)) {
        return maybeResolve({
          ...prev,
          customLayers: (prev.customLayers || []).map((cl) =>
            cl.id === layer
              ? {
                  ...cl,
                  x: patch.x ?? cl.x,
                  y: patch.y ?? cl.y,
                  width: patch.width ?? cl.width,
                  height: patch.height ?? cl.height,
                  fontSize: patch.fontSize ?? cl.fontSize,
                }
              : cl
          ),
        });
      }
      switch (layer) {
        case 'headline':
        case 'subheadline':
        case 'body': {
          const cur = prev[layer];
          return maybeResolve({
            ...prev,
            [layer]: {
              ...cur,
              x: patch.x ?? cur.x,
              y: patch.y ?? cur.y,
              width: patch.width ?? cur.width,
              fontSize: patch.fontSize ?? cur.fontSize,
            },
          });
        }
        case 'featureStrip':
          return {
            ...prev,
            featureStrip: {
              ...prev.featureStrip,
              x: patch.x ?? prev.featureStrip.x,
              y: patch.y ?? prev.featureStrip.y,
              width: patch.width ?? prev.featureStrip.width,
            },
          };
        case 'groomPhoto':
          return {
            ...prev,
            groomPhoto: prev.groomPhoto
              ? {
                  ...prev.groomPhoto,
                  x: patch.x ?? prev.groomPhoto.x,
                  y: patch.y ?? prev.groomPhoto.y,
                  size: patch.size ?? prev.groomPhoto.size,
                }
              : prev.groomPhoto,
          };
        case 'weightBadge':
          return {
            ...prev,
            weightBadge: {
              ...prev.weightBadge,
              x: patch.x ?? prev.weightBadge.x,
              y: patch.y ?? prev.weightBadge.y,
              scale: patch.scale ?? prev.weightBadge.scale,
            },
          };
        case 'productImage':
          return {
            ...prev,
            product: {
              ...prev.product,
              x: patch.x ?? prev.product.x,
              y: patch.y ?? prev.product.y,
              scale: patch.scale ?? prev.product.scale,
            },
          };
        case 'logoBlock': {
          const nextScale = patch.scale ?? prev.brand.logoScale;
          const nextX = patch.x ?? prev.brand.logoX;
          const nextY = patch.y ?? prev.brand.logoY;
          if (lockedLogoRef.current.lockImageOnTemplateSwitch) {
            const nextSize = Math.round(92 * nextScale);
            const nextLocked: LockedLogoState = {
              ...lockedLogoRef.current,
              x: nextX,
              y: nextY,
              width: nextSize,
              height: nextSize,
            };
            setLockedLogo(nextLocked);
            saveLockedLogo(nextLocked);
          }
          return {
            ...prev,
            brand: {
              ...prev.brand,
              logoX: nextX,
              logoY: nextY,
              logoScale: nextScale,
            },
          };
        }
        case 'tollFreeBadge':
          return {
            ...prev,
            brand: {
              ...prev.brand,
              tollFreeX: patch.x ?? prev.brand.tollFreeX,
              tollFreeY: patch.y ?? prev.brand.tollFreeY,
              tollFreeScale: patch.scale ?? prev.brand.tollFreeScale,
            },
          };
        case 'socialBlock':
          return {
            ...prev,
            brand: {
              ...prev.brand,
              socialX: patch.x ?? prev.brand.socialX,
              socialY: patch.y ?? prev.brand.socialY,
              socialScale: patch.scale ?? prev.brand.socialScale,
            },
          };
      }
    });
  }, []);

  const handleCanvasDragEnd = useCallback(
    (layer: AnyLayerId, mode: 'move' | 'resize' | 'rotate') => {
      if (!autoPreventOverlapRef.current || mode === 'rotate' || layer === 'background') return;
      setDesign((prev) =>
        resolveLayerOverlaps(prev, layer, lockedLogoRef.current.lockImageOnTemplateSwitch)
      );
    },
    []
  );

  const handleAutoArrangeLayers = useCallback(() => {
    updateDesignWithHistory(
      (prev) =>
        autoArrangeDesignLayers(prev, {
          isLogoLocked: lockedLogoRef.current.lockImageOnTemplateSwitch,
        }),
      true,
      false
    );
    showToast('تم ترتيب الطبقات تلقائياً ومنع التراكب');
  }, [updateDesignWithHistory, showToast]);

  const handleRotateLayer = useCallback((layer: AnyLayerId, rotationDeg: number) => {
    if (layer === 'background') return;
    setDesign((prev) => updateLayerTransformMeta(prev, layer, { rotation: rotationDeg }));
  }, []);

  const handleInlineEditText = useCallback(
    (layer: AnyLayerId, nextText: string) => {
      const filtered = applyWordRules(nextText, wordRulesRef.current);
      updateDesignWithHistory((prev) => {
        if (isCustomLayerId(layer)) {
          return {
            ...prev,
            customLayers: (prev.customLayers || []).map((cl) =>
              cl.id === layer ? { ...cl, text: filtered, name: `نص: ${filtered.slice(0, 14) || 'فارغ'}` } : cl
            ),
          };
        }
        if (layer === 'headline' || layer === 'subheadline' || layer === 'body') {
          const updated = {
            ...prev,
            [layer]: { ...prev[layer], text: filtered },
          };
          if (updated.mode === 'products' || updated.product.visible) {
            const combined = `${updated.headline.text} ${updated.subheadline.text} ${updated.body.text}`;
            return syncDesignWithText(
              updated,
              combined,
              productCatalogRef.current,
              wordRulesRef.current
            );
          }
          return updated;
        }
        if (layer === 'featureStrip') {
          const updated = {
            ...prev,
            featureStrip: { ...prev.featureStrip, text: filtered },
          };
          if (updated.mode === 'products' || updated.product.visible) {
            const combined = `${updated.headline.text} ${updated.subheadline.text} ${updated.body.text} ${updated.featureStrip.text}`;
            return syncDesignWithText(
              updated,
              combined,
              productCatalogRef.current,
              wordRulesRef.current
            );
          }
          return updated;
        }
        return prev;
      });
    },
    [updateDesignWithHistory]
  );

  const handleQuickAddText = useCallback(() => {
    const baseLayer = createCustomTextLayer(
      designRef.current,
      applyWordRules('نص حر جديد', wordRulesRef.current)
    );
    updateDesignWithHistory((prev) => {
      const slot = findFreeSlotForNewLayer(
        prev,
        baseLayer.width,
        baseLayer.height,
        lockedLogoRef.current.lockImageOnTemplateSwitch
      );
      const positioned = { ...baseLayer, x: slot.x, y: slot.y };
      return {
        ...prev,
        customLayers: [...(prev.customLayers || []), positioned],
        layerOrder: [...getOrderedLayerIds(prev), positioned.id],
      };
    });
    setSelectedLayer(baseLayer.id);
    setActiveTool('select');
    setInspectorTab('properties');
    showToast('تم إضافة طبقة نص حر في مساحة خالية — اسحبها أو انقر مرتين للتحرير');
  }, [updateDesignWithHistory, showToast]);

  const handleQuickAddShape = useCallback(
    (variant: 'rounded' | 'circle' | 'pill' | 'badge-star' | 'frame' | 'line' = 'rounded') => {
      const baseLayer = createCustomShapeLayer(designRef.current, variant);
      updateDesignWithHistory((prev) => {
        const slot = findFreeSlotForNewLayer(
          prev,
          baseLayer.width,
          baseLayer.height,
          lockedLogoRef.current.lockImageOnTemplateSwitch
        );
        const positioned = { ...baseLayer, x: slot.x, y: slot.y };
        return {
          ...prev,
          customLayers: [...(prev.customLayers || []), positioned],
          layerOrder: [...getOrderedLayerIds(prev), positioned.id],
        };
      });
      setSelectedLayer(baseLayer.id);
      setActiveTool('select');
      setInspectorTab('properties');
      showToast('تم إضافة شكل جديد بدون تراكب مع الطبقات');
    },
    [updateDesignWithHistory, showToast]
  );

  const handleQuickAddImageFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : null;
        if (!dataUrl) return;
        const cleanName = file.name.replace(/\.[^.]+$/, '') || 'صورة مضافة';
        const baseLayer = createCustomImageLayer(designRef.current, dataUrl, cleanName);
        updateDesignWithHistory((prev) => {
          const slot = findFreeSlotForNewLayer(
            prev,
            baseLayer.width,
            baseLayer.height,
            lockedLogoRef.current.lockImageOnTemplateSwitch
          );
          const positioned = { ...baseLayer, x: slot.x, y: slot.y };
          return {
            ...prev,
            customLayers: [...(prev.customLayers || []), positioned],
            layerOrder: [...getOrderedLayerIds(prev), positioned.id],
          };
        });
        setSelectedLayer(baseLayer.id);
        setActiveTool('select');
        setInspectorTab('properties');
        showToast('تم إدراج الصورة كطبقة حرة في موضع غير متراكب');
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    },
    [updateDesignWithHistory, showToast]
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setDesign((curr) => {
        setRedoStack((r) => [...r, curr]);
        return previous;
      });
      return h.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const next = r[r.length - 1];
      setDesign((curr) => {
        setHistory((h) => [...h, curr]);
        return next;
      });
      return r.slice(0, -1);
    });
  }, []);

  handleHardwareBackRef.current = () => {
    if (exitConfirmOpen) {
      setExitConfirmOpen(false);
      backExitArmedUntilRef.current = 0;
      return;
    }
    if (inspectionModalOpen) {
      setInspectionModalOpen(false);
      return;
    }
    if (exportModalOpen) {
      setExportModalOpen(false);
      return;
    }
    if (pinPromptOpen) {
      setPinPromptOpen(false);
      return;
    }
    if (brandModalOpen) {
      setBrandModalOpen(false);
      return;
    }
    if (captionModalOpen) {
      setCaptionModalOpen(false);
      return;
    }
    if (dispatchModalOpen) {
      setDispatchModalOpen(false);
      return;
    }
    if (savedModalOpen) {
      setSavedModalOpen(false);
      return;
    }
    if (notifMenuOpen) {
      setNotifMenuOpen(false);
      return;
    }
    if (rightDrawerOpen || leftDrawerOpen || alertsDrawerOpen) {
      setRightDrawerOpen(false);
      setLeftDrawerOpen(false);
      setAlertsDrawerOpen(false);
      return;
    }

    const now = Date.now();
    if (now < backExitArmedUntilRef.current) {
      backExitArmedUntilRef.current = 0;
      setExitConfirmOpen(true);
    } else {
      backExitArmedUntilRef.current = now + 2500;
      showToast('للخروج اضغط مرة أخرى');
    }
  };

  useEffect(() => {
    let backListenerHandle: { remove: () => Promise<void> } | null = null;
    const isNative = Capacitor.isNativePlatform();

    if (isNative) {
      void CapacitorApp.addListener('backButton', () => {
        handleHardwareBackRef.current();
      }).then((handle) => {
        backListenerHandle = handle;
      });
    } else if (!window.history.state?.zailcoBackGuard) {
      window.history.pushState({ zailcoBackGuard: true }, '');
    }

    const onPopState = () => {
      if (isNative) return;
      if (allowingBrowserExitRef.current) {
        allowingBrowserExitRef.current = false;
        return;
      }
      handleHardwareBackRef.current();
      window.history.pushState({ zailcoBackGuard: true }, '');
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (backListenerHandle) {
        void backListenerHandle.remove();
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setSpacePanning(true);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      const lower = e.key.toLowerCase();
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (lower === 'v') {
          setActiveTool('select');
          return;
        }
        if (lower === 'h') {
          setActiveTool('hand');
          return;
        }
        if (lower === 'z') {
          setActiveTool('zoom');
          return;
        }
        if (lower === 't') {
          e.preventDefault();
          handleQuickAddText();
          return;
        }
        if (lower === 'r') {
          setShowRulers((r) => !r);
          return;
        }
        if (lower === 'g') {
          setShowGrid((g) => !g);
          return;
        }
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedLayer && isCustomLayerId(selectedLayer)) {
        e.preventDefault();
        const delId = selectedLayer;
        updateDesignWithHistory((prev) => deleteCustomLayerFromDesign(prev, delId));
        setSelectedLayer('headline');
        showToast('تم حذف الطبقة المحددة');
        return;
      }

      if (
        selectedLayer &&
        selectedLayer !== 'background' &&
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
      ) {
        const meta = getLayerTransformMeta(designRef.current, selectedLayer);
        if (meta.locked) return;
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0;
        const dy = e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0;

        let curX = 0;
        let curY = 0;
        const d = designRef.current;
        if (isCustomLayerId(selectedLayer)) {
          const cl = d.customLayers?.find((c) => c.id === selectedLayer);
          if (!cl) return;
          curX = cl.x;
          curY = cl.y;
        } else if (selectedLayer === 'productImage') {
          curX = d.product.x;
          curY = d.product.y;
        } else if (selectedLayer === 'groomPhoto') {
          curX = d.groomPhoto?.x ?? 410;
          curY = d.groomPhoto?.y ?? 115;
        } else if (selectedLayer === 'logoBlock') {
          curX = d.brand.logoX;
          curY = d.brand.logoY;
        } else if (selectedLayer === 'tollFreeBadge') {
          curX = d.brand.tollFreeX;
          curY = d.brand.tollFreeY;
        } else if (selectedLayer === 'socialBlock') {
          curX = d.brand.socialX;
          curY = d.brand.socialY;
        } else {
          curX = d[selectedLayer].x;
          curY = d[selectedLayer].y;
        }
        handleMoveLayer(selectedLayer, curX + dx, curY + dy);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePanning(false);
        panDragRef.current = null;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    handleUndo,
    handleRedo,
    handleQuickAddText,
    selectedLayer,
    updateDesignWithHistory,
    handleMoveLayer,
    showToast,
  ]);

  const handleChangeMode = (mode: StudioMode) => {
    const firstTemplate =
      POSTER_TEMPLATES.find((t) => t.mode === mode) ||
      customTemplates.find((t) => t.mode === mode);
    if (!firstTemplate) return;
    updateDesignWithHistory(
      (prev) => {
        const fresh = cloneTemplateToDesign(firstTemplate);
        const adapted = adaptDesignToAspectRatio(
          { ...fresh, context: prev.context },
          prev.aspectRatio
        );
        const { design: clean, removedTags } = sanitizeDesignWithReport(
          applyLockedLogoToDesign(adapted, lockedLogoRef.current),
          wordRulesRef.current
        );
        if (removedTags.length > 0) {
          queueMicrotask(() => reportSanitizedTags(removedTags));
        }
        return autoPreventOverlapRef.current
          ? autoArrangeDesignLayers(clean, {
              isLogoLocked: lockedLogoRef.current.lockImageOnTemplateSwitch,
            })
          : clean;
      },
      true,
      false
    );
    setSelectedLayer('headline');
  };

  const handleSelectTemplate = (template: PosterTemplate) => {
    updateDesignWithHistory(
      (prev) => {
        const fresh = cloneTemplateToDesign(template);
        const adapted = adaptDesignToAspectRatio(
          { ...fresh, context: prev.context },
          prev.aspectRatio
        );
        const { design: clean, removedTags } = sanitizeDesignWithReport(
          applyLockedLogoToDesign(adapted, lockedLogoRef.current),
          wordRulesRef.current
        );
        if (removedTags.length > 0) {
          queueMicrotask(() => reportSanitizedTags(removedTags));
        }
        return autoPreventOverlapRef.current
          ? autoArrangeDesignLayers(clean, {
              isLogoLocked: lockedLogoRef.current.lockImageOnTemplateSwitch,
            })
          : clean;
      },
      true,
      false
    );
    setSelectedLayer('headline');
  };

  const handleApplyDesignPreset = (preset: DesignPreset) => {
    updateDesignWithHistory(
      (prev) => {
        const styled = applyDesignPresetToDesign(prev, preset);
        const { design: clean, removedTags } = sanitizeDesignWithReport(
          applyLockedLogoToDesign(styled, lockedLogoRef.current),
          wordRulesRef.current
        );
        if (removedTags.length > 0) {
          queueMicrotask(() => reportSanitizedTags(removedTags));
        }
        return autoPreventOverlapRef.current
          ? autoArrangeDesignLayers(clean, {
              isLogoLocked: lockedLogoRef.current.lockImageOnTemplateSwitch,
            })
          : clean;
      },
      true,
      false
    );
    setSelectedLayer('headline');
    showToast(`تم تطبيق نمط "${preset.name}" مع ترتيب الطبقات تلقائياً`);
  };

  const handleResetTemplate = () => {
    const tpl =
      POSTER_TEMPLATES.find((t) => t.id === design.templateId) ||
      customTemplates.find((t) => t.id === design.templateId) ||
      POSTER_TEMPLATES[0];
    updateDesignWithHistory(
      (prev) => {
        const fresh = cloneTemplateToDesign(tpl);
        const adapted = adaptDesignToAspectRatio(fresh, prev.aspectRatio);
        const { design: clean, removedTags } = sanitizeDesignWithReport(
          applyLockedLogoToDesign(adapted, lockedLogoRef.current),
          wordRulesRef.current
        );
        if (removedTags.length > 0) {
          queueMicrotask(() => reportSanitizedTags(removedTags));
        }
        return autoPreventOverlapRef.current
          ? autoArrangeDesignLayers(clean, {
              isLogoLocked: lockedLogoRef.current.lockImageOnTemplateSwitch,
            })
          : clean;
      },
      true,
      false
    );
    showToast('تمت إعادة ضبط القالب مع الحفاظ على ثبات الشعار');
  };

  const handleAspectRatioChange = (nextRatio: AspectRatioId) => {
    if (nextRatio === design.aspectRatio) return;
    updateDesignWithHistory((prev) => {
      const adapted = adaptDesignToAspectRatio(prev, nextRatio);
      return autoPreventOverlapRef.current
        ? autoArrangeDesignLayers(adapted, {
            isLogoLocked: lockedLogoRef.current.lockImageOnTemplateSwitch,
          })
        : adapted;
    });
  };

  const handleSyncLibrary = async () => {
    setIsSyncing(true);
    try {
      const res = await enrichLibraryWhenOnline({
        brand,
        catalog: productCatalogRef.current,
        force: true,
      });
      const updated = (await loadLibraryMessages()).map(
        (m) => sanitizeLibraryMessage(m, wordRulesRef.current).item
      );
      setLibrary(updated);
      setLibraryPools(loadLibraryPools());
      setDesignPresets(loadDesignPresets());
      await runAutonomousDailyRoutine({ forceDaily: true });
      showToast(
        res.addedCount > 0
          ? `تم تحديث المكتبة وإضافة ${res.addedCount} عبارات فاخرة وإعلانية (${res.sourceLabel})`
          : `المكتبة محدثة بالكامل (${res.sourceLabel})`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'تعذر التحديث من الإنترنت';
      showToast(msg);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSaveCustomTemplate = async () => {
    const tplId = `custom_tpl_${Date.now()}`;
    const { id: _id, updatedAt: _u, ...rest } = design;
    const newTpl: PosterTemplate = {
      id: tplId,
      name: design.headline.text.slice(0, 28) || 'قالب مخصص',
      description: `قالب محفوظ · ${ASPECT_RATIOS[design.aspectRatio].subtitle}`,
      mode: design.mode,
      previewAccent: '#1B7F3A',
      isCustom: true,
      design: { ...rest, templateId: tplId },
    };
    await saveCustomTemplate(newTpl);
    setCustomTemplates(await loadCustomTemplates());
    showToast('تم حفظ التصميم كقالب مخصص في المكتبة');
  };

  const renderPosterDataUrl = async (
    format: 'png' | 'jpeg',
    pixelRatio = 1,
    overrideSize?: { width: number; height: number }
  ): Promise<string> => {
    const node = exportRef.current;
    if (!node) throw new Error('Canvas not mounted');

    const ratio = overrideSize || ASPECT_RATIOS[designRef.current.aspectRatio];
    setIsExporting(true);
    await document.fonts.ready;
    const fontEmbedCSS = await getSafeFontEmbedCSS();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    const options = {
      width: ratio.width,
      height: ratio.height,
      pixelRatio,
      cacheBust: true,
      skipAutoScale: true,
      fontEmbedCSS,
      style: {
        transform: 'scale(1)',
        transformOrigin: 'top left',
      },
    };

    try {
      return format === 'png'
        ? await toPng(node, options)
        : await toJpeg(node, { ...options, quality: 0.94 });
    } catch {
      const fallbackOptions = { ...options, skipFonts: true, fontEmbedCSS: '' };
      return format === 'png'
        ? await toPng(node, fallbackOptions)
        : await toJpeg(node, { ...fallbackOptions, quality: 0.94 });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportImage = async (format: 'png' | 'jpeg' = 'png'): Promise<ExportResult | null> => {
    const node = exportRef.current;
    if (!node) {
      showToast('خطأ: لوحة التصميم غير جاهزة للتصدير');
      return null;
    }

    try {
      const { design: cleanDesign, removedTags } = sanitizeDesignWithReport(
        designRef.current,
        wordRulesRef.current
      );
      if (removedTags.length > 0) {
        designRef.current = cleanDesign;
        setDesign(cleanDesign);
        reportSanitizedTags(removedTags);
      }

      setIsExporting(true);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      showToast('جاري تصدير وحفظ الصورة بدقة اللوحة الكاملة...');
      const result = await exportPosterToFile(node, cleanDesign, format);

      if (!result.success || result.sizeBytes <= 0) {
        throw new Error(result.error || 'فشل كتابة ملف الصورة أو أن حجم الملف الناتج 0 بايت');
      }

      lastExportedDesignRef.current = cleanDesign;
      setLastExportResult(result);
      setExportModalOpen(true);
      showToast(`تم التصدير والحفظ بنجاح (${result.resolution} · ${result.sizeFormatted})`);
      return result;
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'تعذر تصدير الصورة، يرجى المحاولة ثانية';
      showToast(`فشل التصدير: ${errMsg}`);
      return null;
    } finally {
      setIsExporting(false);
    }
  };

  const handleDirectShare = async () => {
    try {
      const { design: cleanDesign, removedTags } = sanitizeDesignWithReport(
        designRef.current,
        wordRulesRef.current
      );
      if (removedTags.length > 0) {
        designRef.current = cleanDesign;
        setDesign(cleanDesign);
        reportSanitizedTags(removedTags);
      }

      let result = lastExportResult;
      // If no valid export exists yet or design changed since last export, generate and save it first
      if (!result || !result.dataUrl || lastExportedDesignRef.current !== cleanDesign) {
        const node = exportRef.current;
        if (!node) {
          showToast('لوحة التصميم غير جاهزة للمشاركة');
          return;
        }
        setIsExporting(true);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        showToast('جاري تجهيز الصورة بجودة عالية للمشاركة...');
        result = await exportPosterToFile(node, cleanDesign, 'png');
        if (!result.success || result.sizeBytes <= 0) {
          throw new Error(result.error || 'تعذر توليد الصورة للمشاركة');
        }
        lastExportedDesignRef.current = cleanDesign;
        setLastExportResult(result);
      }

      showToast('جاري فتح نافذة المشاركة...');
      const shared = await shareExportedPoster(result, cleanDesign);
      if (!shared) {
        // Fallback: open modal so user has all download / copy options
        setExportModalOpen(true);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'تعذر إتمام المشاركة';
      showToast(msg);
    } finally {
      setIsExporting(false);
    }
  };

  const handleOpenInspectionModal = async () => {
    const node = exportRef.current;
    if (!node) return;
    try {
      const { design: cleanDesign, removedTags } = sanitizeDesignWithReport(
        designRef.current,
        wordRulesRef.current
      );
      if (removedTags.length > 0) {
        designRef.current = cleanDesign;
        setDesign(cleanDesign);
        reportSanitizedTags(removedTags);
      }
      setIsExporting(true);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      showToast('جاري تجهيز معاينة اللوحة بدقة 100%...');
      const { dataUrl } = await renderArtboardToDataUrl(node, cleanDesign.aspectRatio, 'png');
      setInspectionDataUrl(dataUrl);
      setInspectionModalOpen(true);
    } catch {
      showToast('تعذر توليد المعاينة');
    } finally {
      setIsExporting(false);
    }
  };

  const handleTogglePlayMotion = useCallback(() => {
    const currMotion = designRef.current.motion;
    if (!currMotion?.enabled || currMotion.preset === 'none') {
      const rec = getRecommendedMotionForMode(designRef.current.mode);
      updateDesignWithHistory((prev) => ({
        ...prev,
        motion: {
          ...rec,
          enabled: true,
        },
      }));
      motionProgressRef.current = 0;
      setMotionProgress(0);
      setIsPlayingMotion(true);
      return;
    }

    if (isPlayingMotion) {
      setIsPlayingMotion(false);
    } else {
      if (motionProgressRef.current >= 0.99) {
        motionProgressRef.current = 0;
        setMotionProgress(0);
      }
      setIsPlayingMotion(true);
    }
  }, [isPlayingMotion, updateDesignWithHistory]);

  const handleSeekMotion = useCallback((progress: number) => {
    const clamped = Math.max(0, Math.min(1, progress));
    setIsPlayingMotion(false);
    motionProgressRef.current = clamped;
    setMotionProgress(clamped);
  }, []);

  const handleCycleLayout = useCallback(() => {
    const nextLayout = getNextLayoutPreset(designRef.current.layoutPresetId);
    updateDesignWithHistory((prev) => {
      const withLogo = applyLockedLogoToDesign(prev, lockedLogoRef.current);
      return applyLayoutPresetToDesign(
        withLogo,
        nextLayout,
        lockedLogoRef.current.lockImageOnTemplateSwitch
      );
    });
    showToast(`تم تطبيق التنسيق: ${nextLayout.name}`);
  }, [updateDesignWithHistory, showToast]);

  const openBrandSettingsWithLock = useCallback(() => {
    if (settingsPin.trim()) {
      setPinPromptOpen(true);
    } else {
      setBrandModalOpen(true);
    }
  }, [settingsPin]);

  const handleCycleProductPhoto = useCallback(() => {
    const savedProdAssets = savedAssets
      .filter((a) => a.kind === 'product')
      .map((a) => ({
        type: 'custom' as const,
        url: a.dataUrl,
        label: a.name,
      }));
    const catalogProdPhotos = productCatalog
      .filter((p) => Boolean(p.customImageUrl))
      .map((p) => ({
        type: 'custom' as const,
        url: p.customImageUrl as string,
        label: p.name,
      }));
    const candidates: Array<
      | { type: 'custom'; url: string; label: string }
      | {
          type: 'preset';
          presetId:
            | 'chicken-bag'
            | 'chilled-chicken-whole'
            | 'liver-cylinder'
            | 'chicken-cylinder'
            | 'chicken-breasts-bag'
            | 'chicken-thighs-bag'
            | 'chicken-fillet-pack'
            | 'egg-tray';
          label: string;
        }
    > = [
      ...catalogProdPhotos,
      ...savedProdAssets,
      { type: 'preset', presetId: 'chicken-bag', label: 'دجاج مجمد الزيلعي' },
      { type: 'preset', presetId: 'chilled-chicken-whole', label: 'دجاج مبرد بدون كيس' },
      { type: 'preset', presetId: 'liver-cylinder', label: 'أسطوانة كبدة دجاج' },
      { type: 'preset', presetId: 'chicken-cylinder', label: 'أسطوانة دقة دجاج (مفروم)' },
      { type: 'preset', presetId: 'chicken-breasts-bag', label: 'عبوة صدور دجاج' },
      { type: 'preset', presetId: 'chicken-thighs-bag', label: 'عبوة فخوذ دجاج' },
      { type: 'preset', presetId: 'chicken-fillet-pack', label: 'عبوة مسحب دجاج' },
      { type: 'preset', presetId: 'egg-tray', label: 'طبق بيض طازج' },
    ];
    const step = productPhotoStepRef.current++;
    const next = candidates[step % candidates.length];
    updateDesignWithHistory((prev) => ({
      ...prev,
      product: {
        ...prev.product,
        visible: true,
        ...(next.type === 'custom'
          ? { customUrl: next.url, originalUrl: next.url }
          : { presetId: next.presetId, customUrl: null }),
      },
    }));
    showToast(`تم تغيير صورة المنتج إلى: ${next.label}`);
  }, [savedAssets, productCatalog, updateDesignWithHistory, showToast]);

  const handleQuickProductUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : null;
        if (!dataUrl) return;
        updateDesignWithHistory((prev) => ({
          ...prev,
          product: {
            ...prev.product,
            visible: true,
            customUrl: dataUrl,
            originalUrl: dataUrl,
            bgRemoved: false,
          },
        }));
        showToast('تم تحديث صورة المنتج في المعاينة');
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    },
    [updateDesignWithHistory, showToast]
  );

  const handleRegenerateDesign = useCallback(() => {
    const step = regenStepRef.current++;
    const current = designRef.current;

    const modeTemplates = POSTER_TEMPLATES.filter((t) => t.mode === current.mode);
    const currentTplIdx = modeTemplates.findIndex((t) => t.id === current.templateId);
    const nextTpl =
      modeTemplates.length > 0
        ? modeTemplates[(currentTplIdx + 1) % modeTemplates.length]
        : POSTER_TEMPLATES[0];

    const composed = composeSmartAlgorithmicMessage({
      mode: current.mode,
      library,
      context: current.context,
      brand,
      extraPools: libraryPools,
      wordRules: wordRulesRef.current,
    });

    const modePresets = designPresets.filter((p) => p.category === current.mode);
    const chosenPreset =
      modePresets.length > 0 ? modePresets[step % modePresets.length] : undefined;
    const modeScenes = SCENE_PROMPT_PRESETS.filter((s) => s.mode === current.mode);
    const chosenScene =
      modeScenes.length > 0 ? modeScenes[step % modeScenes.length] : undefined;

    const nextTplHasPhotoScene = nextTpl.design.background.presetScene.startsWith('photo-');
    const useProceduralVariation =
      !nextTplHasPhotoScene && (step % 2 === 1 || modeTemplates.length <= 1);
    const generatedBg =
      useProceduralVariation && chosenScene
        ? generateProceduralSceneImage({
            prompt: chosenScene.prompt,
            mode: current.mode,
            aspectRatio: current.aspectRatio,
            explicitMotif: chosenScene.motif,
          })
        : null;

    updateDesignWithHistory(
      (prev) => {
        const freshBase = cloneTemplateToDesign(nextTpl);
        let candidate: PosterDesign = adaptDesignToAspectRatio(
          {
            ...freshBase,
            context: prev.context,
          },
          prev.aspectRatio
        );

        // Preserve user-uploaded product photo, custom emblem, or packaging customization
        candidate = {
          ...candidate,
          product: {
            ...candidate.product,
            ...(prev.product.customUrl
              ? {
                  visible: prev.product.visible,
                  presetId: prev.product.presetId,
                  customUrl: prev.product.customUrl,
                  originalUrl: prev.product.originalUrl,
                  bgRemoved: prev.product.bgRemoved,
                }
              : {}),
            emblem: prev.product.emblem ?? candidate.product.emblem,
            packagingColors:
              prev.product.packagingColors ?? candidate.product.packagingColors,
            packagingCopy: prev.product.packagingCopy ?? candidate.product.packagingCopy,
          },
          groomPhoto:
            prev.mode === 'weddings' && prev.groomPhoto?.url
              ? {
                  ...(candidate.groomPhoto || prev.groomPhoto),
                  url: prev.groomPhoto.url,
                  visible: prev.groomPhoto.visible,
                }
              : candidate.groomPhoto,
        };

        if (!nextTplHasPhotoScene && chosenPreset && step % 2 === 1) {
          candidate = applyDesignPresetToDesign(candidate, {
            ...chosenPreset,
            aspectRatio: prev.aspectRatio,
          });
        }

        if (useProceduralVariation) {
          const nextLayout = getNextLayoutPreset(prev.layoutPresetId);
          candidate = applyLayoutPresetToDesign(candidate, nextLayout);
        }

        if (generatedBg?.dataUrl) {
          candidate = {
            ...candidate,
            background: {
              ...candidate.background,
              customUrl: generatedBg.dataUrl,
              bottomScrimOpacity: generatedBg.isDarkBackground
                ? Math.max(candidate.background.bottomScrimOpacity, 35)
                : Math.max(candidate.background.bottomScrimOpacity, 28),
            },
          };
        }

        candidate = {
          ...candidate,
          headline: {
            ...candidate.headline,
            visible: true,
            text: composed.headline,
          },
          subheadline: {
            ...candidate.subheadline,
            visible: Boolean(composed.subheadline),
            text: composed.subheadline,
          },
          body: {
            ...candidate.body,
            visible: true,
            text: composed.body,
          },
          featureStrip: {
            ...candidate.featureStrip,
            visible: candidate.mode !== 'condolences' && Boolean(composed.featureStrip),
            text: composed.featureStrip || candidate.featureStrip.text,
          },
        };

        // Automatic synchronization between product and text
        if (candidate.mode === 'products' || candidate.product.visible) {
          const fullMessageText = `${candidate.headline.text} ${candidate.subheadline.text} ${candidate.body.text} ${candidate.featureStrip.text}`;
          candidate = syncDesignWithText(
            candidate,
            fullMessageText,
            productCatalogRef.current,
            wordRulesRef.current
          );
        }

        const { design: finalized, removedTags } = sanitizeDesignWithReport(
          applyLockedLogoToDesign(candidate, lockedLogoRef.current),
          wordRulesRef.current
        );
        if (removedTags.length > 0) {
          queueMicrotask(() => reportSanitizedTags(removedTags));
        }
        return autoArrangeDesignLayers(finalized, {
          isLogoLocked: lockedLogoRef.current.lockImageOnTemplateSwitch,
        });
      },
      true,
      false
    );

    showToast('تم إعادة توليد تصميم جديد في المعاينة (يمكنك التراجع عند الحاجة)');
  }, [library, brand, libraryPools, designPresets, updateDesignWithHistory, showToast, reportSanitizedTags]);

  const handleActivateMotionMode = useCallback(() => {
    const currMotion = designRef.current.motion;
    if (!currMotion?.enabled || currMotion.preset === 'none') {
      const rec = getRecommendedMotionForMode(designRef.current.mode);
      updateDesignWithHistory((prev) => ({
        ...prev,
        motion: {
          ...rec,
          enabled: true,
        },
      }));
    }
    motionProgressRef.current = 0;
    setMotionProgress(0);
    setIsPlayingMotion(true);
    setRightDrawerOpen(false);
    setLeftDrawerOpen(false);
    setAlertsDrawerOpen(false);
    showToast('تم تفعيل وضع البطاقة المتحركة مع ثبات الشعار الرسمي');
    document
      .getElementById('motion-controls-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [showToast, updateDesignWithHistory]);

  const handleExportVideo = useCallback(async () => {
    const node = exportRef.current;
    if (!node) {
      showToast('تعذر الوصول إلى لوحة التصميم لتصدير الفيديو');
      return;
    }

    const activeMotion =
      designRef.current.motion && designRef.current.motion.preset !== 'none'
        ? { ...designRef.current.motion, enabled: true }
        : { ...getRecommendedMotionForMode(designRef.current.mode), enabled: true };

    setVideoError(null);
    setVideoProgress(0);
    setIsPlayingMotion(false);
    motionProgressRef.current = 1;
    setMotionProgress(1);
    setIsExporting(true);
    setIsVideoExporting(true);

    try {
      // Wait for React commit so selection rings, grid, and live CSS motion transforms reset before layer snapshots
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const result = await exportAnimatedPosterVideo({
        artboardNode: node,
        design: designRef.current,
        motion: activeMotion,
        onProgress: setVideoProgress,
      });

      const spec = ASPECT_RATIOS[designRef.current.aspectRatio];
      const url = URL.createObjectURL(result.blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `zailco-${designRef.current.templateId}-${spec.width}x${spec.height}.${result.extension}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast(`تم تصدير الفيديو المتحرك (${result.extension.toUpperCase()}) بنجاح`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'تعذر تصدير الفيديو في هذا المتصفح، يمكنك استخدام التصدير الثابت PNG أو JPG';
      setVideoError(msg);
      showToast(msg);
    } finally {
      setIsExporting(false);
      setIsVideoExporting(false);
    }
  }, [showToast]);

  const handlePrepareWhatsAppStatusFromDesign = async (
    captionText: string,
    draft?: ReadyDraftItem
  ): Promise<{
    dataUrl: string;
    copied: boolean;
    canNativeShare: boolean;
    file?: File;
  }> => {
    // 1. Switch canvas to vertical WhatsApp Status 1080x1920
    if (draft) {
      const storyDraft: ReadyDraftItem = { ...draft, aspectRatio: 'story' };
      const storyDesign = applyLockedLogoToDesign(
        buildDesignFromReadyDraft(
          storyDraft,
          designRef.current.context,
          wordRulesRef.current,
          productCatalogRef.current
        ),
        lockedLogoRef.current
      );
      setDesign(storyDesign);
    } else if (designRef.current.aspectRatio !== 'story') {
      updateDesignWithHistory((prev) => adaptDesignToAspectRatio(prev, 'story'));
    }

    // Wait for React commit & canvas layout at 1080x1920
    await new Promise((r) => setTimeout(r, 320));
    const dataUrl = await renderPosterDataUrl('png', 1, { width: 1080, height: 1920 });

    // 2. Copy caption
    let copied = false;
    try {
      await navigator.clipboard.writeText(captionText);
      copied = true;
    } catch {
      copied = false;
    }

    // 3. Download 1080x1920 image
    const link = document.createElement('a');
    link.download = `zailco-whatsapp-status-1080x1920.png`;
    link.href = dataUrl;
    link.click();

    // 4. Build File for Web Share API if supported
    let file: File | undefined;
    let canNativeShare = false;
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      file = new File([blob], 'zailco-whatsapp-status-1080x1920.png', {
        type: 'image/png',
      });
      canNativeShare = Boolean(
        typeof navigator !== 'undefined' &&
          typeof navigator.share === 'function' &&
          typeof navigator.canShare === 'function' &&
          navigator.canShare({ files: [file], text: captionText })
      );
    } catch {
      canNativeShare = false;
    }

    showToast('تم تجهيز وتنزيل صورة حالة واتساب (1080×1920) ونسخ النص');
    return { dataUrl, copied, canNativeShare, file };
  };

  const handleSaveDesign = async () => {
    setIsSaving(true);
    try {
      let thumb: string | undefined;
      try {
        thumb = await renderPosterDataUrl('jpeg', 0.32);
      } catch {
        thumb = undefined;
      }
      const item: SavedDesignItem = {
        id: design.id,
        title: design.headline.text || design.name,
        mode: design.mode,
        aspectRatio: design.aspectRatio,
        thumbnailDataUrl: thumb,
        design,
        savedAt: Date.now(),
      };
      await saveDesignItem(item);
      setSavedItems(await loadSavedDesigns());
      showToast('تم حفظ التصميم في المكتبة المحلية');
    } finally {
      setTimeout(() => setIsSaving(false), 600);
    }
  };

  const handleExportBackup = async () => {
    const jsonText = await exportFullBackup(design, brand);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zailco-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تنزيل النسخة الاحتياطية الكاملة');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const result = await importFullBackup(text);
      if (result.brandKit) {
        setBrand(result.brandKit);
        const restoredLocked: LockedLogoState = {
          ...lockedLogoRef.current,
          imageDataUrl: result.brandKit.customLogoUrl || OFFICIAL_ZAILCO_LOGO_URL,
        };
        setLockedLogo(restoredLocked);
        saveLockedLogo(restoredLocked);
      }
      if (result.currentDesign) setDesign(result.currentDesign);
      setSavedItems(await loadSavedDesigns());
      setLibrary(await loadLibraryMessages());
      setSavedAssets(await loadSavedAssets());
      setCustomTemplates(await loadCustomTemplates());
      setPrepRules(await loadPreparationRules(DEFAULT_PREPARATION_RULES));
      setReadyDrafts(await loadReadyDrafts());
      setProductCatalog(await loadProductCatalog());
      const restoredWordRules = await loadWordFilterRules();
      setWordRules(restoredWordRules);
      if (result.currentDesign) {
        setDesign(applyWordRulesToDesign(result.currentDesign, restoredWordRules));
      }
      showToast(`تمت استعادة النسخة الاحتياطية (${result.importedCount} تصاميم)`);
    } catch {
      showToast('ملف النسخة الاحتياطية غير صالح');
    }
  };

  const pendingReadyDrafts = useMemo(
    () => readyDrafts.filter((d) => d.status === 'ready'),
    [readyDrafts]
  );
  const readyCount = pendingReadyDrafts.length;
  const unreadNotifCount = useMemo(
    () => readyDrafts.filter((d) => d.status === 'ready' && d.isNewUnread !== false).length,
    [readyDrafts]
  );
  const latestReadyDraft = pendingReadyDrafts[0];

  const handleOpenDispatchCenter = useCallback((tab: 'queue' | 'rules' | 'targets' = 'queue') => {
    setDispatchInitialTab(tab);
    setDispatchModalOpen(true);
  }, []);

  const handleMarkDraftRead = useCallback(async (draft: ReadyDraftItem) => {
    const updated: ReadyDraftItem = { ...draft, isNewUnread: false };
    await saveReadyDraft(updated);
    setReadyDrafts(await loadReadyDrafts());
  }, []);

  const handleMarkAllNotificationsRead = useCallback(async () => {
    const toUpdate = readyDrafts.filter((d) => d.isNewUnread !== false);
    if (toUpdate.length === 0) return;
    await Promise.all(toUpdate.map((d) => saveReadyDraft({ ...d, isNewUnread: false })));
    setReadyDrafts(await loadReadyDrafts());
    showToast('تم تحديد جميع الإشعارات كمقروءة');
  }, [readyDrafts, showToast]);

  const handleClearReadOrSentNotifications = useCallback(async () => {
    const toDelete = readyDrafts.filter(
      (d) => d.status === 'sent' || d.isNewUnread === false
    );
    if (toDelete.length === 0) return;
    await Promise.all(toDelete.map((d) => deleteReadyDraft(d.id)));
    setReadyDrafts(await loadReadyDrafts());
    showToast('تم مسح الإشعارات المقروءة والمرسلة');
  }, [readyDrafts, showToast]);

  const handleDeleteDraftItem = useCallback(
    async (id: string) => {
      await deleteReadyDraft(id);
      setReadyDrafts(await loadReadyDrafts());
      showToast('تم حذف الإشعار');
    },
    [showToast]
  );

  const handleOpenDraftItemInEditor = useCallback(
    (draft: ReadyDraftItem) => {
      const { design: loadedDesign, removedTags } = sanitizeDesignWithReport(
        applyLockedLogoToDesign(
          buildDesignFromReadyDraft(
            draft,
            designRef.current.context,
            wordRulesRef.current,
            productCatalogRef.current
          ),
          lockedLogoRef.current
        ),
        wordRulesRef.current
      );
      if (removedTags.length > 0) {
        reportSanitizedTags(removedTags);
      }
      updateDesignWithHistory(() => loadedDesign, true, false);
      setDispatchModalOpen(false);
      setNotifMenuOpen(false);
      setRightDrawerOpen(false);
      setLeftDrawerOpen(false);
      setAlertsDrawerOpen(false);
      showToast(`تم فتح مسودة "${draft.eventTitle}" في المعاينة`);
    },
    [updateDesignWithHistory, showToast, reportSanitizedTags]
  );

  const handleUpdateProductInCatalog = useCallback(
    async (productId: string, patch: Partial<CatalogProduct>) => {
      const updated = productCatalogRef.current.map((p) =>
        p.id === productId ? { ...p, ...patch } : p
      );
      setProductCatalog(updated);
      productCatalogRef.current = updated;
      await saveAllProductCatalog(updated);
      showToast('تم حفظ الصورة المرجعية للمنتج في الكتالوج');
    },
    [showToast]
  );

  const handlePrepareRuleDraftNow = useCallback(
    async (rule: PreparationRule) => {
      const occ = computeNextOccurrence(rule);
      const draft = buildDraftFromRule({
        rule,
        eventDate: occ.date,
        eventKey: `manual_${rule.id}_${Date.now()}`,
        library,
        context: designRef.current.context,
        brand,
        wordRules: wordRulesRef.current,
      });
      await saveReadyDraft(draft);
      setReadyDrafts(await loadReadyDrafts());
      setBannerDismissed(false);
      showToast(`تم تجهيز مسودة "${rule.title}" في قائمة الإشعارات`);
    },
    [library, brand, showToast]
  );

  const selectedCustomLayer = useMemo(
    () =>
      selectedLayer && isCustomLayerId(selectedLayer)
        ? design.customLayers?.find((c) => c.id === selectedLayer) || null
        : null,
    [design.customLayers, selectedLayer]
  );
  const selectedMeta = useMemo(
    () => (selectedLayer ? getLayerTransformMeta(design, selectedLayer) : null),
    [design, selectedLayer]
  );
  const selectedLayerName = useMemo(() => {
    if (!selectedLayer) return 'لوحة التصميم';
    if (selectedLayer === 'background') return 'الخلفية والمشهد';
    if (isCustomLayerId(selectedLayer)) return selectedCustomLayer?.name || 'طبقة مخصصة';
    return BUILTIN_LAYER_LABELS[selectedLayer];
  }, [selectedLayer, selectedCustomLayer]);

  const activeTextInfo = useMemo(() => {
    if (!selectedLayer) return null;
    if (selectedLayer === 'headline' || selectedLayer === 'subheadline' || selectedLayer === 'body') {
      const l = design[selectedLayer];
      return { fontFamily: l.fontFamily, fontSize: l.fontSize, color: l.color, kind: 'builtin' as const };
    }
    if (selectedCustomLayer?.kind === 'text') {
      return {
        fontFamily: selectedCustomLayer.fontFamily || 'Cairo',
        fontSize: selectedCustomLayer.fontSize || 42,
        color: selectedCustomLayer.color || '#FFFFFF',
        kind: 'custom' as const,
      };
    }
    return null;
  }, [design, selectedLayer, selectedCustomLayer]);

  return (
    <div
      dir="rtl"
      className="h-[100dvh] min-h-[100dvh] max-h-[100dvh] w-full max-w-full overflow-hidden flex flex-col bg-[#F5F7F5] dark:bg-[#121513] text-[#1E2421] dark:text-[#E8EFEA] select-none"
    >
      {/* Hidden input for quick Add Image tool (I) */}
      <input
        ref={quickImageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleQuickAddImageFile}
      />
      <input
        ref={quickProductSwapInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleQuickProductUpload}
      />

      {/* Top Studio Header Bar (Brand + Desktop Utilities + Notifications + Share + Export) */}
      <header className="shrink-0 bg-white dark:bg-[#181C1A] border-b border-[#E2E8E4] dark:border-[#2A312D] pt-[max(env(safe-area-inset-top),var(--safe-area-inset-top,0px),32px)] pb-1.5 px-2.5 sm:px-3 lg:px-4">
        <div className="h-11 sm:h-12 flex items-center gap-1.5 overflow-hidden min-w-0 w-full">
          {/* Zone 1: Brand Title + Real Network State */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 xl:flex-initial overflow-hidden">
            {!headerLogoErr ? (
              <img
                src={brand.customLogoUrl || lockedLogo.imageDataUrl || OFFICIAL_ZAILCO_LOGO_URL}
                alt="الشعار الرسمي"
                onError={() => setHeaderLogoErr(true)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg object-contain bg-white border border-[#DCE3DE] dark:border-[#2E3631] p-0.5 shrink-0"
              />
            ) : (
              <div className="shrink-0">
                <ZailaiLogoMark size={32} />
              </div>
            )}
            <div className="min-w-0 flex-1 flex flex-col overflow-hidden">
              <span className="min-w-0 flex-1 truncate text-xs sm:text-sm font-extrabold text-[#1E2421] dark:text-[#E8EFEA]">
                الزيلعي للإعلام
              </span>
              <span className="text-[10px] font-semibold text-[#5F6D64] dark:text-[#9BA8A0] flex md:hidden items-center gap-1 whitespace-nowrap truncate">
                {isOnline ? 'متصل' : 'أوفلاين'}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-[#5F6D64] dark:text-[#9BA8A0] hidden md:flex items-center gap-1 whitespace-nowrap shrink-0">
              {isOnline ? (
                <Wifi className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80]" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-[#D97706]" />
              )}
              <span>{isOnline ? 'متصل' : 'دون إنترنت'}</span>
            </span>
          </div>

        {/* Zone 2 (Desktop xl+): Mode Switcher + Aspect Ratio Switcher + Studio Utilities */}
        <div className="hidden xl:flex items-center justify-center gap-2 overflow-x-auto no-scrollbar min-w-0 flex-1">
          <div className="flex items-center gap-0.5 p-1 bg-[#F2F5F3] dark:bg-[#121513] rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setEditorMode('quick')}
              className={`px-2 py-1 text-[11px] font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                editorMode === 'quick'
                  ? 'bg-white dark:bg-[#222925] text-[#1B7F3A] dark:text-[#4ADE80] shadow-xs'
                  : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white'
              }`}
            >
              <Wand2 className="w-3 h-3" />
              <span>الوضع الذكي</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorMode('studio')}
              className={`px-2 py-1 text-[11px] font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                editorMode === 'studio'
                  ? 'bg-white dark:bg-[#222925] text-[#1B7F3A] dark:text-[#4ADE80] shadow-xs'
                  : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>المصمم الحر</span>
            </button>
          </div>
          <div className="flex items-center gap-0.5 p-1 bg-[#F2F5F3] dark:bg-[#121513] rounded-lg shrink-0">
            {(Object.keys(ASPECT_RATIOS) as AspectRatioId[]).map((id) => {
              const spec = ASPECT_RATIOS[id];
              const active = design.aspectRatio === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleAspectRatioChange(id)}
                  className={`px-2 py-1 text-xs font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#222925] text-[#1B7F3A] dark:text-[#4ADE80] shadow-xs'
                      : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white'
                  }`}
                >
                  {spec.label}{' '}
                  <span className="tabular-nums opacity-75">{spec.subtitle}</span>
                </button>
              );
            })}
          </div>

          <div className="h-5 w-[1px] bg-[#E2E8E4] dark:bg-[#2A312D] shrink-0" />

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              disabled={history.length === 0}
              onClick={handleUndo}
              title="تراجع (Ctrl+Z)"
              className="p-1.5 rounded-lg text-[#4B5850] dark:text-[#9BA8A0] hover:bg-[#F2F5F3] dark:hover:bg-[#222925] disabled:opacity-35 cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={redoStack.length === 0}
              onClick={handleRedo}
              title="إعادة (Ctrl+Y)"
              className="p-1.5 rounded-lg text-[#4B5850] dark:text-[#9BA8A0] hover:bg-[#F2F5F3] dark:hover:bg-[#222925] disabled:opacity-35 cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleResetTemplate}
              className="px-2 py-1.5 rounded-lg text-xs font-bold text-[#4B5850] dark:text-[#9BA8A0] hover:bg-[#F2F5F3] dark:hover:bg-[#222925] cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط القالب</span>
            </button>
          </div>

          <div className="h-5 w-[1px] bg-[#E2E8E4] dark:bg-[#2A312D] shrink-0" />

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={isSyncing}
              onClick={handleSyncLibrary}
              className="px-2 py-1.5 rounded-lg text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA] hover:bg-[#F2F5F3] dark:hover:bg-[#222925] cursor-pointer flex items-center gap-1 whitespace-nowrap disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80] ${isSyncing ? 'animate-spin' : ''}`} />
              <span>تحديث المكتبة</span>
            </button>
            {dailyGiftCollection && (
              <button
                type="button"
                onClick={() => {
                  setNotifInitialTab('gifts');
                  setNotifMenuOpen(true);
                }}
                className="px-2 py-1.5 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1.5 whitespace-nowrap bg-gradient-to-l from-[#FFF3D1] to-[#E9F6EE] dark:from-[#352B14] dark:to-[#17271D] text-[#9A6B00] dark:text-[#FCD34D] border border-[#F5B800]/50 hover:border-[#F5B800] transition-colors"
                title="تصفح هدايا اليوم التلقائية لجميع المنتجات والأنواع"
              >
                <Gift className="w-3.5 h-3.5 text-[#D99B00]" />
                <span>هدية اليوم</span>
                <span className="px-1.5 py-0.5 text-[10px] font-extrabold bg-[#1B7F3A] text-white rounded-md tabular-nums leading-none">
                  {dailyGiftCollection.items.length}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={handleActivateMotionMode}
              className={`px-2 py-1.5 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                isMotionEnabled
                  ? 'bg-[#F3FBF5] dark:bg-[#1E2B23] text-[#1B7F3A] dark:text-[#4ADE80]'
                  : 'text-[#1E2421] dark:text-[#E8EFEA] hover:bg-[#F2F5F3] dark:hover:bg-[#222925]'
              }`}
            >
              <Film className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80]" />
              <span>فيديو متحرك</span>
            </button>
            <button
              type="button"
              onClick={() => setCaptionModalOpen(true)}
              className="px-2 py-1.5 rounded-lg text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA] hover:bg-[#F2F5F3] dark:hover:bg-[#222925] cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <MessageSquareText className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80]" />
              <span>محتوى يومي وواتساب</span>
            </button>
            <button
              type="button"
              onClick={() => setSavedModalOpen(true)}
              className="px-2 py-1.5 rounded-lg text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA] hover:bg-[#F2F5F3] dark:hover:bg-[#222925] cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80]" />
              <span>المحفوظات</span>
            </button>
            <button
              type="button"
              onClick={openBrandSettingsWithLock}
              className="px-2 py-1.5 rounded-lg text-xs font-bold text-[#1E2421] dark:text-[#E8EFEA] hover:bg-[#F2F5F3] dark:hover:bg-[#222925] cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              {settingsPin.trim() ? (
                <KeyRound className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80]" />
              ) : (
                <Settings className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80]" />
              )}
              <span>الهوية</span>
            </button>
          </div>
        </div>

        {/* Zone 3: Notification Bell (Badge strictly inside button) + Theme + Direct Share + Primary Export */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div ref={notifMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setNotifInitialTab('all');
                setNotifMenuOpen((prev) => !prev);
              }}
              className={`relative shrink-0 h-9 min-w-[36px] px-2 rounded-lg text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors border border-transparent ${
                notifMenuOpen
                  ? 'bg-[#F3FBF5] dark:bg-[#1E2B23] text-[#1B7F3A] dark:text-[#4ADE80] border-[#CBE6D2] dark:border-[#2C4735]'
                  : 'text-[#1E2421] dark:text-[#E8EFEA] bg-[#F8FAF8] dark:bg-[#202622] border-[#E2E8E4] dark:border-[#2E3631] hover:bg-[#F2F5F3] dark:hover:bg-[#222925]'
              }`}
              title="الإشعارات والتنبيهات اليومية"
            >
              <span className="relative shrink-0 w-6 h-6 inline-flex items-center justify-center">
                <Bell className="w-4 h-4 text-[#1B7F3A] dark:text-[#4ADE80]" />
                {(unreadNotifCount > 0 || readyCount > 0) && (
                  <span
                    className={`absolute top-0 right-0 min-w-[14px] h-[14px] px-0.5 text-[8.5px] font-black text-white rounded-full flex items-center justify-center leading-none ring-1 ring-white dark:ring-[#181C1A] pointer-events-none ${
                      unreadNotifCount > 0 ? 'bg-[#1B7F3A]' : 'bg-[#64746B]'
                    }`}
                  >
                    {unreadNotifCount > 0 ? unreadNotifCount : readyCount}
                  </span>
                )}
              </span>
              <span className="hidden xl:inline whitespace-nowrap">الإشعارات</span>
            </button>

            {notifMenuOpen && (
              <div className="fixed left-2 sm:left-4 top-[calc(3.25rem+max(env(safe-area-inset-top),var(--safe-area-inset-top,0px),32px))] w-[360px] max-w-[calc(100vw-1rem)] rounded-2xl border border-[#DCE3DE] dark:border-[#2E3631] bg-white dark:bg-[#181C1A] shadow-2xl overflow-hidden z-50">
                <NotificationsPanel
                  compact
                  drafts={readyDrafts}
                  dailyGifts={dailyGiftCollection?.items || []}
                  rules={prepRules}
                  initialTab={notifInitialTab}
                  onMarkDraftRead={handleMarkDraftRead}
                  onMarkAllRead={handleMarkAllNotificationsRead}
                  onClearReadOrSent={handleClearReadOrSentNotifications}
                  onDeleteDraft={handleDeleteDraftItem}
                  onOpenDraftInEditor={handleOpenDraftItemInEditor}
                  onRegenerateDailyGifts={() => void runAutonomousDailyRoutine({ forceDaily: true })}
                  onPrepareRuleNow={handlePrepareRuleDraftNow}
                  onOpenDispatchCenter={handleOpenDispatchCenter}
                  onNotifyToast={showToast}
                  onClosePopover={() => setNotifMenuOpen(false)}
                />
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setStudioTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            title={studioTheme === 'dark' ? 'التبديل للوضع النهاري' : 'التبديل للوضع الداكن'}
            className="h-9 w-9 rounded-lg border border-[#E2E8E4] dark:border-[#2E3631] bg-[#F8FAF8] dark:bg-[#202622] text-[#4B5850] dark:text-[#F5B800] hover:bg-[#EFF3F0] dark:hover:bg-[#2A312D] cursor-pointer shrink-0 flex items-center justify-center"
          >
            {studioTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <PWAInstallButton />
          <button
            type="button"
            disabled={isExporting}
            onClick={handleDirectShare}
            title="مشاركة التصميم مباشرة (واتساب والتطبيقات)"
            className="h-9 px-2.5 sm:px-3 bg-[#F2F5F3] dark:bg-[#202722] border border-[#DCE3DE] dark:border-[#343E38] text-[#1E2421] dark:text-[#E8EFEA] hover:border-[#1B7F3A] text-xs font-bold rounded-lg transition-colors flex items-center gap-1 shrink-0 whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            <Share2 className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80] shrink-0" />
            <span>مشاركة</span>
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={() => handleExportImage('png')}
            className="h-9 px-2.5 sm:px-3.5 bg-[#1B7F3A] text-white text-xs font-bold rounded-lg hover:bg-[#15642D] transition-colors flex items-center gap-1 shrink-0 whitespace-nowrap cursor-pointer disabled:opacity-60 shadow-xs"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">
              {isExporting ? 'جاري التصدير...' : 'تصدير التصميم'}
            </span>
            <span className="sm:hidden">{isExporting ? '...' : 'تصدير'}</span>
          </button>
        </div>
        </div>
      </header>

      {/* Separated Independent Horizontal Strip for Aspect Ratios & Quick Mode (Mobile & Tablet < xl) */}
      <div className="xl:hidden shrink-0 bg-[#F8FAF8] dark:bg-[#141716] border-b border-[#E2E8E4] dark:border-[#2A312D] px-2.5 py-1.5 flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar">
        <div className="flex flex-nowrap items-center gap-0.5 p-0.5 bg-[#EAEFEA] dark:bg-[#1C221E] rounded-lg shrink-0">
          {(Object.keys(ASPECT_RATIOS) as AspectRatioId[]).map((id) => {
            const spec = ASPECT_RATIOS[id];
            const active = design.aspectRatio === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleAspectRatioChange(id)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#242D28] text-[#1B7F3A] dark:text-[#4ADE80] shadow-xs'
                    : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white'
                }`}
              >
                {spec.label}
              </button>
            );
          })}
        </div>

        <div className="h-4 w-[1px] bg-[#DCE3DE] dark:bg-[#2E3631] shrink-0" />

        <div className="flex flex-nowrap items-center gap-0.5 p-0.5 bg-[#EAEFEA] dark:bg-[#1C221E] rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setEditorMode('quick')}
            className={`px-2 py-1 text-[11px] font-bold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
              editorMode === 'quick'
                ? 'bg-white dark:bg-[#242D28] text-[#1B7F3A] dark:text-[#4ADE80] shadow-xs'
                : 'text-[#5F6D64] dark:text-[#9BA8A0]'
            }`}
          >
            <Wand2 className="w-3 h-3" />
            <span>الوضع الذكي</span>
          </button>
          <button
            type="button"
            onClick={() => setEditorMode('studio')}
            className={`px-2 py-1 text-[11px] font-bold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
              editorMode === 'studio'
                ? 'bg-white dark:bg-[#242D28] text-[#1B7F3A] dark:text-[#4ADE80] shadow-xs'
                : 'text-[#5F6D64] dark:text-[#9BA8A0]'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>المصمم الحر</span>
          </button>
        </div>

        <div className="h-4 w-[1px] bg-[#DCE3DE] dark:bg-[#2E3631] shrink-0" />

        <div className="flex flex-nowrap items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={history.length === 0}
            onClick={handleUndo}
            title="تراجع"
            className="p-1.5 rounded-lg bg-white dark:bg-[#1F2521] border border-[#DCE3DE] dark:border-[#2E3631] text-[#4B5850] dark:text-[#9BA8A0] disabled:opacity-35 cursor-pointer shrink-0"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            title="إعادة"
            className="p-1.5 rounded-lg bg-white dark:bg-[#1F2521] border border-[#DCE3DE] dark:border-[#2E3631] text-[#4B5850] dark:text-[#9BA8A0] disabled:opacity-35 cursor-pointer shrink-0"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetTemplate}
            className="px-2 py-1 rounded-lg bg-white dark:bg-[#1F2521] border border-[#DCE3DE] dark:border-[#2E3631] text-[11px] font-bold text-[#4B5850] dark:text-[#9BA8A0] cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>ضبط</span>
          </button>
        </div>
      </div>

      {/* Main Studio Workspace: Preview as Primary Workspace + Floating Overlay Side Panels */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Center Interactive Photoshop Canvas Viewport (Primary Visible View) */}
        <main className="flex-1 w-full h-full relative flex flex-col min-w-0 studio-canvas-bg overflow-hidden">

          {/* Compact Collapsible Unified Announcement Bar (Gift + Ready Drafts) */}
          {((dailyGiftCollection && !dailyGiftBannerDismissed) || (readyCount > 0 && latestReadyDraft && !bannerDismissed)) && (() => {
            const heroItem =
              dailyGiftCollection?.items.find((i) => i.id === dailyGiftCollection.heroDraftId) ||
              dailyGiftCollection?.items[0];
            const showGift = Boolean(heroItem && !dailyGiftBannerDismissed);
            const showReady = Boolean(readyCount > 0 && latestReadyDraft && !bannerDismissed);
            if (!showGift && !showReady) return null;

            return (
              <div className="shrink-0 bg-gradient-to-l from-[#FFF8E6] via-[#F3FBF5] to-[#E8F5EC] dark:from-[#2B2310] dark:via-[#16231A] dark:to-[#142017] border-b border-[#F5B800]/45 px-2.5 sm:px-4 py-1.5 z-20">
                {topBannerCollapsed ? (
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Gift className="w-3.5 h-3.5 text-[#D99B00] shrink-0" />
                      <span className="font-bold text-[#1E2421] dark:text-[#E8EFEA] truncate">
                        {showGift && heroItem ? `هدية اليوم (${dailyGiftCollection?.items.length || 0})` : ''}
                        {showGift && showReady ? ' · ' : ''}
                        {showReady ? `جاهز للنشر (${readyCount})` : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTopBannerCollapsed(false)}
                      className="px-2 py-0.5 rounded bg-white/80 dark:bg-[#1E2421]/80 border border-[#DCE3DE] dark:border-[#343E38] text-[10.5px] font-bold text-[#1B7F3A] dark:text-[#4ADE80] flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <span>عرض التفاصيل</span>
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#F5B800] text-[#141716] flex items-center justify-center shrink-0 shadow-xs">
                        {showGift ? <Gift className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] sm:text-xs font-extrabold text-[#1E2421] dark:text-[#E8EFEA] flex items-center gap-1.5 truncate">
                          {showGift && heroItem ? (
                            <>
                              <span>هدية اليوم</span>
                              <span className="text-[10px] font-bold text-[#B47D00] dark:text-[#FACC15] truncate">
                                · {heroItem.eventTitle.replace(/^🎁\s*هدية اليوم\s*·\s*/, '')}
                              </span>
                            </>
                          ) : (
                            <span>جاهز للنشر ({readyCount}) · {latestReadyDraft?.eventTitle}</span>
                          )}
                          {showReady && showGift && (
                            <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-[#1B7F3A]/15 text-[10px] font-bold text-[#1B7F3A] dark:text-[#4ADE80] shrink-0">
                              +{readyCount} جاهز للنشر
                            </span>
                          )}
                        </div>
                        {showGift && heroItem && (
                          <p className="text-[10.5px] text-[#4B5850] dark:text-[#A7B6AD] truncate">
                            {heroItem.posterText.headline} — {heroItem.posterText.subheadline}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                      {showGift && heroItem && (
                        <button
                          type="button"
                          onClick={() => handleOpenDraftItemInEditor(heroItem)}
                          className="px-2 sm:px-2.5 py-1 text-[10.5px] sm:text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer whitespace-nowrap shadow-xs flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3 text-[#F5B800]" />
                          <span>فتح الهدية</span>
                        </button>
                      )}
                      {showReady && (
                        <button
                          type="button"
                          onClick={() => setDispatchModalOpen(true)}
                          className="px-2 py-1 text-[10.5px] sm:text-xs font-bold bg-white dark:bg-[#202722] text-[#1E2421] dark:text-[#E8EFEA] border border-[#DCE3DE] dark:border-[#343E38] rounded-lg hover:border-[#1B7F3A] cursor-pointer whitespace-nowrap"
                        >
                          النشر ({readyCount})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setTopBannerCollapsed(true)}
                        title="طي الشريط لتوسيع لوحة التصميم"
                        className="p-1 rounded text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-black/5 cursor-pointer"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDailyGiftBannerDismissed(true);
                          setBannerDismissed(true);
                        }}
                        title="إغلاق التنبيه مؤقتاً"
                        className="p-1 rounded text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-black/5 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Photoshop Top Contextual Options Bar (Strict single-row flex-nowrap + overflow-x-auto, zero clipping) */}
          <div className="shrink-0 min-h-[44px] bg-white/95 dark:bg-[#1B201D]/95 backdrop-blur-xs border-b border-[#E2E8E4] dark:border-[#2A312D] px-2.5 sm:px-3 py-1.5 flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar z-20">
            <span className="px-2.5 py-1 rounded-md bg-[#F2F5F3] dark:bg-[#242B27] text-[11px] font-extrabold text-[#1B7F3A] dark:text-[#4ADE80] whitespace-nowrap shrink-0">
              {selectedLayerName}
            </span>

            {selectedLayer && selectedLayer !== 'background' && selectedMeta ? (
              <>
                {activeTextInfo && (
                  <>
                    <select
                      value={activeTextInfo.fontFamily}
                      onChange={(e) => {
                        const fontFamily = e.target.value as 'Cairo' | 'Tajawal' | 'Amiri' | 'Aref Ruqaa';
                        updateDesignWithHistory((prev) => {
                          if (isCustomLayerId(selectedLayer)) {
                            return {
                              ...prev,
                              customLayers: (prev.customLayers || []).map((cl) =>
                                cl.id === selectedLayer ? { ...cl, fontFamily } : cl
                              ),
                            };
                          }
                          if (
                            selectedLayer === 'headline' ||
                            selectedLayer === 'subheadline' ||
                            selectedLayer === 'body'
                          ) {
                            return { ...prev, [selectedLayer]: { ...prev[selectedLayer], fontFamily } };
                          }
                          return prev;
                        });
                      }}
                      className="h-7 px-2 text-[11px] font-bold rounded-md border border-[#DCE3DE] dark:border-[#343E38] bg-white dark:bg-[#141716] shrink-0 min-w-[82px] whitespace-nowrap"
                    >
                      <option value="Cairo">Cairo</option>
                      <option value="Tajawal">Tajawal</option>
                      <option value="Amiri">Amiri</option>
                      <option value="Aref Ruqaa">Aref Ruqaa</option>
                    </select>

                    <div className="h-7 flex items-center gap-1 bg-[#F2F5F3] dark:bg-[#141716] border border-[#DCE3DE] dark:border-[#343E38] rounded-md px-1.5 shrink-0 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          handleResizeLayer(selectedLayer, {
                            fontSize: Math.max(14, activeTextInfo.fontSize - 2),
                          })
                        }
                        className="text-xs font-bold px-1 hover:text-[#1B7F3A] dark:hover:text-[#4ADE80] cursor-pointer shrink-0"
                      >
                        -
                      </button>
                      <span className="text-[11px] font-bold tabular-nums min-w-[42px] text-center whitespace-nowrap shrink-0">
                        {activeTextInfo.fontSize}px
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleResizeLayer(selectedLayer, {
                            fontSize: Math.min(180, activeTextInfo.fontSize + 2),
                          })
                        }
                        className="text-xs font-bold px-1 hover:text-[#1B7F3A] dark:hover:text-[#4ADE80] cursor-pointer shrink-0"
                      >
                        +
                      </button>
                    </div>

                    <input
                      type="color"
                      title="لون النص"
                      value={activeTextInfo.color}
                      onChange={(e) => {
                        const color = e.target.value;
                        updateDesignWithHistory((prev) => {
                          if (isCustomLayerId(selectedLayer)) {
                            return {
                              ...prev,
                              customLayers: (prev.customLayers || []).map((cl) =>
                                cl.id === selectedLayer ? { ...cl, color } : cl
                              ),
                            };
                          }
                          if (
                            selectedLayer === 'headline' ||
                            selectedLayer === 'subheadline' ||
                            selectedLayer === 'body'
                          ) {
                            return { ...prev, [selectedLayer]: { ...prev[selectedLayer], color } };
                          }
                          return prev;
                        });
                      }}
                      className="w-7 h-7 p-0.5 rounded-md border border-[#DCE3DE] dark:border-[#343E38] cursor-pointer shrink-0 bg-white dark:bg-[#141716]"
                    />
                  </>
                )}

                <div className="h-4 w-[1px] bg-[#E2E8E4] dark:bg-[#2E3631] shrink-0" />

                {/* Opacity Quick Control */}
                <div className="flex flex-nowrap items-center gap-1.5 shrink-0 whitespace-nowrap bg-[#F8FAF8] dark:bg-[#141716] border border-[#E2E8E4] dark:border-[#2E3631] rounded-md px-2 h-7">
                  <span className="text-[11px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] whitespace-nowrap shrink-0">
                    شفافية
                  </span>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    step={5}
                    disabled={selectedLayer === 'logoBlock'}
                    value={selectedMeta.opacity}
                    onChange={(e) =>
                      updateDesignWithHistory(
                        (prev) =>
                          updateLayerTransformMeta(prev, selectedLayer, {
                            opacity: Number(e.target.value),
                          }),
                        false
                      )
                    }
                    className="w-16 shrink-0 accent-[#1B7F3A] disabled:opacity-40 cursor-pointer"
                  />
                  <span className="text-[11px] font-bold tabular-nums min-w-[36px] text-center whitespace-nowrap shrink-0">
                    {selectedMeta.opacity}%
                  </span>
                </div>

                {/* Blend Mode Quick Select */}
                {selectedLayer !== 'logoBlock' && (
                  <select
                    value={selectedMeta.blendMode}
                    onChange={(e) =>
                      updateDesignWithHistory((prev) =>
                        updateLayerTransformMeta(prev, selectedLayer, {
                          blendMode: e.target.value as BlendMode,
                        })
                      )
                    }
                    className="h-7 px-2 text-[11px] font-semibold rounded-md border border-[#DCE3DE] dark:border-[#343E38] bg-white dark:bg-[#141716] shrink-0 whitespace-nowrap"
                    title="نمط الدمج (Blend Mode)"
                  >
                    {BLEND_MODE_OPTIONS.map((bm) => (
                      <option key={bm.id} value={bm.id}>
                        {bm.label}
                      </option>
                    ))}
                  </select>
                )}

                <div className="h-4 w-[1px] bg-[#E2E8E4] dark:bg-[#2E3631] shrink-0" />

                {/* Layer Stack & Lock Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateDesignWithHistory((prev) => moveLayerInStack(prev, selectedLayer, 'up'))
                    }
                    title="تقديم للأمام"
                    className="p-1.5 rounded hover:bg-[#F2F5F3] dark:hover:bg-[#2A312D] text-[#4B5850] dark:text-[#C5D1CA] cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateDesignWithHistory((prev) => moveLayerInStack(prev, selectedLayer, 'down'))
                    }
                    title="إرجاع للخلف"
                    className="p-1.5 rounded hover:bg-[#F2F5F3] dark:hover:bg-[#2A312D] text-[#4B5850] dark:text-[#C5D1CA] cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  {selectedLayer !== 'logoBlock' && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = duplicateLayerInDesign(designRef.current, selectedLayer);
                        if (res.newLayerId) {
                          updateDesignWithHistory(() => res.nextDesign);
                          setSelectedLayer(res.newLayerId);
                          showToast('تم تكرار الطبقة');
                        } else {
                          showToast('يمكن تكرار النصوص والأشكال والصور المضافة');
                        }
                      }}
                      title="تكرار الطبقة"
                      className="p-1.5 rounded hover:bg-[#F2F5F3] dark:hover:bg-[#2A312D] text-[#4B5850] dark:text-[#C5D1CA] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedLayer === 'logoBlock') {
                        handleToggleLogoLock();
                      } else {
                        updateDesignWithHistory((prev) =>
                          updateLayerTransformMeta(prev, selectedLayer, {
                            locked: !selectedMeta.locked,
                          })
                        );
                      }
                    }}
                    title={selectedMeta.locked ? 'فك قفل الطبقة' : 'قفل الطبقة'}
                    className={`p-1.5 rounded cursor-pointer ${
                      (selectedLayer === 'logoBlock'
                        ? lockedLogo.lockImageOnTemplateSwitch
                        : selectedMeta.locked)
                        ? 'bg-[#FFF3CD] dark:bg-[#3A2F10] text-[#9A6B00] dark:text-[#FCD34D]'
                        : 'hover:bg-[#F2F5F3] dark:hover:bg-[#2A312D] text-[#4B5850] dark:text-[#C5D1CA]'
                    }`}
                  >
                    {(selectedLayer === 'logoBlock'
                      ? lockedLogo.lockImageOnTemplateSwitch
                      : selectedMeta.locked) ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : (
                      <Unlock className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {isCustomLayerId(selectedLayer) && (
                    <button
                      type="button"
                      onClick={() => {
                        const delId = selectedLayer;
                        updateDesignWithHistory((prev) => deleteCustomLayerFromDesign(prev, delId));
                        setSelectedLayer('headline');
                        showToast('تم حذف الطبقة');
                      }}
                      title="حذف الطبقة"
                      className="p-1.5 rounded hover:bg-red-500/15 text-[#DC2626] dark:text-[#F87171] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 text-[11px] text-[#5F6D64] dark:text-[#9BA8A0]">
                <span className="tabular-nums font-semibold">
                  {ASPECT_RATIOS[design.aspectRatio].width}×{ASPECT_RATIOS[design.aspectRatio].height} px
                </span>
                <button
                  type="button"
                  onClick={handleQuickAddText}
                  className="px-2 py-0.5 rounded bg-[#1B7F3A]/15 text-[#1B7F3A] dark:text-[#4ADE80] font-bold hover:bg-[#1B7F3A]/25 cursor-pointer whitespace-nowrap"
                >
                  + نص حر
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAddShape('rounded')}
                  className="px-2 py-0.5 rounded bg-[#F2F5F3] dark:bg-[#242B27] font-bold hover:bg-[#E4EAE6] dark:hover:bg-[#2F3833] cursor-pointer whitespace-nowrap"
                >
                  + شكل
                </button>
              </div>
            )}

            <div className="flex flex-nowrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setRightDrawerOpen((v) => !v)}
                title="إظهار / إخفاء قائمة المحتوى والمنتجات والعبوات كقائمة جانبية عائمة"
                className={`hidden lg:flex px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  rightDrawerOpen
                    ? 'bg-[#1B7F3A] text-white border-[#1B7F3A]'
                    : 'bg-[#F2F5F3] dark:bg-[#242B27] border-[#DCE3DE] dark:border-[#343E38] text-[#1E2421] dark:text-[#E8EFEA] hover:border-[#1B7F3A]'
                }`}
              >
                <PanelRight className="w-3.5 h-3.5" />
                <span>المحتوى والمنتجات</span>
              </button>
              <button
                type="button"
                onClick={() => setLeftDrawerOpen((v) => !v)}
                title="إظهار / إخفاء قائمة الطبقات والخصائص كقائمة جانبية عائمة"
                className={`hidden lg:flex px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  leftDrawerOpen
                    ? 'bg-[#1B7F3A] text-white border-[#1B7F3A]'
                    : 'bg-[#F2F5F3] dark:bg-[#242B27] border-[#DCE3DE] dark:border-[#343E38] text-[#1E2421] dark:text-[#E8EFEA] hover:border-[#1B7F3A]'
                }`}
              >
                <PanelLeft className="w-3.5 h-3.5" />
                <span>الطبقات والخصائص</span>
              </button>
              <button
                type="button"
                onClick={handleCycleLayout}
                title="تغيير تنسيق وتوزيع العناصر مع تثبيت الشعار"
                className="px-2.5 py-1 rounded-lg bg-[#F2F5F3] dark:bg-[#242B27] border border-[#DCE3DE] dark:border-[#343E38] text-[11px] font-bold text-[#1E2421] dark:text-[#E8EFEA] hover:bg-[#E5ECE8] cursor-pointer flex items-center gap-1 whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80]" />
                <span>تغيير التنسيق</span>
              </button>
              <button
                type="button"
                onClick={handleCycleProductPhoto}
                title="تبديل صورة المنتج مباشرة في المعاينة"
                className="px-2.5 py-1 rounded-lg bg-[#F2F5F3] dark:bg-[#242B27] border border-[#DCE3DE] dark:border-[#343E38] text-[11px] font-bold text-[#1E2421] dark:text-[#E8EFEA] hover:bg-[#E5ECE8] cursor-pointer flex items-center gap-1 whitespace-nowrap"
              >
                <ImagePlus className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80]" />
                <span>تغيير صورة المنتج</span>
              </button>
              <button
                type="button"
                onClick={() => quickProductSwapInputRef.current?.click()}
                title="رفع صورة منتج جديدة من الجهاز"
                className="px-2 py-1 rounded-lg bg-[#F2F5F3] dark:bg-[#242B27] border border-[#DCE3DE] dark:border-[#343E38] text-[11px] font-bold text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1B7F3A] cursor-pointer whitespace-nowrap"
              >
                رفع صورة
              </button>
              <button
                type="button"
                onClick={handleAutoArrangeLayers}
                title="ترتيب جميع الطبقات تلقائياً داخل الإطار بدون تراكب"
                className="px-2.5 py-1 rounded-lg bg-[#1B7F3A] text-white text-[11px] font-bold hover:bg-[#15642D] cursor-pointer flex items-center gap-1 whitespace-nowrap shadow-xs"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#F5B800]" />
                <span>ترتيب تلقائي</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextVal = !autoPreventOverlap;
                  setAutoPreventOverlap(nextVal);
                  if (nextVal) {
                    setDesign((prev) =>
                      resolveLayerOverlaps(
                        prev,
                        selectedLayerRef.current,
                        lockedLogoRef.current.lockImageOnTemplateSwitch
                      )
                    );
                    showToast('تم تفعيل منع تراكب الطبقات تلقائياً');
                  } else {
                    showToast('تم إيقاف منع التراكب التلقائي (تحريك حر)');
                  }
                }}
                title="منع تراكب الطبقات تلقائياً عند السحب أو تعديل النصوص"
                className={`px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap transition-colors ${
                  autoPreventOverlap
                    ? 'bg-[#E9F6EE] dark:bg-[#1E3326] border-[#1B7F3A] text-[#1B7F3A] dark:text-[#4ADE80]'
                    : 'bg-[#F2F5F3] dark:bg-[#242B27] border-[#DCE3DE] dark:border-[#343E38] text-[#5F6D64] dark:text-[#9BA8A0]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{autoPreventOverlap ? 'منع التراكب' : 'تراكب حر'}</span>
              </button>
              {editorMode === 'quick' && (
                <>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={handleSaveDesign}
                    className="px-2.5 py-1 rounded-lg border border-[#DCE3DE] bg-white text-[11px] font-bold text-[#1E2421] hover:bg-[#F2F5F3] cursor-pointer whitespace-nowrap"
                  >
                    {isSaving ? 'تم الحفظ' : 'حفظ'}
                  </button>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => handleExportImage('jpeg')}
                    className="px-2.5 py-1 rounded-lg border border-[#DCE3DE] bg-white text-[11px] font-bold text-[#1E2421] hover:bg-[#F2F5F3] cursor-pointer whitespace-nowrap"
                  >
                    JPG
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Workspace Body: Photoshop Vertical Tool Dock + Viewport */}
          <div className="flex-1 flex min-h-0 overflow-hidden relative">
            {/* Desktop Floating Side Panel Quick Launcher Edge Tabs (Positioned cleanly inside canvas viewport so they never overlap contextual properties bar) */}
            {!rightDrawerOpen && (
              <button
                type="button"
                onClick={() => setRightDrawerOpen(true)}
                title="فتح قائمة المحتوى والمنتجات والقوالب"
                className="hidden lg:flex absolute right-0 top-3 z-25 bg-white/95 dark:bg-[#1B201D]/95 backdrop-blur-sm border border-r-0 border-[#DCE3DE] dark:border-[#2E3631] shadow-lg rounded-l-xl px-2.5 py-2 items-center gap-1.5 text-xs font-bold text-[#1B7F3A] dark:text-[#4ADE80] hover:bg-[#F2F5F3] dark:hover:bg-[#252E28] cursor-pointer transition-all"
              >
                <PanelRight className="w-4 h-4" />
                <span>المحتوى والمنتجات</span>
              </button>
            )}

            {!leftDrawerOpen && (
              <button
                type="button"
                onClick={() => setLeftDrawerOpen(true)}
                title="فتح قائمة الطبقات والخصائص والمؤثرات"
                className="hidden lg:flex absolute left-0 top-3 z-25 bg-white/95 dark:bg-[#1B201D]/95 backdrop-blur-sm border border-l-0 border-[#DCE3DE] dark:border-[#2E3631] shadow-lg rounded-r-xl px-2.5 py-2 items-center gap-1.5 text-xs font-bold text-[#1B7F3A] dark:text-[#4ADE80] hover:bg-[#F2F5F3] dark:hover:bg-[#252E28] cursor-pointer transition-all"
              >
                <PanelLeft className="w-4 h-4" />
                <span>الطبقات والخصائص</span>
              </button>
            )}
            {/* Photoshop Left/Right Vertical Tool Dock (Desktop - Studio Mode) */}
            {editorMode === 'studio' && (
              <div className="hidden lg:flex flex-col w-12 shrink-0 bg-white dark:bg-[#181C1A] border-l border-[#E2E8E4] dark:border-[#2A312D] py-2.5 items-center gap-1.5 z-20 select-none">
              {(
                [
                  { id: 'select', icon: MousePointer2, label: 'تحديد وتحريك (V)', active: effectiveTool === 'select' },
                  { id: 'hand', icon: Hand, label: 'تحريك مساحة العمل (H / Space)', active: effectiveTool === 'hand' },
                  { id: 'zoom', icon: ZoomIn, label: 'أداة التكبير (Z)', active: effectiveTool === 'zoom' },
                ] as const
              ).map((tool) => {
                const IconComp = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    title={tool.label}
                    onClick={() => setActiveTool(tool.id)}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer relative ${
                      tool.active
                        ? 'bg-[#1B7F3A] text-white shadow-xs'
                        : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-[#F2F5F3] dark:hover:bg-[#242B27] hover:text-[#1E2421] dark:hover:text-white'
                    }`}
                  >
                    <IconComp className="w-4 h-4" />
                  </button>
                );
              })}

              <div className="w-6 h-[1px] bg-[#E2E8E4] dark:bg-[#2A312D] my-0.5" />

              <button
                type="button"
                title="إضافة نص حر (T)"
                onClick={handleQuickAddText}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-[#F2F5F3] dark:hover:bg-[#242B27] hover:text-[#1B7F3A] dark:hover:text-[#4ADE80] cursor-pointer"
              >
                <Type className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="إضافة شكل أو إطار"
                onClick={() => handleQuickAddShape('rounded')}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-[#F2F5F3] dark:hover:bg-[#242B27] hover:text-[#1B7F3A] dark:hover:text-[#4ADE80] cursor-pointer"
              >
                <Shapes className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="إدراج صورة حرة (PNG / JPG)"
                onClick={() => quickImageInputRef.current?.click()}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-[#F2F5F3] dark:hover:bg-[#242B27] hover:text-[#1B7F3A] dark:hover:text-[#4ADE80] cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
              </button>

              <div className="w-6 h-[1px] bg-[#E2E8E4] dark:bg-[#2A312D] my-0.5" />

              <button
                type="button"
                title="إظهار / إخفاء المساطر (R)"
                onClick={() => setShowRulers((r) => !r)}
                className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                  showRulers
                    ? 'bg-[#F3FBF5] dark:bg-[#1E2B23] text-[#1B7F3A] dark:text-[#4ADE80]'
                    : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-[#F2F5F3] dark:hover:bg-[#242B27]'
                }`}
              >
                <Ruler className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="خطوط الشبكة الذكية (G)"
                onClick={() => setShowGrid((g) => !g)}
                className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                  showGrid
                    ? 'bg-[#F3FBF5] dark:bg-[#1E2B23] text-[#1B7F3A] dark:text-[#4ADE80]'
                    : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-[#F2F5F3] dark:hover:bg-[#242B27]'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
            </div>
            )}

            {/* Edit-mode-only lightweight guard notice (never rendered in exports) */}
            {!isExporting && sanitizedGuardTags.length > 0 && (
              <div
                role="status"
                className="absolute top-2.5 left-1/2 -translate-x-1/2 z-25 max-w-[92%] bg-[#ECFDF5]/95 dark:bg-[#16291F]/95 border border-[#86EFAC] dark:border-[#2C5E3E] text-[#14532D] dark:text-[#BBF7D0] px-3 py-1.5 rounded-lg shadow-md backdrop-blur-xs flex items-center gap-2 text-[11px] font-bold"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#1B7F3A] dark:text-[#4ADE80] shrink-0" />
                <span className="truncate">
                  تم استبعاد وسوم نظامية تلقائياً ({sanitizedGuardTags.join(' · ')}) — الإعلان نظيف 100%
                </span>
                <button
                  type="button"
                  onClick={() => setSanitizedGuardTags([])}
                  className="p-0.5 rounded hover:bg-black/10 cursor-pointer shrink-0"
                  title="إخفاء التنبيه"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Canvas Scroll & Pan Viewport */}
            <div
              ref={viewportRef}
              onTouchStart={handleViewportTouchStart}
              onTouchMove={handleViewportTouchMove}
              onTouchEnd={handleViewportTouchEnd}
              onPointerDown={handleViewportPointerDown}
              onPointerMove={handleViewportPointerMove}
              onPointerUp={handleViewportPointerUp}
              onPointerLeave={handleViewportPointerUp}
              className={`flex-1 overflow-auto touch-pan-x touch-pan-y ${
                effectiveTool === 'hand'
                  ? 'cursor-grab active:cursor-grabbing'
                  : effectiveTool === 'zoom'
                    ? 'cursor-zoom-in'
                    : ''
              }`}
            >
              <CanvasStage
                design={design}
                brand={brand}
                wordRules={wordRules}
                lockedLogo={lockedLogo}
                zoom={zoom}
                selectedLayer={selectedLayer}
                activeTool={effectiveTool}
                showGrid={showGrid}
                showRulers={showRulers}
                isExporting={isExporting}
                motionProgress={
                  isMotionEnabled && (isPlayingMotion || motionProgress < 0.999)
                    ? motionProgress
                    : null
                }
                exportRef={exportRef}
                onSelectLayer={setSelectedLayer}
                onMoveLayer={handleMoveLayer}
                onResizeLayer={handleResizeLayer}
                onRotateLayer={handleRotateLayer}
                onInlineEditText={handleInlineEditText}
                onZoomChange={(nextZoom) =>
                  setZoom(Math.max(0.25, Math.min(2.0, Number(nextZoom.toFixed(2)))))
                }
                onDragStartSnapshot={() => {
                  setHistory((h) => [...h.slice(-29), design]);
                  setRedoStack([]);
                }}
                onDragEnd={handleCanvasDragEnd}
              />
            </div>
          </div>

          {isMotionEnabled && (
            <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-[#1E2421]/95 text-white rounded-xl shadow-lg px-3 py-1.5 flex items-center gap-2.5 max-w-[95%] z-20 border border-white/10">
              <button
                type="button"
                disabled={isVideoExporting}
                onClick={handleTogglePlayMotion}
                className="flex items-center gap-1 text-xs font-bold text-[#F5B800] hover:text-white cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {isPlayingMotion ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>إيقاف</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>تشغيل الحركة</span>
                  </>
                )}
              </button>
              <div className="w-[1px] h-4 bg-white/20" />
              <span className="text-[11px] font-bold tabular-nums whitespace-nowrap">
                {(motionProgress * (design.motion?.durationSec || 8)).toFixed(1)}ث /{' '}
                {design.motion?.durationSec || 8}ث
              </span>
              <div className="w-[1px] h-4 bg-white/20" />
              <button
                type="button"
                disabled={isVideoExporting || isExporting}
                onClick={handleExportVideo}
                className="px-2.5 py-1 rounded-lg bg-[#1B7F3A] hover:bg-[#15642D] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-60 tabular-nums"
              >
                <Film className="w-3 h-3" />
                <span>
                  {isVideoExporting ? `تصدير (${videoProgress}%)` : 'تصدير فيديو'}
                </span>
              </button>
            </div>
          )}

          {/* Bottom Floating Studio Status, 100% Inspection & Zoom Bar */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/95 dark:bg-[#1A1F1C]/95 backdrop-blur-sm border border-[#DCE3DE] dark:border-[#2E3631] rounded-xl shadow-lg px-2 sm:px-2.5 py-1 flex items-center gap-1 sm:gap-1.5 max-w-[96%] overflow-x-auto no-scrollbar z-20">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.2, Number((z - 0.1).toFixed(2))))}
              title="تصغير"
              className="p-1.5 rounded-lg text-[#4B5850] dark:text-[#C5D1CA] hover:bg-[#F2F5F3] dark:hover:bg-[#2A312D] cursor-pointer shrink-0"
            >
              <ZoomOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (Math.abs(zoom - 1) < 0.05) {
                  fitToViewport(design.aspectRatio);
                } else {
                  setZoom(1);
                }
              }}
              title="انقر للتبديل السريع بين 100% والملاءمة"
              className={`px-1.5 py-1 rounded-lg text-[11px] font-bold tabular-nums min-w-[44px] text-center cursor-pointer transition-colors shrink-0 ${
                Math.abs(zoom - 1) < 0.05
                  ? 'bg-[#1B7F3A] text-white'
                  : 'text-[#1E2421] dark:text-[#E8EFEA] hover:bg-[#F2F5F3] dark:hover:bg-[#2A312D]'
              }`}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.1).toFixed(2))))}
              title="تكبير"
              className="p-1.5 rounded-lg text-[#4B5850] dark:text-[#C5D1CA] hover:bg-[#F2F5F3] dark:hover:bg-[#2A312D] cursor-pointer shrink-0"
            >
              <ZoomIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <div className="w-[1px] h-4 bg-[#E2E8E4] dark:bg-[#2E3631] shrink-0" />
            <button
              type="button"
              onClick={() => fitToViewport(design.aspectRatio)}
              title="ملاءمة الشاشة"
              className="px-2 py-1 rounded-lg text-[11px] font-bold text-[#4B5850] dark:text-[#C5D1CA] hover:bg-[#F2F5F3] dark:hover:bg-[#2A312D] cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>ملاءمة</span>
            </button>
            <button
              type="button"
              onClick={handleOpenInspectionModal}
              title="معاينة وفحص التصميم قبل الإخراج بدقة 100%"
              className="px-2 py-1 rounded-lg text-[11px] font-bold text-[#1B7F3A] dark:text-[#4ADE80] bg-[#F3FBF5] dark:bg-[#1E2B23] hover:bg-[#E4F4EA] cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 border border-[#CBE6D2] dark:border-[#2C4735]"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>المعاينة 100%</span>
            </button>
            <button
              type="button"
              onClick={() => setShowRulers((r) => !r)}
              title="المساطر (R)"
              className={`hidden sm:flex px-2 py-1 rounded-lg text-xs font-bold cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 ${
                showRulers
                  ? 'bg-[#F3FBF5] dark:bg-[#1E2B23] text-[#1B7F3A] dark:text-[#4ADE80]'
                  : 'text-[#4B5850] dark:text-[#C5D1CA] hover:bg-[#F2F5F3] dark:hover:bg-[#2A312D]'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>مساطر</span>
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((g) => !g)}
              title="خطوط المحاذاة (G)"
              className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 ${
                showGrid
                  ? 'bg-[#F3FBF5] dark:bg-[#1E2B23] text-[#1B7F3A] dark:text-[#4ADE80]'
                  : 'text-[#4B5850] dark:text-[#C5D1CA] hover:bg-[#F2F5F3] dark:hover:bg-[#2A312D]'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>شبكة</span>
            </button>
            <div className="w-[1px] h-4 bg-[#E2E8E4] dark:bg-[#2E3631] shrink-0" />
            <button
              type="button"
              onClick={handleRegenerateDesign}
              title="إعادة توليد تصميم جديد للمعاينة الحالية"
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#1B7F3A] text-white hover:bg-[#15642D] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shadow-xs shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F5B800]" />
              <span>إعادة توليد</span>
            </button>
          </div>

          {toast && (
            <div className="fixed bottom-20 lg:bottom-auto lg:top-16 left-1/2 -translate-x-1/2 bg-[#1E2421] dark:bg-[#242B27] border border-white/15 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl whitespace-nowrap z-50 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" />
              <span>{toast}</span>
            </div>
          )}
        </main>

        {/* Right Floating Overlay Panel: Content, Products & Templates */}
        <div
          className={`fixed lg:absolute top-0 right-0 bottom-0 z-30 w-[min(92vw,360px)] bg-white dark:bg-[#181C1A] shadow-2xl border-l border-[#E2E8E4] dark:border-[#2A312D] flex flex-col transition-transform duration-300 ease-out ${
            rightDrawerOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
          }`}
        >
          <div className="h-10 px-3 bg-[#F8FAF8] dark:bg-[#141716] border-b border-[#E2E8E4] dark:border-[#2A312D] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#1E2421] dark:text-[#E8EFEA]">
              <PanelRight className="w-4 h-4 text-[#1B7F3A] dark:text-[#4ADE80]" />
              <span>المحتوى والمنتجات والقوالب</span>
            </div>
            <button
              type="button"
              onClick={() => setRightDrawerOpen(false)}
              className="p-1 rounded text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-[#EAEFEA] dark:hover:bg-[#252E28] cursor-pointer"
              title="إغلاق القائمة الجانبية"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
            <RightPanel
              design={design}
              brand={brand}
              aiAvailable={aiAvailable}
              isOnline={isOnline}
              isSyncing={isSyncing}
              library={library}
              libraryPools={libraryPools}
              designPresets={designPresets}
              customTemplates={customTemplates}
              savedAssets={savedAssets}
              wordRules={wordRules}
              productCatalog={productCatalog}
              onChangeMode={handleChangeMode}
              onSelectTemplate={handleSelectTemplate}
              onApplyDesignPreset={handleApplyDesignPreset}
              onSaveCustomTemplate={handleSaveCustomTemplate}
              onDeleteCustomTemplate={async (id) => {
                await deleteCustomTemplate(id);
                setCustomTemplates(await loadCustomTemplates());
                showToast('تم حذف القالب المخصص');
              }}
              onUpdateDesign={(updater) => updateDesignWithHistory(updater)}
              onSelectLayer={setSelectedLayer}
              onToggleFavorite={async (id) => {
                setLibrary(await toggleLibraryFavorite(id));
              }}
              onSyncLibrary={handleSyncLibrary}
              onSaveAsset={async (asset) => {
                await saveAssetItem(asset);
                setSavedAssets(await loadSavedAssets());
              }}
              onDeleteAsset={async (id) => {
                await deleteSavedAsset(id);
                setSavedAssets(await loadSavedAssets());
              }}
              onOpenCaptionModal={() => setCaptionModalOpen(true)}
              onOpenCatalogSettings={openBrandSettingsWithLock}
              onUpdateProductInCatalog={handleUpdateProductInCatalog}
              onSanitizedTagsNotice={reportSanitizedTags}
            />
          </div>
        </div>

        {/* Left Floating Overlay Panel: Layers, Properties & FX */}
        <div
          className={`fixed lg:absolute top-0 left-0 bottom-0 z-30 w-[min(92vw,360px)] bg-white dark:bg-[#181C1A] shadow-2xl border-r border-[#E2E8E4] dark:border-[#2A312D] flex flex-col transition-transform duration-300 ease-out ${
            leftDrawerOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
          }`}
        >
          <div className="h-10 px-3 bg-[#F8FAF8] dark:bg-[#141716] border-b border-[#E2E8E4] dark:border-[#2A312D] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#1E2421] dark:text-[#E8EFEA]">
              <PanelLeft className="w-4 h-4 text-[#1B7F3A] dark:text-[#4ADE80]" />
              <span>الطبقات والخصائص والمؤثرات</span>
            </div>
            <button
              type="button"
              onClick={() => setLeftDrawerOpen(false)}
              className="p-1 rounded text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-[#EAEFEA] dark:hover:bg-[#252E28] cursor-pointer"
              title="إغلاق القائمة الجانبية"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
            <LeftPanel
              design={design}
              selectedLayer={selectedLayer}
              isLogoLocked={lockedLogo.lockImageOnTemplateSwitch}
              isSaving={isSaving}
              isExporting={isExporting}
              isPlayingMotion={isPlayingMotion}
              motionProgress={motionProgress}
              isVideoExporting={isVideoExporting}
              videoProgress={videoProgress}
              videoError={videoError}
              aiAvailable={aiAvailable}
              wordRules={wordRules}
              activeInspectorTab={inspectorTab}
              onChangeInspectorTab={setInspectorTab}
              onSelectLayer={setSelectedLayer}
              onToggleLogoLock={handleToggleLogoLock}
              onUpdateDesign={(updater) => updateDesignWithHistory(updater)}
              onSaveDesign={handleSaveDesign}
              onSaveCustomTemplate={handleSaveCustomTemplate}
              onExportImage={handleExportImage}
              onTogglePlayMotion={handleTogglePlayMotion}
              onSeekMotion={handleSeekMotion}
              onExportVideo={handleExportVideo}
              onCycleLayout={handleCycleLayout}
              onAutoArrangeLayers={handleAutoArrangeLayers}
              autoPreventOverlap={autoPreventOverlap}
              onToggleAutoPreventOverlap={() => {
                const nextVal = !autoPreventOverlap;
                setAutoPreventOverlap(nextVal);
                if (nextVal) {
                  setDesign((prev) =>
                    resolveLayerOverlaps(
                      prev,
                      selectedLayerRef.current,
                      lockedLogoRef.current.lockImageOnTemplateSwitch
                    )
                  );
                  showToast('تم تفعيل منع تراكب الطبقات تلقائياً');
                } else {
                  showToast('تم إيقاف منع التراكب التلقائي (تحريك حر)');
                }
              }}
            />
          </div>
        </div>

        {/* Alerts & Notifications Floating Overlay Panel */}
        <div
          className={`fixed lg:absolute top-0 left-0 bottom-0 z-30 w-[min(94vw,400px)] bg-white dark:bg-[#181C1A] shadow-2xl border-r border-[#E2E8E4] dark:border-[#2A312D] flex flex-col transition-transform duration-300 ease-out ${
            alertsDrawerOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
          }`}
        >
          <div className="h-10 px-3 bg-[#F8FAF8] dark:bg-[#141716] border-b border-[#E2E8E4] dark:border-[#2A312D] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#1E2421] dark:text-[#E8EFEA]">
              <Bell className="w-4 h-4 text-[#1B7F3A] dark:text-[#4ADE80]" />
              <span>الإشعارات وهدايا اليوم</span>
            </div>
            <button
              type="button"
              onClick={() => setAlertsDrawerOpen(false)}
              className="p-1 rounded text-[#5F6D64] dark:text-[#9BA8A0] hover:bg-[#EAEFEA] dark:hover:bg-[#252E28] cursor-pointer"
              title="إغلاق القائمة"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
            <NotificationsPanel
              drafts={readyDrafts}
              dailyGifts={dailyGiftCollection?.items || []}
              rules={prepRules}
              initialTab={notifInitialTab}
              onMarkDraftRead={handleMarkDraftRead}
              onMarkAllRead={handleMarkAllNotificationsRead}
              onClearReadOrSent={handleClearReadOrSentNotifications}
              onDeleteDraft={handleDeleteDraftItem}
              onOpenDraftInEditor={handleOpenDraftItemInEditor}
              onRegenerateDailyGifts={() => void runAutonomousDailyRoutine({ forceDaily: true })}
              onPrepareRuleNow={handlePrepareRuleDraftNow}
              onOpenDispatchCenter={handleOpenDispatchCenter}
              onNotifyToast={showToast}
              onClosePopover={() => setAlertsDrawerOpen(false)}
            />
          </div>
        </div>

        {/* Backdrop Scrim (Closes floating overlay drawers when tapping outside) */}
        {(rightDrawerOpen || leftDrawerOpen || alertsDrawerOpen) && (
          <div
            onClick={() => {
              setRightDrawerOpen(false);
              setLeftDrawerOpen(false);
              setAlertsDrawerOpen(false);
            }}
            className="fixed inset-0 bg-black/40 backdrop-blur-2xs z-25 transition-opacity cursor-pointer"
          />
        )}
      </div>

      {/* Mobile Bottom Navigation Bar (Single clean row, safe-area compliant, zero badge overlap) */}
      <nav
        aria-label="شريط الأدوات السفلي للهواتف"
        className="lg:hidden shrink-0 z-20 bg-white/95 dark:bg-[#181C1A]/95 backdrop-blur-md border-t border-[#E2E8E4] dark:border-[#2A312D] px-1 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] flex items-center justify-around shadow-[0_-4px_16px_rgba(0,0,0,0.06)] select-none"
      >
        {/* 1. Content & Products (Right Drawer) */}
        <button
          type="button"
          onClick={() => {
            setLeftDrawerOpen(false);
            setAlertsDrawerOpen(false);
            setRightDrawerOpen((prev) => !prev);
          }}
          className={`flex flex-col items-center justify-center py-1 px-1.5 rounded-xl transition-colors cursor-pointer min-w-0 flex-1 ${
            rightDrawerOpen
              ? 'text-[#1B7F3A] dark:text-[#4ADE80] font-bold bg-[#F0FDF4] dark:bg-[#1E2B23]'
              : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white'
          }`}
        >
          <PanelRight className="w-4 h-4 mb-0.5 shrink-0" />
          <span className="text-[10px] leading-tight font-bold whitespace-nowrap">المنتجات</span>
        </button>

        {/* 2. Layers & Properties (Left Drawer) */}
        <button
          type="button"
          onClick={() => {
            setRightDrawerOpen(false);
            setAlertsDrawerOpen(false);
            setLeftDrawerOpen((prev) => !prev);
          }}
          className={`flex flex-col items-center justify-center py-1 px-1.5 rounded-xl transition-colors cursor-pointer min-w-0 flex-1 ${
            leftDrawerOpen
              ? 'text-[#1B7F3A] dark:text-[#4ADE80] font-bold bg-[#F0FDF4] dark:bg-[#1E2B23]'
              : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white'
          }`}
        >
          <PanelLeft className="w-4 h-4 mb-0.5 shrink-0" />
          <span className="text-[10px] leading-tight font-bold whitespace-nowrap">الطبقات</span>
        </button>

        {/* 3. Notifications (Alerts Drawer) — Badge anchored cleanly at corner of Bell icon only */}
        <button
          type="button"
          onClick={() => {
            setRightDrawerOpen(false);
            setLeftDrawerOpen(false);
            setNotifInitialTab('all');
            setAlertsDrawerOpen((prev) => !prev);
          }}
          className={`flex flex-col items-center justify-center py-1 px-1.5 rounded-xl transition-colors cursor-pointer min-w-0 flex-1 ${
            alertsDrawerOpen
              ? 'text-[#1B7F3A] dark:text-[#4ADE80] font-bold bg-[#F0FDF4] dark:bg-[#1E2B23]'
              : 'text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white'
          }`}
        >
          <div className="relative inline-flex items-center justify-center mb-0.5 shrink-0">
            <Bell className="w-4 h-4 text-[#1B7F3A] dark:text-[#4ADE80]" />
            {(unreadNotifCount > 0 || readyCount > 0) && (
              <span
                className={`absolute -top-1.5 -right-2 min-w-[14px] h-[14px] px-0.5 text-[9px] font-black text-white rounded-full flex items-center justify-center leading-none ring-1 ring-white dark:ring-[#181C1A] ${
                  unreadNotifCount > 0 ? 'bg-[#1B7F3A]' : 'bg-[#64746B]'
                }`}
              >
                {unreadNotifCount > 0 ? unreadNotifCount : readyCount}
              </span>
            )}
          </div>
          <span className="text-[10px] leading-tight font-bold whitespace-nowrap">الإشعارات</span>
        </button>

        {/* 4. WhatsApp & Caption */}
        <button
          type="button"
          onClick={() => setCaptionModalOpen(true)}
          className="flex flex-col items-center justify-center py-1 px-1.5 rounded-xl text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white transition-colors cursor-pointer min-w-0 flex-1"
        >
          <MessageSquareText className="w-4 h-4 mb-0.5 text-[#1B7F3A] dark:text-[#4ADE80] shrink-0" />
          <span className="text-[10px] leading-tight font-bold whitespace-nowrap">واتساب</span>
        </button>

        {/* 5. Brand Identity & Settings */}
        <button
          type="button"
          onClick={openBrandSettingsWithLock}
          className="flex flex-col items-center justify-center py-1 px-1.5 rounded-xl text-[#5F6D64] dark:text-[#9BA8A0] hover:text-[#1E2421] dark:hover:text-white transition-colors cursor-pointer min-w-0 flex-1"
        >
          {settingsPin.trim() ? (
            <KeyRound className="w-4 h-4 mb-0.5 text-[#1B7F3A] dark:text-[#4ADE80] shrink-0" />
          ) : (
            <Settings className="w-4 h-4 mb-0.5 text-[#1B7F3A] dark:text-[#4ADE80] shrink-0" />
          )}
          <span className="text-[10px] leading-tight font-bold whitespace-nowrap">الهوية</span>
        </button>
      </nav>

      {/* Subtle App Footer (outside exported poster) */}
      <footer className="hidden lg:flex h-7 shrink-0 bg-white dark:bg-[#181C1A] border-t border-[#E2E8E4] dark:border-[#2A312D] px-4 items-center justify-between text-[11px] text-[#5F6D64] dark:text-[#9BA8A0]">
        <div className="flex items-center gap-2">
          <span className="font-bold text-[#1E2421] dark:text-[#E8EFEA]">
            الزيلعي للإعلام والتصميم
          </span>
          <span>·</span>
          <span>تصميم وتطوير: المهندس عبدالقاهر احمد علي محمد</span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="tel:+96772812122"
            dir="ltr"
            className="hover:text-[#1B7F3A] dark:hover:text-[#4ADE80] flex items-center gap-1 tabular-nums"
          >
            <Phone className="w-3 h-3" />
            <span>96772812122</span>
          </a>
          <span>|</span>
          <a
            href="https://wa.me/967734971701"
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
            className="hover:text-[#1B7F3A] dark:hover:text-[#4ADE80] tabular-nums"
          >
            967734971701
          </a>
          <button
            type="button"
            onClick={openBrandSettingsWithLock}
            className="text-[#1B7F3A] dark:text-[#4ADE80] font-bold hover:underline cursor-pointer"
          >
            عن المطور
          </button>
        </div>
      </footer>

      {/* Modals */}
      <SettingsPinModal
        open={pinPromptOpen}
        expectedPin={settingsPin}
        onClose={() => setPinPromptOpen(false)}
        onUnlock={() => {
          setPinPromptOpen(false);
          setBrandModalOpen(true);
        }}
      />

      {brandModalOpen && (
        <BrandSettingsModal
          open={brandModalOpen}
          brand={brand}
          wordRules={wordRules}
          productCatalog={productCatalog}
          settingsPin={settingsPin}
          onClose={() => setBrandModalOpen(false)}
          onSaveBrand={(nextBrand) => {
            const { brand: cleanBrand, removedTags } = sanitizeBrandKit(
              nextBrand,
              wordRulesRef.current
            );
            if (removedTags.length > 0) {
              reportSanitizedTags(removedTags);
            }
            const logoChanged = cleanBrand.customLogoUrl !== brand.customLogoUrl;
            setBrand(cleanBrand);
            saveBrandKit(cleanBrand);
            if (logoChanged) {
              const nextLocked: LockedLogoState = {
                ...lockedLogoRef.current,
                imageDataUrl: cleanBrand.customLogoUrl || OFFICIAL_ZAILCO_LOGO_URL,
              };
              setLockedLogo(nextLocked);
              saveLockedLogo(nextLocked);
              setHeaderLogoErr(false);
            }
            showToast('تم حفظ إعدادات الهوية البصرية والشعار');
          }}
          onSaveWordRules={async (nextRules) => {
            await saveAllWordFilterRules(nextRules);
            setWordRules(nextRules);
            updateDesignWithHistory((prev) => {
              const { design: clean, removedTags } = sanitizeDesignWithReport(prev, nextRules);
              if (removedTags.length > 0) {
                queueMicrotask(() => reportSanitizedTags(removedTags));
              }
              return clean;
            });
            const filteredDrafts: ReadyDraftItem[] = [];
            for (const d of readyDrafts) {
              const updatedDraft: ReadyDraftItem = {
                ...d,
                eventTitle: applyWordRules(d.eventTitle, nextRules),
                posterText: {
                  headline: applyWordRules(d.posterText.headline, nextRules),
                  subheadline: applyWordRules(d.posterText.subheadline, nextRules),
                  body: applyWordRules(d.posterText.body, nextRules),
                  featureStrip: applyWordRules(d.posterText.featureStrip, nextRules),
                },
                socialCaption: applyWordRules(d.socialCaption, nextRules, { preserveParagraphBreaks: true }),
              };
              await saveReadyDraft(updatedDraft);
              filteredDrafts.push(updatedDraft);
            }
            setReadyDrafts(filteredDrafts);
            showToast('تم حفظ قواعد تصفية الكلمات وتطبيقها على التصميم والمنشورات');
          }}
          onSaveProductCatalog={async (nextCatalog) => {
            const cleanCatalog = nextCatalog.map(
              (p) => sanitizeCatalogProduct(p, wordRulesRef.current).product
            );
            await saveAllProductCatalog(cleanCatalog);
            setProductCatalog(cleanCatalog);
            showToast('تم تحديث كتالوج المنتجات والأوزان');
          }}
          onSaveSettingsPin={(nextPin) => {
            saveSettingsPin(nextPin);
            setSettingsPin(nextPin);
          }}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onRemoteLibraryApplied={async () => {
            const [nextLib, nextAssets] = await Promise.all([
              loadLibraryMessages(),
              loadSavedAssets(),
            ]);
            setLibrary(
              nextLib.map((m) => sanitizeLibraryMessage(m, wordRulesRef.current).item)
            );
            setLibraryPools(loadLibraryPools());
            setDesignPresets(loadDesignPresets());
            setSavedAssets(nextAssets);
            showToast('تم تحديث المكتبة المحلية من حزمة التحديث عن بُعد');
          }}
        />
      )}

      {captionModalOpen && (
        <CaptionCompanionModal
          open={captionModalOpen}
          design={design}
          brand={brand}
          wordRules={wordRules}
          aiAvailable={aiAvailable}
          onClose={() => setCaptionModalOpen(false)}
          onPrepareWhatsAppStatus={async (captionText) => {
            const res = await handlePrepareWhatsAppStatusFromDesign(captionText);
            if (res.canNativeShare && res.file && navigator.share) {
              try {
                await navigator.share({
                  title: design.headline.text,
                  text: captionText,
                  files: [res.file],
                });
              } catch {
                // Cancelled by user
              }
            }
          }}
        />
      )}

      {dispatchModalOpen && (
        <DispatchCenterModal
          open={dispatchModalOpen}
          initialTab={dispatchInitialTab}
          brand={brand}
          rules={prepRules}
          drafts={readyDrafts}
          onClose={() => setDispatchModalOpen(false)}
          onUpdateBrand={(nextBrand) => {
            setBrand(nextBrand);
            saveBrandKit(nextBrand);
            showToast('تم حفظ أرقام الإرسال وإعدادات البوابة');
          }}
          onSaveRule={async (rule) => {
            await savePreparationRule(rule);
            setPrepRules(await loadPreparationRules(DEFAULT_PREPARATION_RULES));
          }}
          onDeleteRule={async (id) => {
            await deletePreparationRule(id);
            setPrepRules(await loadPreparationRules(DEFAULT_PREPARATION_RULES));
            showToast('تم حذف القاعدة');
          }}
          onPrepareDraftNow={handlePrepareRuleDraftNow}
          onUpdateDraft={async (draft) => {
            await saveReadyDraft(draft);
            setReadyDrafts(await loadReadyDrafts());
          }}
          onDeleteDraft={handleDeleteDraftItem}
          onOpenDraftInEditor={handleOpenDraftItemInEditor}
          onPrepareWhatsAppStatus={(draft) =>
            handlePrepareWhatsAppStatusFromDesign(
              applyWordRules(draft.socialCaption, wordRules),
              draft
            )
          }
          onNotifyToast={showToast}
        />
      )}

      {savedModalOpen && (
        <SavedDesignsModal
          open={savedModalOpen}
          items={savedItems}
          onClose={() => setSavedModalOpen(false)}
          onLoadItem={(item) => {
            const { design: cleanDesign, removedTags } = sanitizeDesignWithReport(
              item.design,
              wordRulesRef.current
            );
            if (removedTags.length > 0) {
              reportSanitizedTags(removedTags);
            }
            updateDesignWithHistory(() => cleanDesign);
            showToast('تم فتح التصميم المحفوظ');
          }}
          onDeleteItem={async (id) => {
            await deleteSavedDesign(id);
            setSavedItems(await loadSavedDesigns());
            showToast('تم حذف التصميم');
          }}
        />
      )}

      <ExportSuccessModal
        open={exportModalOpen}
        result={lastExportResult}
        onClose={() => setExportModalOpen(false)}
        onShare={handleDirectShare}
        onInspect100={() => {
          if (lastExportResult?.dataUrl) {
            setInspectionDataUrl(lastExportResult.dataUrl);
            setExportModalOpen(false);
            setInspectionModalOpen(true);
          } else {
            handleOpenInspectionModal();
          }
        }}
        onReDownload={() => {
          if (!lastExportResult?.dataUrl) return;
          const link = document.createElement('a');
          link.download = lastExportResult.fileName;
          link.href = lastExportResult.dataUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          showToast('تم حفظ نسخة إضافية');
        }}
        onCopyPath={() => {
          if (lastExportResult?.filePath && navigator.clipboard) {
            navigator.clipboard.writeText(lastExportResult.filePath);
            showToast('تم نسخ مسار الملف');
          }
        }}
        onOpenInGallery={async () => {
          if (!lastExportResult) return;
          if (lastExportResult.isNative) {
            const opened = await openExportedPosterInGallery(lastExportResult);
            if (!opened) {
              showToast(`الملف محفوظ في: ${lastExportResult.filePath}`);
            }
          } else {
            // On web browser, download or inspect at 100%
            if (lastExportResult.dataUrl) {
              setInspectionDataUrl(lastExportResult.dataUrl);
              setExportModalOpen(false);
              setInspectionModalOpen(true);
            }
            showToast('تم حفظ الصورة في مجلد التنزيلات (Downloads) بجهازك');
          }
        }}
      />

      <PreExportInspectionModal
        open={inspectionModalOpen}
        dataUrl={inspectionDataUrl}
        design={design}
        onClose={() => setInspectionModalOpen(false)}
        onConfirmExport={(fmt) => {
          setInspectionModalOpen(false);
          void handleExportImage(fmt);
        }}
        onConfirmShare={() => {
          setInspectionModalOpen(false);
          void handleDirectShare();
        }}
      />

      <ExitConfirmModal
        open={exitConfirmOpen}
        onCancel={() => {
          setExitConfirmOpen(false);
          backExitArmedUntilRef.current = 0;
        }}
        onConfirmExit={async () => {
          setExitConfirmOpen(false);
          await saveCurrentDesign(designRef.current);
          if (Capacitor.isNativePlatform()) {
            await CapacitorApp.exitApp();
            return;
          }
          allowingBrowserExitRef.current = true;
          window.history.back();
          window.close();
          showToast('تم حفظ عملك، يمكنك إغلاق التطبيق الآن');
        }}
      />
    </div>
  );
}
