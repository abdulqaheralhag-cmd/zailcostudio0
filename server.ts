import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const dailyLuxuryCache = new Map<string, unknown>();
const dailyLuxuryInFlight = new Map<string, Promise<unknown>>();
let geminiRateLimitUntilMs = 0;

function extractRateLimitSeconds(err: unknown): number | null {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  if (!msg.includes('429') && !msg.includes('RESOURCE_EXHAUSTED')) {
    return null;
  }
  const match = msg.match(/retry in\s+([\d.]+)s/i) || msg.match(/"retryDelay"\s*:\s*"(\d+)s"/i);
  const parsed = match ? Math.ceil(Number(match[1])) : 30;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 30;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/ai/status', (_req, res) => {
    const ai = getGeminiClient();
    res.json({ available: Boolean(ai) });
  });

  app.post('/api/ai/generate', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_NOT_CONFIGURED',
        message: 'خدمة التوليد الذكي غير مفعّلة حالياً، يتم استخدام المكتبة المحلية.',
      });
    }

    const { mode, tone, topic, companyName, tollFree, social } = req.body ?? {};
    const safeMode = typeof mode === 'string' ? mode : 'products';
    const safeTone = typeof tone === 'string' ? tone : 'corporate';
    const safeTopic = typeof topic === 'string' && topic.trim() ? topic.trim() : 'محتوى عربي إبداعي';
    const safeCompany =
      typeof companyName === 'string' && companyName.trim()
        ? companyName.trim()
        : 'شركة الزيلعي للصناعات الزراعية المتنوعة';

    const modeMap: Record<string, string> = {
      friday: 'بطاقة جمعة مباركة أو مناسبة دينية ودعاء مؤثر بروحانية عالية وأسلوب عربي فصيح راقٍ',
      yemen_national: 'تهنئة وطنية يمنية وقورة بمناسبات 26 سبتمبر أو 14 أكتوبر أو 30 نوفمبر أو 22 مايو',
      eids: 'تهنئة عيد الفطر أو عيد الأضحى بأسلوب رسمي دافئ يليق بشركة غذائية رائدة',
      weddings: 'دعوة زفاف كريمة أو تهنئة زواج وأفراح عائلية دافئة بأسلوب عربي أصيل',
      condolences: 'رسالة تعزية ومواساة إسلامية رصينة ووقورة خالية تماماً من أي عبارات ترويجية',
      products: 'إعلان تسويقي جذاب لمنتج غذائي/زراعي (دجاج بلدي، بيض طازج، منتجات مزارع طبيعية) يركز على الجودة والطزاجة والثقة',
    };

    const toneMap: Record<string, string> = {
      corporate: 'رسمي باسم الشركة',
      personal: 'اجتماعي دافئ شخصي',
      promotional: 'تسويقي جاذب',
    };

    const modeDescription = modeMap[safeMode] || modeMap.products;
    const toneLabel = toneMap[safeTone] || toneMap.corporate;

    const prompt = `أنت خبير تسويق وصياغة محتوى إبداعي باللغة العربية لشركة "${safeCompany}".
المطلوب: توليد نصوص عربية متكاملة لنوع التصميم: ${modeDescription}.
النبرة المطلوبة: ${toneLabel}.
الموضوع أو الكلمات المفتاحية: ${safeTopic}.
معلومات التواصل لإدراجها عند اللزوم (تُحذف في التعازي):
- الرقم المجاني: ${tollFree || '8000323'}
- فيسبوك: ${social?.facebook || 'alzailaizailco'}
- إنستغرام: ${social?.instagram || 'zailco00'}
- واتساب: ${social?.whatsapp || '780555905'}

اجعل العنوان الرئيسي قصيراً وقوياً (2 إلى 5 كلمات)، والعنوان الفرعي مكملاً له (3 إلى 7 كلمات)، والنص الأساسي واضحاً ومؤثراً (سطر إلى 3 أسطر)، مع نص مناسب لمنشور واتساب/فيسبوك يتضمن وسوماً عربية مناسبة.`;

    if (Date.now() < geminiRateLimitUntilMs) {
      const waitSec = Math.max(1, Math.ceil((geminiRateLimitUntilMs - Date.now()) / 1000));
      return res.status(429).json({
        error: 'GEMINI_RATE_LIMITED',
        retryAfterSeconds: waitSec,
        message: 'تم تجاوز الحد المجاني لطلبات الذكاء الاصطناعي مؤقتاً، يتم استخدام الصياغة المحلية الذكية.',
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'التزم باللغة العربية الفصيحة السلسة الخالية من الأخطاء الإملائية والمبالغات. أعد النتيجة بصيغة JSON مطابقة للمخطط فقط.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: 'عنوان رئيسي قصير وقوي للبوستر (2-5 كلمات)',
              },
              subheadline: {
                type: Type.STRING,
                description: 'عنوان فرعي داعم للبوستر (3-7 كلمات)',
              },
              body: {
                type: Type.STRING,
                description: 'النص التفصيلي أو الدعاء أو التهنئة (10-28 كلمة)',
              },
              featureStrip: {
                type: Type.STRING,
                description: 'شريط مزايا مختصر مفصول بعلامة | أو سطر تهنئة قصير',
              },
              socialCaption: {
                type: Type.STRING,
                description: 'نص منشور متكامل للواتساب والسوشيال ميديا مع هاشتاقات ومعلومات التواصل',
              },
            },
            required: ['headline', 'subheadline', 'body', 'featureStrip', 'socialCaption'],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      return res.json({ ok: true, data: parsed });
    } catch (error: unknown) {
      const retrySec = extractRateLimitSeconds(error);
      if (retrySec !== null) {
        geminiRateLimitUntilMs = Date.now() + retrySec * 1000;
        console.warn(`Gemini rate limit reached (generate); cooling down for ${retrySec}s`);
        return res.status(429).json({
          error: 'GEMINI_RATE_LIMITED',
          retryAfterSeconds: retrySec,
          message: 'تم تجاوز الحد المجاني لطلبات الذكاء الاصطناعي مؤقتاً، يتم استخدام الصياغة المحلية الذكية.',
        });
      }
      const message = error instanceof Error ? error.message : 'Unknown Gemini API error';
      console.error('Gemini API generation error:', message);
      return res.status(502).json({
        error: 'GEMINI_REQUEST_FAILED',
        message: 'تعذر الاتصال بخدمة التوليد الذكي حالياً، يمكنك الاعتماد على المكتبة الجاهزة.',
      });
    }
  });

  app.post('/api/ai/daily-luxury-library', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_NOT_CONFIGURED',
        message: 'خدمة التحديث الذكي عبر الإنترنت غير مفعّلة، يتم استخدام الذكاء الذاتي المحلي.',
      });
    }

    const { companyName, productNames, dateKey } = req.body ?? {};
    const safeCompany =
      typeof companyName === 'string' && companyName.trim()
        ? companyName.trim()
        : 'شركة الزيلعي للصناعات الزراعية المتنوعة';
    const safeProducts = Array.isArray(productNames)
      ? productNames.filter((p): p is string => typeof p === 'string').slice(0, 15)
      : ['دجاج مجمد', 'دجاج مبرد', 'صدور دجاج', 'فخوذ دجاج', 'دقة دجاج', 'كبدة دجاج', 'بيض طازج'];
    const safeDate = typeof dateKey === 'string' && dateKey.trim() ? dateKey.trim() : new Date().toISOString().slice(0, 10);

    const prompt = `أنت مدير إبداعي وخبير صياغة إعلانية فاخرة لـ "${safeCompany}" بتاريخ ${safeDate}.
المنتجات المتوفرة: ${safeProducts.join('، ')}.
المطلوب: توليد حزمة عبارات عربية يومية متجددة وعالية الفخامة والتأثير تغطي 6 أقسام:
- products (عبارات فاخرة وإعلانية وتسويقية لمنتجات الدجاج والقطع والدقة والكبدة والبيض)
- friday (أدعية ومباركات جمعة راقية بروحانية وفخامة)
- yemen_national (تهاني وطنية يمنية فاخرة)
- eids (تهاني أعياد فاخرة)
- weddings (دعوات وتهاني أعراس ملكية راقية)
- condolences (مواساة رصينة وقورة دون أي ترويج)

قدّم لكل قسم عبارتين مختلفتين بأسلوب متجدد (أحدهما فاخر والآخر إعلاني/تسويقي جاذب عدا التعازي فتكون وقورة صرفة)، بالإضافة إلى افتتاحيات وخواتيم راقية.`;

    const cacheKey = `${safeDate}::${safeCompany}`;
    if (dailyLuxuryCache.has(cacheKey)) {
      return res.json({ ok: true, data: dailyLuxuryCache.get(cacheKey), cached: true });
    }

    if (Date.now() < geminiRateLimitUntilMs) {
      const waitSec = Math.max(1, Math.ceil((geminiRateLimitUntilMs - Date.now()) / 1000));
      return res.status(429).json({
        error: 'GEMINI_QUOTA_COOLDOWN',
        retryAfterSeconds: waitSec,
        message: 'تم الوصول للحد المجاني المؤقت، يستمر التطبيق بالذكاء الذاتي المحلي.',
      });
    }

    try {
      let inFlight = dailyLuxuryInFlight.get(cacheKey);
      if (!inFlight) {
        inFlight = (async () => {
          const response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: prompt,
            config: {
              systemInstruction:
                'اكتب باللغة العربية الفصيحة الراقية والمقنعة إعلانياً وتسويقياً لجمهور اليمن والخليج، بدون أخطاء وبدون مبالغات غير صادقة. أرجع JSON فقط مطابقاً للمخطط.',
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  items: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        category: { type: Type.STRING },
                        styleTier: { type: Type.STRING },
                        subCategory: { type: Type.STRING },
                        title: { type: Type.STRING },
                        opening: { type: Type.STRING },
                        coreText: { type: Type.STRING },
                        closing: { type: Type.STRING },
                      },
                      required: ['category', 'styleTier', 'title', 'opening', 'coreText', 'closing'],
                    },
                  },
                  openings: {
                    type: Type.OBJECT,
                    properties: {
                      products: { type: Type.ARRAY, items: { type: Type.STRING } },
                      friday: { type: Type.ARRAY, items: { type: Type.STRING } },
                      eids: { type: Type.ARRAY, items: { type: Type.STRING } },
                      weddings: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                  },
                  closings: {
                    type: Type.OBJECT,
                    properties: {
                      products: { type: Type.ARRAY, items: { type: Type.STRING } },
                      friday: { type: Type.ARRAY, items: { type: Type.STRING } },
                      eids: { type: Type.ARRAY, items: { type: Type.STRING } },
                      weddings: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                  },
                },
                required: ['items'],
              },
            },
          });

          const raw = (response.text ?? '{}').trim();
          const parsed = JSON.parse(raw);
          dailyLuxuryCache.set(cacheKey, parsed);
          return parsed;
        })().finally(() => {
          dailyLuxuryInFlight.delete(cacheKey);
        });
        dailyLuxuryInFlight.set(cacheKey, inFlight);
      }

      const parsed = await inFlight;
      return res.json({ ok: true, data: parsed });
    } catch (error: unknown) {
      const retrySec = extractRateLimitSeconds(error);
      if (retrySec !== null) {
        geminiRateLimitUntilMs = Date.now() + retrySec * 1000;
        console.warn(`Daily luxury library quota reached; cooling down for ${retrySec}s`);
        return res.status(429).json({
          error: 'GEMINI_QUOTA_COOLDOWN',
          retryAfterSeconds: retrySec,
          message: 'تم الوصول للحد المجاني المؤقت، يستمر التطبيق بالذكاء الذاتي المحلي.',
        });
      }
      const message = error instanceof Error ? error.message : 'Unknown Gemini API error';
      console.error('Daily luxury library Gemini error:', message);
      return res.status(502).json({
        error: 'GEMINI_LUXURY_SYNC_FAILED',
        message: 'تعذر جلب العبارات الفاخرة من الخادم، يستمر التطبيق بالذكاء الذاتي المحلي.',
      });
    }
  });

  app.post('/api/ai/update-package-label', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_NOT_CONFIGURED',
        message: 'خدمة التوليد الذكي غير مفعّلة حالياً، يمكنك استخدام التخصيص المباشر للملصق.',
      });
    }

    const { imageDataUrl, requestedText, productTitle, weightLabel, badges } = req.body ?? {};
    if (!imageDataUrl || typeof imageDataUrl !== 'string') {
      return res.status(400).json({ error: 'IMAGE_REQUIRED', message: 'صورة المنتج مطلوبة للتعديل' });
    }

    try {
      const match = imageDataUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) {
        return res.status(400).json({ error: 'INVALID_DATA_URL', message: 'صيغة بيانات الصورة غير صالحة' });
      }
      const mimeType = match[1];
      const base64Data = match[2];

      const prompt = `You are an expert commercial packaging & product photography engine powering "استوديو الزيلعي" (Al-Zailai Studio).
Use the attached reference product image as the exact ground-truth packaging design for "الزيلعي / Zailai" frozen whole chicken (${weightLabel || '1000g'}). Strictly preserve the exact packaging identity, proportions, rooster emblem, typography, and badges below without altering or inventing brand text:

1. BAG SHAPE & PROPORTIONS:
- Flexible white plastic frozen poultry bag filled with a whole chicken, rounded plump lower body and twisted tied neck/closure at the top (~1.55 height-to-width ratio).
- Natural plastic sheen, subtle specular highlights, and realistic creases/folds conforming to the frozen chicken inside.

2. ROOSTER EMBLEM (CRITICAL HERO ELEMENT):
- Centered in the upper-middle section above the brand name.
- Stylized minimalist vector-like silhouette in solid bright red (#D91E18) showing the rooster's head, prominent three-peaked scalloped comb, sharp beak pointing left, and curved neck forming an open arch with clean white negative space inside.
- Directly beneath the neck arch: three curved parallel green arcs (#16A34A) sweeping upward.

3. SIDE ACCENTS & COLOR PALETTE:
- Dominant clean white bag surface with curved vertical side bands along left and right edges combining vivid green (#16A34A) and warm yellow/gold (#FACC15) stripes following the bag contour.

4. TYPOGRAPHY & EXACT TEXT PLACEMENT:
- Arabic brand title: "${productTitle || 'الزيلعي'}" in bold royal blue (#0B3D91) directly below the green curved lines.
- English brand title: "Zailai" in bold uppercase-initial royal blue (#0B3D91) block lettering directly below "الزيلعي".
- Below "Zailai": green text "بلدي 100%", followed by "دجاج مجمّد" in dark charcoal/black and italic blue "Frozen Chicken".
- Lower middle lines: "${requestedText || 'دجاج مجمد بدون أحشاء'}" in dark charcoal/black Arabic script, and directly beneath it "Whole chicken without giblets" in clean dark serif English text.

5. BADGES & WEIGHT CALLOUT:
- Left lower side: red circular/oval badge (#D91E18) containing crisp white text "${weightLabel || '1000g'}".
- Bottom row of three circular badges from left to right: Green circle with white text "${Array.isArray(badges) && badges[0] ? badges[0] : 'مغذي نباتياً'}", Yellow/Amber circle with white text "${Array.isArray(badges) && badges[1] ? badges[1] : 'درجة أولى'}", Royal Blue circle with white text "${Array.isArray(badges) && badges[2] ? badges[2] : 'مذبوح باليد'}".

6. STUDIO APPLICATION:
- Keep bag geometry, rooster shape, colors, and all Arabic/English text sharp, legible, and faithful while naturally adapting lighting, shadows, contact groundedness, reflections, and environment. Never hallucinate extra logos, watermarks, or distorted letters.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.thought) continue;
        if (part.inlineData?.data) {
          const outMime = part.inlineData.mimeType || 'image/png';
          const outUrl = `data:${outMime};base64,${part.inlineData.data}`;
          return res.json({ ok: true, imageUrl: outUrl });
        }
      }

      return res.status(500).json({
        error: 'NO_IMAGE_RETURNED',
        message: 'لم يتمكن النموذج من إنتاج صورة معدلة، تم تطبيق التعديلات كطبقة نصوص على اللوحة.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown AI image edit error';
      console.error('Packaging AI edit error:', msg);
      return res.status(502).json({
        error: 'GEMINI_EDIT_FAILED',
        message: 'تعذر تعديل النص على الصورة بالذكاء الاصطناعي حالياً، يمكنك الاعتماد على التخصيص المباشر.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const http = await import('http');
    const httpServer = http.createServer(app);
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: false,
        ws: {
          server: httpServer,
        },
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://0.0.0.0:${PORT}`);
    });
    return;
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
