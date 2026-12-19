const TARGET_FONT_FAMILIES = new Set([
  'Cairo',
  'Tajawal',
  'Amiri',
  'Aref Ruqaa',
  'IBM Plex Sans Arabic',
]);

let cachedFontEmbedCSS: string | null = null;
const dataUrlCache = new Map<string, string>();

function normalizeFontFamily(value: string): string {
  return value.trim().replace(/["']/g, '');
}

async function fetchAsDataUrl(url: string): Promise<string | null> {
  const existing = dataUrlCache.get(url);
  if (existing) return existing;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
    if (dataUrl) {
      dataUrlCache.set(url, dataUrl);
    }
    return dataUrl;
  } catch {
    return null;
  }
}

async function inlineFontRuleUrls(cssText: string, baseHref: string | null): Promise<string> {
  const matches = Array.from(cssText.matchAll(/url\((['"]?)([^'")]+)\1\)/g));
  if (matches.length === 0) return cssText;

  let nextCss = cssText;
  for (const match of matches) {
    const fullMatch = match[0];
    const rawUrl = match[2];
    if (!rawUrl || rawUrl.startsWith('data:')) continue;
    let resolvedUrl = rawUrl;
    try {
      if (baseHref && !/^https?:\/\//i.test(rawUrl)) {
        resolvedUrl = new URL(rawUrl, baseHref).href;
      }
    } catch {
      continue;
    }
    const inlined = await fetchAsDataUrl(resolvedUrl);
    if (inlined) {
      nextCss = nextCss.replace(fullMatch, `url("${inlined}")`);
    }
  }
  return nextCss;
}

/**
 * يقرأ قواعد الخطوط المتاحة بأمان دون إطلاق أخطاء SecurityError لـ cssRules
 * ويعيد CSS جاهزاً للتضمين في html-to-image (أو سلسلة فارغة عند عدم الاتصال).
 */
export async function getSafeFontEmbedCSS(): Promise<string> {
  if (cachedFontEmbedCSS !== null) {
    return cachedFontEmbedCSS;
  }

  if (typeof document === 'undefined') return '';

  const collectedRules: { cssText: string; baseHref: string | null }[] = [];

  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList | null = null;
    try {
      rules = sheet.cssRules;
    } catch {
      // تخطي أوراق الأنماط المحمية بـ CORS بصمت تام
      continue;
    }
    if (!rules) continue;

    for (const rule of Array.from(rules)) {
      if (rule.type === CSSRule.FONT_FACE_RULE) {
        const fontRule = rule as CSSFontFaceRule;
        const family = normalizeFontFamily(fontRule.style.getPropertyValue('font-family'));
        if (TARGET_FONT_FAMILIES.has(family)) {
          collectedRules.push({
            cssText: fontRule.cssText,
            baseHref: sheet.href || null,
          });
        }
      }
    }
  }

  if (collectedRules.length === 0) {
    cachedFontEmbedCSS = '';
    return '';
  }

  // إذا كان المستخدم دون إنترنت، نرجع سلسلة فارغة لتفادي محاولة جلب الخطوط
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return '';
  }

  const inlinedList = await Promise.all(
    collectedRules.map((item) => inlineFontRuleUrls(item.cssText, item.baseHref))
  );
  cachedFontEmbedCSS = inlinedList.join('\n');
  return cachedFontEmbedCSS;
}
