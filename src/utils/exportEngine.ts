import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { toJpeg, toPng } from 'html-to-image';
import { ASPECT_RATIOS, AspectRatioId, PosterDesign } from '../types/studio';
import { getSafeFontEmbedCSS } from './exportFonts';
import { applyWordRules, applyWordRulesToDesign } from './wordFilter';

export interface ExportResult {
  success: boolean;
  format: 'png' | 'jpeg';
  fileName: string;
  filePath: string;
  sizeBytes: number;
  sizeFormatted: string;
  resolution: string;
  width: number;
  height: number;
  dataUrl: string;
  isNative: boolean;
  error?: string;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 بايت';
  if (bytes < 1024) return `${bytes} بايت`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} كيلوبايت`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} ميجابايت`;
}

/**
 * Renders the design DOM artboard at true native resolution (1080x1920, 1080x1080, etc.)
 */
export async function renderArtboardToDataUrl(
  node: HTMLElement,
  aspectRatio: AspectRatioId,
  format: 'png' | 'jpeg' = 'png',
  quality = 0.95
): Promise<{ dataUrl: string; width: number; height: number; sizeBytes: number }> {
  const spec = ASPECT_RATIOS[aspectRatio];
  const width = spec.width;
  const height = spec.height;

  await document.fonts.ready;
  const fontEmbedCSS = await getSafeFontEmbedCSS();
  // Allow two animation frames for pending layout reflows
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  const options = {
    width,
    height,
    pixelRatio: 1,
    cacheBust: true,
    skipAutoScale: true,
    fontEmbedCSS,
    style: {
      transform: 'scale(1)',
      transformOrigin: 'top left',
    },
  };

  let dataUrl = '';
  try {
    dataUrl = format === 'png' ? await toPng(node, options) : await toJpeg(node, { ...options, quality });
  } catch {
    // Graceful fallback with simplified font embedding
    const fallbackOptions = { ...options, skipFonts: true, fontEmbedCSS: '' };
    dataUrl =
      format === 'png'
        ? await toPng(node, fallbackOptions)
        : await toJpeg(node, { ...fallbackOptions, quality });
  }

  if (!dataUrl || !dataUrl.startsWith('data:image/')) {
    throw new Error('فشل إنشاء محتوى الصورة من لوحة التصميم');
  }

  // Calculate approximate byte size from base64
  const base64Str = dataUrl.split(',')[1] || '';
  const sizeBytes = Math.round((base64Str.length * 3) / 4);

  if (sizeBytes <= 0) {
    throw new Error('حجم الصورة المُنتجة فارغ');
  }

  return { dataUrl, width, height, sizeBytes };
}

/**
 * Saves the design to local device storage / gallery (Android via Filesystem, or Browser download)
 */
export async function exportPosterToFile(
  node: HTMLElement,
  design: PosterDesign,
  format: 'png' | 'jpeg' = 'png'
): Promise<ExportResult> {
  const cleanDesign = applyWordRulesToDesign(design);
  const { dataUrl, width, height, sizeBytes } = await renderArtboardToDataUrl(
    node,
    cleanDesign.aspectRatio,
    format
  );

  const ext = format === 'png' ? 'png' : 'jpg';
  const timestamp = new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14);
  const cleanHeadline = (cleanDesign.headline.text || 'poster')
    .slice(0, 18)
    .replace(/[^\w\u0600-\u06FF]+/g, '_');
  const fileName = `Zailco_${cleanHeadline}_${width}x${height}_${timestamp}.${ext}`;
  const isNative = Capacitor.isNativePlatform();

  if (isNative) {
    try {
      const base64Data = dataUrl.split(',')[1];
      try {
        const perm = await Filesystem.checkPermissions();
        if (perm.publicStorage !== 'granted') {
          await Filesystem.requestPermissions();
        }
      } catch {
        // Android 13+ scoped storage may not require or expose publicStorage permission
      }

      const attempts: Array<{ path: string; directory: Directory; displayPrefix: string }> = [
        {
          path: `Pictures/ZailcoMedia/${fileName}`,
          directory: Directory.ExternalStorage,
          displayPrefix: 'Pictures/ZailcoMedia',
        },
        {
          path: `ZailcoMedia/${fileName}`,
          directory: Directory.Documents,
          displayPrefix: 'Documents/ZailcoMedia',
        },
        {
          path: `ZailcoMedia/${fileName}`,
          directory: Directory.Data,
          displayPrefix: 'ZailcoMedia',
        },
      ];

      let writeResult: { uri: string } | null = null;
      let usedAttempt: (typeof attempts)[number] | null = null;
      let lastWriteErr: unknown = null;

      for (const attempt of attempts) {
        try {
          writeResult = await Filesystem.writeFile({
            path: attempt.path,
            data: base64Data,
            directory: attempt.directory,
            recursive: true,
          });
          usedAttempt = attempt;
          break;
        } catch (err) {
          lastWriteErr = err;
        }
      }

      if (!writeResult || !usedAttempt) {
        throw lastWriteErr instanceof Error
          ? lastWriteErr
          : new Error('تعذر الكتابة في ذاكرة الجهاز، تحقق من صلاحيات التخزين');
      }

      // Verify file existence and verify bytes > 0
      const stat = await Filesystem.stat({
        path: usedAttempt.path,
        directory: usedAttempt.directory,
      });

      const actualBytes = stat.size || sizeBytes;
      if (actualBytes <= 0) {
        throw new Error('تم إنشاء الملف ولكن حجمه 0 بايت');
      }

      const finalUri = writeResult.uri || `${usedAttempt.displayPrefix}/${fileName}`;

      return {
        success: true,
        format,
        fileName,
        filePath: finalUri,
        sizeBytes: actualBytes,
        sizeFormatted: formatBytes(actualBytes),
        resolution: `${width} × ${height} بكسل`,
        width,
        height,
        dataUrl,
        isNative: true,
      };
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'خطأ غير معروف في نظام ملفات أندرويد';
      return {
        success: false,
        format,
        fileName,
        filePath: '',
        sizeBytes: 0,
        sizeFormatted: '0 بايت',
        resolution: `${width} × ${height} بكسل`,
        width,
        height,
        dataUrl,
        isNative: true,
        error: errMsg,
      };
    }
  }

  // Web Browser Flow
  try {
    const link = document.createElement('a');
    link.download = fileName;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return {
      success: true,
      format,
      fileName,
      filePath: 'مجلد التنزيلات (Downloads)',
      sizeBytes,
      sizeFormatted: formatBytes(sizeBytes),
      resolution: `${width} × ${height} بكسل`,
      width,
      height,
      dataUrl,
      isNative: false,
    };
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'فشل تنزيل الملف في المتصفح';
    return {
      success: false,
      format,
      fileName,
      filePath: '',
      sizeBytes: 0,
      sizeFormatted: '0 بايت',
      resolution: `${width} × ${height} بكسل`,
      width,
      height,
      dataUrl,
      isNative: false,
      error: errMsg,
    };
  }
}

/**
 * Triggers native system share dialog (Capacitor Share on Android, Web Share API on Browser)
 */
export async function shareExportedPoster(
  result: ExportResult,
  design: PosterDesign
): Promise<boolean> {
  const cleanDesign = applyWordRulesToDesign(design);
  const shareTitle = applyWordRules(cleanDesign.headline.text) || 'تصميم استوديو الزيلعي';
  const shareText =
    applyWordRules(cleanDesign.subheadline.text) ||
    'شركة الزيلعي للصناعات الزراعية المتنوعة — جودة طازجة ومضمونة';

  // 1. Android Native via Capacitor Share
  if (result.isNative && result.filePath) {
    try {
      await Share.share({
        title: shareTitle,
        text: shareText,
        url: result.filePath,
        dialogTitle: 'مشاركة التصميم عبر واتساب والتطبيقات',
      });
      return true;
    } catch {
      // User dismissed dialog or share error
      return false;
    }
  }

  // 2. Web Browser via Web Share API
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      const response = await fetch(result.dataUrl);
      const blob = await response.blob();
      const mime = result.format === 'png' ? 'image/png' : 'image/jpeg';
      const file = new File([blob], result.fileName, { type: mime });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          files: [file],
        });
        return true;
      }

      // If files not supported, share title/text
      await navigator.share({
        title: shareTitle,
        text: `${shareTitle}\n${shareText}`,
      });
      return true;
    } catch {
      // User cancelled or unsupported
      return false;
    }
  }

  return false;
}

/**
 * Opens the exported image file in the device Gallery / File Manager (on Android) or triggers preview/download on web
 */
export async function openExportedPosterInGallery(result: ExportResult): Promise<boolean> {
  if (result.isNative && result.filePath) {
    try {
      await Share.share({
        title: result.fileName,
        url: result.filePath,
        dialogTitle: 'فتح في المعرض / مدير الملفات',
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}
