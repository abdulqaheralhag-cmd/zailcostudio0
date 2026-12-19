import {
  DEFAULT_BRAND_KIT,
  REMOTE_UPDATE_DEMO_PACK,
  SEED_LIBRARY_MESSAGES,
} from '../data/offlineLibrary';
import {
  ArabicFontFamily,
  AspectRatioId,
  BrandKit,
  CatalogProduct,
  DesignPreset,
  LibraryMessageItem,
  LibraryPools,
  PosterDesign,
  PosterTemplate,
  PreparationRule,
  ReadyDraftItem,
  SavedAssetItem,
  SavedDesignItem,
  StudioMode,
  WordFilterRule,
} from '../types/studio';
import { DEFAULT_PRODUCT_CATALOG, normalizeProductCatalog } from '../data/productCatalog';
import { BUILT_IN_DESIGN_PRESETS } from '../data/templates';
import {
  ensureDefaultGuardRules,
  loadWordFilterRulesSync,
  mirrorWordFilterRulesLocal,
  sanitizeBrandKit,
  sanitizeCatalogProduct,
  sanitizeLibraryMessage,
} from './wordFilter';

const BRAND_STORAGE_KEY = 'zailco_studio_brand_v2';
const CURRENT_DESIGN_KEY = 'zailco_studio_current_design_v2';
const SAVED_DESIGNS_KEY = 'zailco_studio_saved_designs_v2';
const LIBRARY_FALLBACK_KEY = 'zailco_studio_library_v2';
const LIBRARY_POOLS_KEY = 'zailco_studio_library_pools_v2';
const DESIGN_PRESETS_KEY = 'zailco_studio_design_presets_v2';
const ASSETS_FALLBACK_KEY = 'zailco_studio_assets_v2';
const CUSTOM_TPL_FALLBACK_KEY = 'zailco_studio_custom_tpl_v2';
const PREP_RULES_FALLBACK_KEY = 'zailco_studio_prep_rules_v3';
const READY_DRAFTS_FALLBACK_KEY = 'zailco_studio_ready_drafts_v3';
const LAST_SYNC_KEY = 'zailco_studio_last_sync_v2';
const CATALOG_FALLBACK_KEY = 'zailco_product_catalog_v1';
const SETTINGS_PIN_KEY = 'zailco_settings_pin_v1';
const REMOTE_SYNC_META_KEY = 'zailco_remote_library_meta_v1';
const REMOTE_LIBRARY_BACKUP_KEY = 'zailco_remote_library_backup_v1';
const LIBRARY_REPLACED_FLAG_KEY = 'zailco_library_replaced_v1';

const DB_NAME = 'zailco_marketing_studio_db';
const DB_VERSION = 5;
const STORE_DESIGNS = 'designs';
const STORE_LIBRARY = 'library';
const STORE_ASSETS = 'assets';
const STORE_CUSTOM_TEMPLATES = 'custom_templates';
const STORE_PREP_RULES = 'prep_rules';
const STORE_READY_DRAFTS = 'ready_drafts';
const STORE_WORD_FILTERS = 'word_filters';
const STORE_CATALOG = 'product_catalog';

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_DESIGNS)) {
          db.createObjectStore(STORE_DESIGNS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_LIBRARY)) {
          db.createObjectStore(STORE_LIBRARY, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_ASSETS)) {
          db.createObjectStore(STORE_ASSETS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_CUSTOM_TEMPLATES)) {
          db.createObjectStore(STORE_CUSTOM_TEMPLATES, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_PREP_RULES)) {
          db.createObjectStore(STORE_PREP_RULES, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_READY_DRAFTS)) {
          db.createObjectStore(STORE_READY_DRAFTS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_WORD_FILTERS)) {
          db.createObjectStore(STORE_WORD_FILTERS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_CATALOG)) {
          db.createObjectStore(STORE_CATALOG, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGetAll<T>(storeName: string): Promise<T[] | null> {
  const db = await openDatabase();
  if (!db) return null;
  try {
    return await new Promise<T[]>((resolve) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return null;
  }
}

async function idbPut<T>(storeName: string, item: T): Promise<boolean> {
  const db = await openDatabase();
  if (!db) return false;
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).put(item);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    return true;
  } catch {
    return false;
  }
}

async function idbDelete(storeName: string, id: string): Promise<boolean> {
  const db = await openDatabase();
  if (!db) return false;
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    return true;
  } catch {
    return false;
  }
}

async function idbClear(storeName: string): Promise<boolean> {
  const db = await openDatabase();
  if (!db) return false;
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    return true;
  } catch {
    return false;
  }
}

/* Brand & Current Design */
export function loadBrandKit(): BrandKit {
  try {
    const raw = localStorage.getItem(BRAND_STORAGE_KEY);
    if (!raw) return sanitizeBrandKit(DEFAULT_BRAND_KIT).brand;
    const parsed = JSON.parse(raw) as Partial<BrandKit>;
    const merged: BrandKit = {
      ...DEFAULT_BRAND_KIT,
      ...parsed,
      remoteSyncUrl:
        typeof parsed.remoteSyncUrl === 'string' && parsed.remoteSyncUrl.trim()
          ? parsed.remoteSyncUrl.trim()
          : DEFAULT_BRAND_KIT.remoteSyncUrl,
      targetNumbers: Array.isArray(parsed.targetNumbers)
        ? parsed.targetNumbers.filter(
            (n) => n.id !== 'target-primary-zailco' && n.phone !== '967780555905'
          )
        : [],
      webhookUrl: typeof parsed.webhookUrl === 'string' ? parsed.webhookUrl : '',
    };
    return sanitizeBrandKit(merged).brand;
  } catch {
    return sanitizeBrandKit(DEFAULT_BRAND_KIT).brand;
  }
}

export function saveBrandKit(brand: BrandKit): void {
  try {
    localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(brand));
  } catch {
    // Ignore storage warnings
  }
}

export function loadCurrentDesign(): PosterDesign | null {
  try {
    const raw = localStorage.getItem(CURRENT_DESIGN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PosterDesign;
    if (!parsed.context || !parsed.headline) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCurrentDesign(design: PosterDesign): void {
  try {
    localStorage.setItem(CURRENT_DESIGN_KEY, JSON.stringify(design));
  } catch {
    // Ignore quota errors
  }
}

/* Saved Designs */
export async function loadSavedDesigns(): Promise<SavedDesignItem[]> {
  const rows = await idbGetAll<SavedDesignItem>(STORE_DESIGNS);
  if (rows !== null) {
    return rows.sort((a, b) => b.savedAt - a.savedAt);
  }
  try {
    const raw = localStorage.getItem(SAVED_DESIGNS_KEY);
    if (!raw) return [];
    return (JSON.parse(raw) as SavedDesignItem[]).sort((a, b) => b.savedAt - a.savedAt);
  } catch {
    return [];
  }
}

export async function saveDesignItem(item: SavedDesignItem): Promise<void> {
  const ok = await idbPut(STORE_DESIGNS, item);
  if (ok) return;
  try {
    const existing = await loadSavedDesigns();
    localStorage.setItem(
      SAVED_DESIGNS_KEY,
      JSON.stringify([item, ...existing.filter((d) => d.id !== item.id)].slice(0, 30))
    );
  } catch {
    // Ignore
  }
}

export async function deleteSavedDesign(id: string): Promise<void> {
  const ok = await idbDelete(STORE_DESIGNS, id);
  if (ok) return;
  try {
    const existing = await loadSavedDesigns();
    localStorage.setItem(
      SAVED_DESIGNS_KEY,
      JSON.stringify(existing.filter((d) => d.id !== id))
    );
  } catch {
    // Ignore
  }
}

/* Categorized Offline Library (IndexedDB + Seed v2.0.0 Merge) */
function isLibraryExplicitlyReplaced(): boolean {
  try {
    return localStorage.getItem(LIBRARY_REPLACED_FLAG_KEY) === '1';
  } catch {
    return false;
  }
}

export async function loadLibraryMessages(): Promise<LibraryMessageItem[]> {
  const activeRules = loadWordFilterRulesSync();
  const sanitizeList = (list: LibraryMessageItem[]) =>
    list.map((m) => sanitizeLibraryMessage(m, activeRules).item);
  const replaced = isLibraryExplicitlyReplaced();

  const rows = await idbGetAll<LibraryMessageItem>(STORE_LIBRARY);
  if (rows !== null) {
    let merged = rows;
    if (!replaced) {
      const existingIds = new Set(rows.map((r) => r.id));
      const missingSeeds = SEED_LIBRARY_MESSAGES.filter((s) => !existingIds.has(s.id));
      if (missingSeeds.length > 0) {
        for (const seed of missingSeeds) {
          await idbPut(STORE_LIBRARY, seed);
        }
        merged = [...rows, ...missingSeeds];
      }
    }
    return sanitizeList(merged).sort(
      (a, b) => Number(b.isFavorite) - Number(a.isFavorite) || b.createdAt - a.createdAt
    );
  }

  try {
    const raw = localStorage.getItem(LIBRARY_FALLBACK_KEY);
    if (!raw) {
      if (replaced) return [];
      localStorage.setItem(LIBRARY_FALLBACK_KEY, JSON.stringify(SEED_LIBRARY_MESSAGES));
      return sanitizeList(SEED_LIBRARY_MESSAGES);
    }
    const parsed = JSON.parse(raw) as LibraryMessageItem[];
    if (!replaced) {
      const existingIds = new Set(parsed.map((r) => r.id));
      const missingSeeds = SEED_LIBRARY_MESSAGES.filter((s) => !existingIds.has(s.id));
      if (missingSeeds.length > 0) {
        const merged = [...parsed, ...missingSeeds];
        localStorage.setItem(LIBRARY_FALLBACK_KEY, JSON.stringify(merged));
        return sanitizeList(merged);
      }
    }
    return sanitizeList(parsed);
  } catch {
    return replaced ? [] : sanitizeList(SEED_LIBRARY_MESSAGES);
  }
}

export async function saveLibraryMessage(item: LibraryMessageItem): Promise<void> {
  const ok = await idbPut(STORE_LIBRARY, item);
  if (ok) return;
  try {
    const existing = await loadLibraryMessages();
    localStorage.setItem(
      LIBRARY_FALLBACK_KEY,
      JSON.stringify([item, ...existing.filter((m) => m.id !== item.id)])
    );
  } catch {
    // Ignore
  }
}

export async function toggleLibraryFavorite(id: string): Promise<LibraryMessageItem[]> {
  const all = await loadLibraryMessages();
  const target = all.find((m) => m.id === id);
  if (target) {
    const updated = { ...target, isFavorite: !target.isFavorite };
    await saveLibraryMessage(updated);
  }
  return loadLibraryMessages();
}

export function getLastSyncTimestamp(): number | null {
  try {
    const val = localStorage.getItem(LAST_SYNC_KEY);
    return val ? Number(val) : null;
  } catch {
    return null;
  }
}

function mapRemoteCategory(rawCat: string): LibraryMessageItem['category'] {
  switch (rawCat) {
    case 'ads':
    case 'products':
      return 'products';
    case 'friday':
      return 'friday';
    case 'yemeni_national':
    case 'yemen_national':
      return 'yemen_national';
    case 'religious_eid':
    case 'eids':
      return 'eids';
    case 'weddings':
      return 'weddings';
    case 'condolences':
      return 'condolences';
    default:
      return 'friday';
  }
}

function mapRemoteAspectRatio(raw?: string): AspectRatioId {
  switch (raw) {
    case '1080x1350':
    case 'portrait':
      return 'portrait';
    case '1080x1920':
    case 'story':
      return 'story';
    default:
      return 'square';
  }
}

function mapRemoteFontFamily(raw?: string): ArabicFontFamily {
  if (raw === 'Cairo' || raw === 'Tajawal' || raw === 'Amiri' || raw === 'Aref Ruqaa') {
    return raw;
  }
  return 'Cairo';
}

export function loadDesignPresets(): DesignPreset[] {
  try {
    const raw = localStorage.getItem(DESIGN_PRESETS_KEY);
    if (!raw) return BUILT_IN_DESIGN_PRESETS;
    const parsed = JSON.parse(raw) as DesignPreset[];
    if (!Array.isArray(parsed) || parsed.length === 0) return BUILT_IN_DESIGN_PRESETS;
    const map = new Map<string, DesignPreset>();
    for (const preset of BUILT_IN_DESIGN_PRESETS) map.set(preset.id, preset);
    for (const preset of parsed) {
      if (preset?.id && preset?.palette) map.set(preset.id, preset);
    }
    return Array.from(map.values());
  } catch {
    return BUILT_IN_DESIGN_PRESETS;
  }
}

export function saveDesignPresets(presets: DesignPreset[]): void {
  try {
    localStorage.setItem(DESIGN_PRESETS_KEY, JSON.stringify(presets));
  } catch {
    // Ignore storage errors
  }
}

export function loadLibraryPools(): LibraryPools {
  try {
    const raw = localStorage.getItem(LIBRARY_POOLS_KEY);
    if (!raw) return { openings: {}, closings: {} };
    const parsed = JSON.parse(raw) as LibraryPools;
    return {
      openings: parsed?.openings || {},
      closings: parsed?.closings || {},
    };
  } catch {
    return { openings: {}, closings: {} };
  }
}

export function saveLibraryPools(pools: LibraryPools): void {
  try {
    localStorage.setItem(LIBRARY_POOLS_KEY, JSON.stringify(pools));
  } catch {
    // Ignore
  }
}

export type RemoteSyncMode = 'merge' | 'replace';

export const REMOTE_PACK_MAX_BYTES = 2 * 1024 * 1024; // 2 MB limit
export const REMOTE_PACK_MAX_ITEMS = 500;

export interface RemoteLibraryMeta {
  url: string;
  version: string;
  schema?: string;
  updatedAt?: string;
  brand?: string;
  whatsapp?: string;
  syncedAt: number;
  itemCount: number;
  mode: RemoteSyncMode;
}

export interface RemoteLibraryBackupInfo {
  savedAt: number;
  itemCount: number;
  hasBrandSnapshot: boolean;
  previousMode?: RemoteSyncMode;
}

export interface RemotePackPreview {
  addedCount: number;
  updatedCount: number;
  unchangedCount: number;
  validImageCount: number;
  rejectedImageCount: number;
  warnings: string[];
}

export interface ValidatedRemotePack {
  url: string;
  isCustomRemote: boolean;
  schema: string;
  version: string;
  updatedAt?: string;
  brand?: string;
  whatsapp?: string;
  tollFree?: string;
  social?: { facebook?: string; instagram?: string };
  theme?: { primaryColor?: string; secondaryColor?: string; darkColor?: string };
  items: Omit<LibraryMessageItem, 'isFavorite' | 'createdAt'>[];
  imageAssets: { id: string; name: string; category: string; imageUrl: string }[];
  openings?: Record<string, string[]>;
  closings?: Record<string, string[]>;
  designPresets?: DesignPreset[];
  upToDate: boolean;
  previousVersion?: string;
  rejectedImageCount: number;
  warnings: string[];
}

const SECRET_KEY_RE =
  /^(api[-_]?key|secret|secret[-_]?key|password|passwd|access[-_]?token|auth[-_]?token|private[-_]?key|license[-_]?key|admin[-_]?url|panel[-_]?url|dashboard[-_]?url|webhook|authorization|bearer)$/i;

const SECRET_VALUE_RE =
  /(AIza[0-9A-Za-z\-_]{20,}|sk-[0-9A-Za-z]{20,}|ghp_[0-9A-Za-z]{20,}|xox[baprs]-[0-9A-Za-z\-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;

const ADMIN_URL_RE = /\/(wp-admin|cpanel|phpmyadmin|admin-panel|dashboard)(\/|$|\?)/i;

function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
  }
  return false;
}

/**
 * Strips any HTML tags, script payloads, inline event handlers, and control characters
 * so imported values are strictly plain text.
 */
function sanitizePlainText(raw: unknown, maxLength = 1500): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Scans the parsed JSON tree for forbidden secret keys, tokens, private keys,
 * or admin dashboard URLs before any import is permitted.
 */
function detectForbiddenSecrets(node: unknown, pathLabel = 'root', depth = 0): string | null {
  if (depth > 8 || node === null || node === undefined) return null;
  if (typeof node === 'string') {
    if (SECRET_VALUE_RE.test(node)) {
      return `تم رفض الملف أمنياً: يحتوي الحقل "${pathLabel}" على نمط مفتاح API أو رمز سري.`;
    }
    if (ADMIN_URL_RE.test(node)) {
      return `تم رفض الملف أمنياً: يحتوي الحقل "${pathLabel}" على رابط لوحة تحكم إدارية غير مسموح به.`;
    }
    return null;
  }
  if (Array.isArray(node)) {
    for (let i = 0; i < Math.min(node.length, REMOTE_PACK_MAX_ITEMS + 20); i++) {
      const hit = detectForbiddenSecrets(node[i], `${pathLabel}[${i}]`, depth + 1);
      if (hit) return hit;
    }
    return null;
  }
  if (typeof node === 'object') {
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      if (SECRET_KEY_RE.test(k.trim())) {
        return `تم رفض الملف أمنياً: يحتوي على حقل غير مسموح به ("${k}") قد يضم بيانات حساسة أو مفاتيح أو روابط تحكم.`;
      }
      const hit = detectForbiddenSecrets(v, `${pathLabel}.${k}`, depth + 1);
      if (hit) return hit;
    }
  }
  return null;
}

/**
 * Validates user-supplied remote JSON pack URLs:
 * Strictly accepts `https://` public URLs only (or empty when optional).
 * Rejects `http://`, `javascript:`, `data:`, relative paths, and private/local addresses.
 */
export function validateRemoteLibraryUrl(rawUrl: string): {
  valid: boolean;
  normalizedUrl: string;
  error?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: true, normalizedUrl: '' };
  }
  if (/^(javascript|data|vbscript|file|blob):/i.test(trimmed)) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'تم رفض الرابط لأسباب أمنية: يُسمح بروابط https:// الآمنة فقط.',
    };
  }
  if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'لا يُسمح بالمسارات المحلية في حقل التحديث عن بُعد؛ أدخل رابط https:// كامل وموثوق.',
    };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'صيغة الرابط غير صحيحة. أدخل رابطاً كاملاً يبدأ بـ https://',
    };
  }
  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'تم رفض الرابط: يُسمح بروابط https:// المشفّرة فقط (روابط http:// غير مسموح بها).',
    };
  }
  if (isPrivateOrLocalHostname(parsed.hostname)) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'تم رفض الرابط لأسباب أمنية: لا يُسمح بالعناوين المحلية أو الخاصة.',
    };
  }
  return { valid: true, normalizedUrl: parsed.toString() };
}

/**
 * Strictly validates that remote `imageUrl` uses `https://` and is not a private/admin URL.
 */
export function sanitizeRemoteImageUrl(raw?: unknown): {
  url: string | null;
  rejected: boolean;
} {
  if (typeof raw !== 'string') return { url: null, rejected: false };
  const trimmed = raw.trim();
  if (!trimmed) return { url: null, rejected: false };
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol !== 'https:' ||
      isPrivateOrLocalHostname(parsed.hostname) ||
      ADMIN_URL_RE.test(parsed.pathname)
    ) {
      return { url: null, rejected: true };
    }
    return { url: parsed.toString(), rejected: false };
  } catch {
    return { url: null, rejected: true };
  }
}

export function loadRemoteLibraryMeta(): RemoteLibraryMeta | null {
  try {
    const raw = localStorage.getItem(REMOTE_SYNC_META_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RemoteLibraryMeta;
    if (!parsed || typeof parsed.version !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearRemoteLibraryMeta(): void {
  try {
    localStorage.removeItem(REMOTE_SYNC_META_KEY);
    localStorage.removeItem(LIBRARY_REPLACED_FLAG_KEY);
  } catch {
    // Ignore
  }
}

export function getRemoteLibraryBackupInfo(): RemoteLibraryBackupInfo | null {
  try {
    const raw = localStorage.getItem(REMOTE_LIBRARY_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      savedAt?: number;
      items?: LibraryMessageItem[];
      brand?: BrandKit;
      previousMode?: RemoteSyncMode;
    };
    if (!Array.isArray(parsed?.items) || typeof parsed?.savedAt !== 'number') return null;
    return {
      savedAt: parsed.savedAt,
      itemCount: parsed.items.length,
      hasBrandSnapshot: Boolean(parsed.brand),
      previousMode: parsed.previousMode,
    };
  } catch {
    return null;
  }
}

async function saveLibraryBackupSnapshot(mode: RemoteSyncMode): Promise<void> {
  try {
    const [currentItems, currentBrand] = await Promise.all([
      loadLibraryMessages(),
      Promise.resolve(loadBrandKit()),
    ]);
    localStorage.setItem(
      REMOTE_LIBRARY_BACKUP_KEY,
      JSON.stringify({
        savedAt: Date.now(),
        previousMode: mode,
        brand: currentBrand,
        items: currentItems,
      })
    );
  } catch {
    // Ignore quota errors if library is very large
  }
}

export async function restoreLibraryBackup(): Promise<{
  restoredCount: number;
  restoredBrand?: BrandKit;
}> {
  const raw = localStorage.getItem(REMOTE_LIBRARY_BACKUP_KEY);
  if (!raw) {
    throw new Error('لا توجد نسخة احتياطية محلية متاحة للاستعادة.');
  }
  const parsed = JSON.parse(raw) as {
    items?: LibraryMessageItem[];
    brand?: BrandKit;
  };
  if (!Array.isArray(parsed?.items)) {
    throw new Error('النسخة الاحتياطية المحلية تالفة أو غير صالحة.');
  }

  localStorage.removeItem(LIBRARY_REPLACED_FLAG_KEY);
  const cleared = await idbClear(STORE_LIBRARY);
  if (cleared) {
    for (const item of parsed.items) {
      if (item?.id) await idbPut(STORE_LIBRARY, item);
    }
  }
  try {
    localStorage.setItem(LIBRARY_FALLBACK_KEY, JSON.stringify(parsed.items));
  } catch {
    // Ignore
  }

  let restoredBrand: BrandKit | undefined;
  if (parsed.brand && typeof parsed.brand === 'object') {
    restoredBrand = sanitizeBrandKit(parsed.brand).brand;
    saveBrandKit(restoredBrand);
  }

  return { restoredCount: parsed.items.length, restoredBrand };
}

function isValidVersionString(version: string): boolean {
  return /^\d+(\.\d+){0,3}(-[a-zA-Z0-9.-]+)?$/.test(version);
}

function normalizeIncomingPack(
  json: unknown,
  targetUrl: string,
  isCustomRemote: boolean
): ValidatedRemotePack {
  const secretError = detectForbiddenSecrets(json);
  if (secretError) {
    throw new Error(secretError);
  }

  if (!json || typeof json !== 'object' || Array.isArray(json)) {
    throw new Error(
      'مخطط ملف JSON غير مطابق: يجب أن يكون كائناً يحتوي على الحقول الأساسية (version و items).'
    );
  }

  const obj = json as Record<string, unknown>;
  const warnings: string[] = [];

  // Schema & version check
  const schema =
    typeof obj.schema === 'string' && obj.schema.trim()
      ? sanitizePlainText(obj.schema, 64)
      : 'zailco-library-v1';

  const rawVersion =
    typeof obj.version === 'string'
      ? obj.version.trim()
      : typeof obj.version === 'number'
        ? String(obj.version)
        : '';

  if (!rawVersion || !isValidVersionString(rawVersion)) {
    throw new Error(
      'حقل الإصدار (version) مفقود أو غير صالح. مثال صحيح: "2.1.0"'
    );
  }

  const updatedAt =
    typeof obj.updatedAt === 'string' && obj.updatedAt.trim()
      ? sanitizePlainText(obj.updatedAt, 32)
      : undefined;

  let brand: string | undefined;
  let whatsapp: string | undefined;
  let tollFree: string | undefined;
  let social: { facebook?: string; instagram?: string } | undefined;
  let theme: { primaryColor?: string; secondaryColor?: string; darkColor?: string } | undefined;

  if (typeof obj.brand === 'string' && obj.brand.trim()) {
    brand = sanitizePlainText(obj.brand, 120);
  } else if (obj.defaultBrand && typeof obj.defaultBrand === 'object') {
    const db = obj.defaultBrand as Record<string, unknown>;
    if (typeof db.companyName === 'string') brand = sanitizePlainText(db.companyName, 120);
    if (typeof db.whatsapp === 'string') whatsapp = sanitizePlainText(db.whatsapp, 30);
    if (typeof db.tollFree === 'string') tollFree = sanitizePlainText(db.tollFree, 30);
    if (typeof db.facebook === 'string' || typeof db.instagram === 'string') {
      social = {
        facebook: typeof db.facebook === 'string' ? sanitizePlainText(db.facebook, 60) : undefined,
        instagram: typeof db.instagram === 'string' ? sanitizePlainText(db.instagram, 60) : undefined,
      };
    }
  }
  if (typeof obj.whatsapp === 'string' && obj.whatsapp.trim()) {
    whatsapp = sanitizePlainText(obj.whatsapp, 30);
  }
  if (typeof obj.tollFree === 'string' && obj.tollFree.trim()) {
    tollFree = sanitizePlainText(obj.tollFree, 30);
  }
  if (obj.social && typeof obj.social === 'object') {
    const sc = obj.social as Record<string, unknown>;
    social = {
      facebook: typeof sc.facebook === 'string' ? sanitizePlainText(sc.facebook, 60) : social?.facebook,
      instagram: typeof sc.instagram === 'string' ? sanitizePlainText(sc.instagram, 60) : social?.instagram,
    };
  }
  if (obj.theme && typeof obj.theme === 'object') {
    const th = obj.theme as Record<string, unknown>;
    const validHex = (v: unknown) =>
      typeof v === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v.trim()) ? v.trim() : undefined;
    theme = {
      primaryColor: validHex(th.primaryColor),
      secondaryColor: validHex(th.secondaryColor),
      darkColor: validHex(th.darkColor),
    };
  }

  const rawItems = Array.isArray(obj.items)
    ? obj.items
    : Array.isArray(obj.messages)
      ? obj.messages
      : null;

  if (!rawItems) {
    throw new Error('ملف JSON لا يحتوي على مصفوفة العناصر المطلوبة (items).');
  }
  if (rawItems.length > REMOTE_PACK_MAX_ITEMS) {
    throw new Error(`عدد العناصر يتجاوز الحد الآمن المسموح به (${REMOTE_PACK_MAX_ITEMS} عنصراً).`);
  }

  const openingsMap =
    obj.openings && typeof obj.openings === 'object'
      ? (obj.openings as Record<string, string[]>)
      : {};
  const closingsMap =
    obj.closings && typeof obj.closings === 'object'
      ? (obj.closings as Record<string, string[]>)
      : {};

  // Sanitize openings & closings strings
  const cleanOpenings: Record<string, string[]> = {};
  for (const [k, arr] of Object.entries(openingsMap)) {
    if (Array.isArray(arr)) {
      cleanOpenings[k] = arr.map((s) => sanitizePlainText(s, 300)).filter(Boolean);
    }
  }
  const cleanClosings: Record<string, string[]> = {};
  for (const [k, arr] of Object.entries(closingsMap)) {
    if (Array.isArray(arr)) {
      cleanClosings[k] = arr.map((s) => sanitizePlainText(s, 300)).filter(Boolean);
    }
  }

  let designPresets: DesignPreset[] | undefined;
  if (Array.isArray(obj.designPresets) && obj.designPresets.length > 0) {
    designPresets = obj.designPresets
      .filter((p: { id?: string; name?: string; palette?: unknown }) => p?.id && p?.name && p?.palette)
      .map(
        (p: {
          id: string;
          name: string;
          category: string;
          aspectRatio?: string;
          palette: DesignPreset['palette'];
          fontFamily?: string;
          badgeLabel?: string;
        }) => ({
          id: sanitizePlainText(p.id, 64),
          name: sanitizePlainText(p.name, 80),
          category: mapRemoteCategory(p.category),
          aspectRatio: mapRemoteAspectRatio(p.aspectRatio),
          palette: p.palette,
          fontFamily: mapRemoteFontFamily(p.fontFamily),
          badgeLabel: sanitizePlainText(p.badgeLabel || p.name, 60),
        })
      );
  }

  const normalizedItems: Omit<LibraryMessageItem, 'isFavorite' | 'createdAt'>[] = [];
  const imageAssets: { id: string; name: string; category: string; imageUrl: string }[] = [];
  let rejectedImageCount = 0;

  for (let i = 0; i < rawItems.length; i++) {
    const raw = rawItems[i];
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;
    const rawId = sanitizePlainText(item.id, 80) || `remote_${i + 1}`;
    const rawCat = typeof item.category === 'string' ? item.category : 'products';
    const mappedCategory = mapRemoteCategory(rawCat);
    const title = sanitizePlainText(item.name || item.title, 120) || 'عنصر مستورد';
    const coreText = sanitizePlainText(item.caption || item.coreText || item.text, 1500);
    if (!coreText) continue;

    const openingArr = cleanOpenings[rawCat] || [];
    const closingArr = cleanClosings[rawCat] || [];
    const rawTags = Array.isArray(item.hashtags)
      ? item.hashtags
      : Array.isArray(item.tags)
        ? item.tags
        : [];
    const hashtags = rawTags
      .map((t) => sanitizePlainText(t, 40))
      .filter(Boolean)
      .slice(0, 12)
      .map((t) => (t.startsWith('#') ? t : `#${t.replace(/\s+/g, '_')}`));

    normalizedItems.push({
      id: rawId,
      category: mappedCategory,
      subCategory:
        sanitizePlainText(item.subCategory, 60) ||
        (typeof item.name === 'string' && mappedCategory === 'products'
          ? 'منتجات الزيلعي'
          : 'تحديث عن بُعد'),
      title,
      opening: sanitizePlainText(item.opening, 240) || openingArr[0] || title,
      coreText,
      closing: sanitizePlainText(item.closing, 240) || closingArr[0] || '',
      attribution: sanitizePlainText(item.attribution || item.source, 120) || brand,
      hashtags: hashtags.length > 0 ? hashtags : ['#الزيلعي'],
    });

    const imgCheck = sanitizeRemoteImageUrl(item.imageUrl);
    if (imgCheck.rejected) {
      rejectedImageCount += 1;
    } else if (imgCheck.url) {
      imageAssets.push({
        id: `remote_asset_${rawId}`,
        name: title,
        category: mappedCategory,
        imageUrl: imgCheck.url,
      });
    }
  }

  if (normalizedItems.length === 0) {
    throw new Error(
      'لم يتم العثور على أي عناصر صالحة داخل ملف JSON (تحقق من حقول id و name و caption).'
    );
  }

  if (rejectedImageCount > 0) {
    warnings.push(
      `تم تجاهل ${rejectedImageCount} رابط صورة لأنه لا يبدأ بـ https:// أو يشير لمصدر غير موثوق.`
    );
  }

  const prevMeta = loadRemoteLibraryMeta();
  const upToDate = Boolean(
    isCustomRemote &&
      prevMeta &&
      prevMeta.url === targetUrl &&
      prevMeta.version === rawVersion
  );
  if (upToDate) {
    warnings.push(
      `إصدار الحزمة (v${rawVersion}) مطابق لآخر إصدار مثبّت من نفس الرابط.`
    );
  }

  return {
    url: targetUrl,
    isCustomRemote,
    schema,
    version: rawVersion,
    updatedAt,
    brand,
    whatsapp,
    tollFree,
    social,
    theme,
    items: normalizedItems,
    imageAssets,
    openings: cleanOpenings,
    closings: cleanClosings,
    designPresets,
    upToDate,
    previousVersion: prevMeta?.version,
    rejectedImageCount,
    warnings,
  };
}

export async function buildRemotePackPreview(
  pack: ValidatedRemotePack
): Promise<RemotePackPreview> {
  const existing = await loadLibraryMessages();
  const existingMap = new Map(existing.map((m) => [m.id, m]));
  const activeRules = loadWordFilterRulesSync();

  let addedCount = 0;
  let updatedCount = 0;
  let unchangedCount = 0;
  let strippedTagsCount = 0;

  for (const rawItem of pack.items) {
    const prev = existingMap.get(rawItem.id);
    const sanitized = sanitizeLibraryMessage(
      {
        ...rawItem,
        isFavorite: prev ? prev.isFavorite : false,
        createdAt: prev ? prev.createdAt : Date.now(),
      },
      activeRules
    );
    strippedTagsCount += sanitized.removedTags.length;

    if (!prev) {
      addedCount += 1;
    } else if (
      prev.coreText !== sanitized.item.coreText ||
      prev.title !== sanitized.item.title
    ) {
      updatedCount += 1;
    } else {
      unchangedCount += 1;
    }
  }

  const warnings = [...pack.warnings];
  if (strippedTagsCount > 0) {
    warnings.push(
      `سيتم تلقائياً تنقية ${strippedTagsCount} وسم أو عبارة محظورة عند تطبيق الحزمة.`
    );
  }

  return {
    addedCount,
    updatedCount,
    unchangedCount,
    validImageCount: pack.imageAssets.length,
    rejectedImageCount: pack.rejectedImageCount,
    warnings,
  };
}

export const TRUSTED_RAW_JSON_HOSTS = new Set([
  'raw.githubusercontent.com',
  'cdn.jsdelivr.net',
]);

export function extractMimeType(contentTypeHeader: string): string {
  return contentTypeHeader.split(';')[0]?.trim().toLowerCase() || '';
}

export function isHtmlOrXhtmlMime(mime: string): boolean {
  return mime === 'text/html' || mime === 'application/xhtml+xml' || mime.includes('html');
}

export function isJsonMime(mime: string): boolean {
  return /^application\/(?:[a-z0-9.+-]+\+)?json$/i.test(mime);
}

const SAFE_GITHUB_SEGMENT_RE = /^[a-zA-Z0-9._-]+$/;

/**
 * Builds the recommended jsDelivr CDN URL for a GitHub-hosted zailco-library.json pack.
 * Returns an empty string if username or repository name is missing or contains unsafe characters.
 */
export function buildJsDelivrLibraryUrl(githubUser: string, githubRepo: string): string {
  const cleanUser = githubUser.trim().replace(/^@+/, '');
  const cleanRepo = githubRepo.trim().replace(/\.git$/i, '');
  if (!cleanUser || !cleanRepo) return '';
  if (cleanUser.length > 100 || cleanRepo.length > 100) return '';
  if (cleanUser.includes('..') || cleanRepo.includes('..')) return '';
  if (!SAFE_GITHUB_SEGMENT_RE.test(cleanUser) || !SAFE_GITHUB_SEGMENT_RE.test(cleanRepo)) {
    return '';
  }
  return `https://cdn.jsdelivr.net/gh/${cleanUser}/${cleanRepo}@main/zailco-library.json`;
}

/**
 * Exports the current local library (poultry products + occasion/greeting templates)
 * into a clean, canonical zailco-library.json string guaranteed to be free of secrets.
 */
export async function exportZailcoLibraryPackJson(
  brand: BrandKit,
  options?: { version?: string }
): Promise<{ json: string; itemCount: number; version: string }> {
  const fallbackVersion = loadRemoteLibraryMeta()?.version || '2.1.0';
  const rawVersion = (options?.version ?? '').trim() || fallbackVersion;
  if (!/^\d+(?:\.\d+){0,2}$/.test(rawVersion)) {
    throw new Error('صيغة رقم الإصدار غير صالحة. استخدم صيغة مثل 2.1.0');
  }

  const library = await loadLibraryMessages();
  const seenIds = new Set<string>();
  const items = library
    .slice(0, REMOTE_PACK_MAX_ITEMS)
    .map((item, idx) => {
      const baseId = sanitizePlainText(item.id, 80) || `zailco-item-${idx + 1}`;
      let safeId = baseId;
      let suffix = 2;
      while (seenIds.has(safeId)) {
        safeId = `${baseId}-${suffix}`;
        suffix += 1;
      }
      seenIds.add(safeId);

      const tags = (Array.isArray(item.hashtags) ? item.hashtags : [])
        .map((tag) => sanitizePlainText(tag.replace(/^#+/, ''), 40))
        .filter(Boolean)
        .slice(0, 12);

      return {
        id: safeId,
        name: sanitizePlainText(item.title, 120),
        category: item.category,
        imageUrl: '',
        tags,
        caption: sanitizePlainText(item.coreText, 1200),
      };
    })
    .filter((entry) => Boolean(entry.name) && Boolean(entry.caption));

  const validHexOrFallback = (val: string, fallback: string) =>
    /^#[0-9A-Fa-f]{6}$/.test((val || '').trim()) ? val.trim() : fallback;

  const pack = {
    schema: 'zailco-library-v1',
    brand: sanitizePlainText(brand.companyName, 120) || DEFAULT_BRAND_KIT.companyName,
    version: rawVersion,
    updatedAt: new Date().toISOString().slice(0, 10),
    whatsapp: sanitizePlainText(brand.whatsapp, 30) || DEFAULT_BRAND_KIT.whatsapp,
    tollFree: sanitizePlainText(brand.tollFreeNumber, 30) || DEFAULT_BRAND_KIT.tollFreeNumber,
    social: {
      facebook: sanitizePlainText(brand.facebook, 60) || DEFAULT_BRAND_KIT.facebook,
      instagram: sanitizePlainText(brand.instagram, 60) || DEFAULT_BRAND_KIT.instagram,
    },
    theme: {
      primaryColor: validHexOrFallback(brand.primaryColor, DEFAULT_BRAND_KIT.primaryColor),
      secondaryColor: validHexOrFallback(brand.secondaryColor, DEFAULT_BRAND_KIT.secondaryColor),
      darkColor: validHexOrFallback(brand.darkColor, DEFAULT_BRAND_KIT.darkColor),
    },
    items,
  };

  const secretHit = detectForbiddenSecrets(pack);
  if (secretHit) {
    throw new Error(
      `تم إيقاف التصدير حمايةً لبياناتك: تم رصد محتوى حساس محتمل داخل المكتبة (${secretHit})`
    );
  }

  return {
    json: JSON.stringify(pack, null, 2),
    itemCount: items.length,
    version: rawVersion,
  };
}


export async function fetchAndValidateRemoteLibraryPack(
  remoteUrl: string
): Promise<ValidatedRemotePack> {
  const urlCheck = validateRemoteLibraryUrl(remoteUrl);
  if (!urlCheck.valid) {
    throw new Error(urlCheck.error || 'الرابط غير صالح.');
  }
  const isCustomRemote = Boolean(urlCheck.normalizedUrl);
  const targetUrl = urlCheck.normalizedUrl || '/zailco-library.json';

  if (typeof navigator !== 'undefined' && navigator.onLine === false && isCustomRemote) {
    throw new Error(
      'لا يوجد اتصال بالإنترنت حالياً. تستمر المكتبة المحلية والنسخة الاحتياطية بالعمل دون انقطاع.'
    );
  }

  let targetHost = '';
  if (isCustomRemote) {
    try {
      targetHost = new URL(targetUrl).hostname.toLowerCase();
    } catch {
      targetHost = '';
    }
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);

  let response: Response;
  try {
    response = await fetch(targetUrl, {
      method: 'GET',
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
  } catch (err) {
    window.clearTimeout(timeoutId);
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        'انتهت مهلة الاتصال بالخادم (12 ثانية). تظل المكتبة المحلية تعمل بشكل طبيعي.'
      );
    }
    throw new Error(
      'تعذر جلب الملف عن بُعد (تحقق من الاتصال بالإنترنت أو تفعيل CORS على الاستضافة أو استخدام رابط GitHub Pages / Raw). تظل المكتبة المحلية تعمل بأمان.'
    );
  } finally {
    window.clearTimeout(timeoutId);
  }

  const rawContentType = (response.headers.get('content-type') || '').trim();
  const mime = extractMimeType(rawContentType);
  const contentTypeLabel = rawContentType || 'غير محدد';

  // 1. Always reject non-OK error pages (include HTTP status + actual Content-Type)
  if (!response.ok) {
    throw new Error(
      `فشل جلب ملف المكتبة (HTTP ${response.status} · Content-Type: ${contentTypeLabel}). تأكد من أن الرابط مباشر ومتاح للعموم.`
    );
  }

  // 2. Always reject HTML / XHTML responses regardless of host
  if (isHtmlOrXhtmlMime(mime)) {
    throw new Error(
      `تم رفض الاستجابة لأنها صفحة ويب وليست ملف JSON (HTTP ${response.status} · Content-Type: ${contentTypeLabel}).`
    );
  }

  // 3. Accept application/json or application/*+json, or trusted raw hosts serving text/plain or octet-stream
  const isTrustedRawHost = TRUSTED_RAW_JSON_HOSTS.has(targetHost);
  const isRawJsonFallback =
    isTrustedRawHost && (mime === 'text/plain' || mime === 'application/octet-stream');

  if (!isJsonMime(mime) && !isRawJsonFallback) {
    throw new Error(
      `نوع المحتوى غير مسموح (HTTP ${response.status} · Content-Type: ${contentTypeLabel}). يُقبل application/json أو application/*+json فقط (أو text/plain / application/octet-stream من raw.githubusercontent.com و cdn.jsdelivr.net).`
    );
  }

  // Validate Content-Length before reading
  const lenHeader = response.headers.get('content-length');
  if (lenHeader) {
    const declaredBytes = Number(lenHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > REMOTE_PACK_MAX_BYTES) {
      throw new Error(
        `حجم ملف التحديث أكبر من الحد الآمن المسموح به (2 ميجابايت) (HTTP ${response.status} · Content-Type: ${contentTypeLabel}).`
      );
    }
  }

  let text = '';
  try {
    text = await response.text();
  } catch {
    throw new Error(
      `تعذرت قراءة محتوى الاستجابة من الرابط البعيد (HTTP ${response.status} · Content-Type: ${contentTypeLabel}).`
    );
  }

  const actualBytes = new TextEncoder().encode(text).length;
  if (actualBytes > REMOTE_PACK_MAX_BYTES) {
    throw new Error(
      `حجم ملف التحديث أكبر من الحد الآمن المسموح به (2 ميجابايت) (HTTP ${response.status} · Content-Type: ${contentTypeLabel}).`
    );
  }

  // Strip optional UTF-8 BOM and verify raw host fallback payloads actually start with { or [
  const trimmedText = text.replace(/^\uFEFF/, '').trim();
  if (isRawJsonFallback && !trimmedText.startsWith('{') && !trimmedText.startsWith('[')) {
    throw new Error(
      `محتوى الملف لا يبدأ ببنية JSON صالحة ({ أو [) (HTTP ${response.status} · Content-Type: ${contentTypeLabel}).`
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(trimmedText);
  } catch {
    throw new Error(
      `محتوى الرابط ليس بصيغة JSON صالحة (HTTP ${response.status} · Content-Type: ${contentTypeLabel}).`
    );
  }

  return normalizeIncomingPack(parsedJson, targetUrl, isCustomRemote);
}

export async function applyRemoteLibraryPack(
  pack: ValidatedRemotePack,
  options: { mode: RemoteSyncMode; forceApply?: boolean }
): Promise<{
  addedCount: number;
  updatedCount: number;
  totalImported: number;
  assetsCount: number;
  skippedSameVersion: boolean;
  sourceLabel: string;
}> {
  const sourceLabel = pack.isCustomRemote
    ? `الرابط البعيد (v${pack.version})`
    : `حزمة الزيلعي الرسمية (v${pack.version})`;

  if (pack.upToDate && !options.forceApply && options.mode === 'merge') {
    return {
      addedCount: 0,
      updatedCount: 0,
      totalImported: pack.items.length,
      assetsCount: 0,
      skippedSameVersion: true,
      sourceLabel,
    };
  }

  // Always preserve an automatic backup snapshot (library + brand settings) before modifying
  await saveLibraryBackupSnapshot(options.mode);

  // Merge openings & closings pools
  if (pack.openings || pack.closings) {
    const nextPools = loadLibraryPools();
    for (const rawCat of Object.keys(pack.openings || {})) {
      const mapped = mapRemoteCategory(rawCat) as StudioMode;
      const arr = Array.isArray(pack.openings?.[rawCat]) ? pack.openings![rawCat] : [];
      nextPools.openings[mapped] = Array.from(
        new Set([...(nextPools.openings[mapped] || []), ...arr])
      );
    }
    for (const rawCat of Object.keys(pack.closings || {})) {
      const mapped = mapRemoteCategory(rawCat) as StudioMode;
      const arr = Array.isArray(pack.closings?.[rawCat]) ? pack.closings![rawCat] : [];
      nextPools.closings[mapped] = Array.from(
        new Set([...(nextPools.closings[mapped] || []), ...arr])
      );
    }
    saveLibraryPools(nextPools);
  }

  // Merge design presets if supplied
  if (pack.designPresets && pack.designPresets.length > 0) {
    const existingPresets = loadDesignPresets();
    const mergedMap = new Map(existingPresets.map((p) => [p.id, p]));
    for (const preset of pack.designPresets) mergedMap.set(preset.id, preset);
    saveDesignPresets(Array.from(mergedMap.values()));
  }

  const activeRules = loadWordFilterRulesSync();
  const existing = await loadLibraryMessages();
  const existingMap = new Map(existing.map((m) => [m.id, m]));
  let addedCount = 0;
  let updatedCount = 0;

  if (options.mode === 'replace') {
    const nextList: LibraryMessageItem[] = pack.items.map((rawItem, idx) => {
      const prev = existingMap.get(rawItem.id);
      return sanitizeLibraryMessage(
        {
          ...rawItem,
          isFavorite: prev ? prev.isFavorite : false,
          createdAt: Date.now() - idx,
        },
        activeRules
      ).item;
    });

    try {
      localStorage.setItem(LIBRARY_REPLACED_FLAG_KEY, '1');
    } catch {
      // Ignore
    }

    const cleared = await idbClear(STORE_LIBRARY);
    if (cleared) {
      for (const item of nextList) {
        await idbPut(STORE_LIBRARY, item);
      }
    }
    try {
      localStorage.setItem(LIBRARY_FALLBACK_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore
    }
    addedCount = nextList.length;
  } else {
    try {
      localStorage.removeItem(LIBRARY_REPLACED_FLAG_KEY);
    } catch {
      // Ignore
    }
    for (const rawItem of pack.items) {
      const prev = existingMap.get(rawItem.id);
      const merged: LibraryMessageItem = sanitizeLibraryMessage(
        {
          ...rawItem,
          isFavorite: prev ? prev.isFavorite : false, // Never overwrite user favorites
          createdAt: prev ? prev.createdAt : Date.now(),
        },
        activeRules
      ).item;
      if (!prev) {
        addedCount += 1;
      } else if (prev.coreText !== merged.coreText || prev.title !== merged.title) {
        updatedCount += 1;
      }
      await saveLibraryMessage(merged);
    }
  }

  // Register only verified https:// image assets from the remote JSON pack
  let assetsCount = 0;
  for (const img of pack.imageAssets) {
    await saveAssetItem({
      id: img.id,
      kind: img.category === 'products' ? 'product' : 'background',
      name: img.name,
      dataUrl: img.imageUrl,
      createdAt: Date.now(),
    });
    assetsCount += 1;
  }

  const nextMeta: RemoteLibraryMeta = {
    url: pack.url,
    version: pack.version,
    schema: pack.schema,
    updatedAt: pack.updatedAt,
    brand: pack.brand,
    whatsapp: pack.whatsapp,
    syncedAt: Date.now(),
    itemCount: pack.items.length,
    mode: options.mode,
  };
  try {
    localStorage.setItem(REMOTE_SYNC_META_KEY, JSON.stringify(nextMeta));
    localStorage.setItem(LAST_SYNC_KEY, String(Date.now()));
  } catch {
    // Ignore
  }

  return {
    addedCount,
    updatedCount,
    totalImported: pack.items.length,
    assetsCount,
    skippedSameVersion: false,
    sourceLabel,
  };
}

export async function syncLibraryFromRemote(
  remoteUrl?: string,
  mode: RemoteSyncMode = 'merge'
): Promise<{
  addedCount: number;
  sourceLabel: string;
}> {
  const isCustomRemote = Boolean(remoteUrl && remoteUrl.trim());
  try {
    const pack = await fetchAndValidateRemoteLibraryPack(remoteUrl || '');
    if (pack.upToDate) {
      return {
        addedCount: 0,
        sourceLabel: `محدثة مسبقاً (v${pack.version})`,
      };
    }
    const res = await applyRemoteLibraryPack(pack, { mode });
    return {
      addedCount: res.addedCount,
      sourceLabel: res.sourceLabel,
    };
  } catch (err) {
    if (isCustomRemote) {
      throw err;
    }
    // Offline/local fallback to built-in demo pack so the app always keeps working
    const existing = await loadLibraryMessages();
    const existingMap = new Map(existing.map((m) => [m.id, m]));
    const activeRules = loadWordFilterRulesSync();
    let addedCount = 0;
    for (const rawItem of REMOTE_UPDATE_DEMO_PACK) {
      if (!rawItem?.id || !rawItem?.coreText) continue;
      const prev = existingMap.get(rawItem.id);
      const merged: LibraryMessageItem = sanitizeLibraryMessage(
        {
          ...rawItem,
          isFavorite: prev ? prev.isFavorite : false,
          createdAt: prev ? prev.createdAt : Date.now(),
        },
        activeRules
      ).item;
      if (!prev) addedCount += 1;
      await saveLibraryMessage(merged);
    }
    return {
      addedCount,
      sourceLabel: 'حزمة التحديث الموسمية المدمجة',
    };
  }
}

/* Assets Library (Uploaded & Generated Backgrounds/Products) */
export async function loadSavedAssets(): Promise<SavedAssetItem[]> {
  const rows = await idbGetAll<SavedAssetItem>(STORE_ASSETS);
  if (rows !== null) {
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  }
  try {
    const raw = localStorage.getItem(ASSETS_FALLBACK_KEY);
    return raw ? (JSON.parse(raw) as SavedAssetItem[]) : [];
  } catch {
    return [];
  }
}

export async function saveAssetItem(item: SavedAssetItem): Promise<void> {
  const ok = await idbPut(STORE_ASSETS, item);
  if (ok) return;
  try {
    const existing = await loadSavedAssets();
    localStorage.setItem(
      ASSETS_FALLBACK_KEY,
      JSON.stringify([item, ...existing.filter((a) => a.id !== item.id)].slice(0, 18))
    );
  } catch {
    // Ignore
  }
}

export async function deleteSavedAsset(id: string): Promise<void> {
  const ok = await idbDelete(STORE_ASSETS, id);
  if (ok) return;
  try {
    const existing = await loadSavedAssets();
    localStorage.setItem(
      ASSETS_FALLBACK_KEY,
      JSON.stringify(existing.filter((a) => a.id !== id))
    );
  } catch {
    // Ignore
  }
}

/* Custom Templates */
export async function loadCustomTemplates(): Promise<PosterTemplate[]> {
  const rows = await idbGetAll<PosterTemplate>(STORE_CUSTOM_TEMPLATES);
  if (rows !== null) return rows;
  try {
    const raw = localStorage.getItem(CUSTOM_TPL_FALLBACK_KEY);
    return raw ? (JSON.parse(raw) as PosterTemplate[]) : [];
  } catch {
    return [];
  }
}

export async function saveCustomTemplate(tpl: PosterTemplate): Promise<void> {
  const ok = await idbPut(STORE_CUSTOM_TEMPLATES, tpl);
  if (ok) return;
  try {
    const existing = await loadCustomTemplates();
    localStorage.setItem(
      CUSTOM_TPL_FALLBACK_KEY,
      JSON.stringify([tpl, ...existing.filter((t) => t.id !== tpl.id)])
    );
  } catch {
    // Ignore
  }
}

export async function deleteCustomTemplate(id: string): Promise<void> {
  const ok = await idbDelete(STORE_CUSTOM_TEMPLATES, id);
  if (ok) return;
  try {
    const existing = await loadCustomTemplates();
    localStorage.setItem(
      CUSTOM_TPL_FALLBACK_KEY,
      JSON.stringify(existing.filter((t) => t.id !== id))
    );
  } catch {
    // Ignore
  }
}

/* Pre-Event Preparation Rules */
export async function loadPreparationRules(
  defaultRules: PreparationRule[]
): Promise<PreparationRule[]> {
  const rows = await idbGetAll<PreparationRule>(STORE_PREP_RULES);
  if (rows !== null) {
    if (rows.length === 0) {
      for (const rule of defaultRules) {
        await idbPut(STORE_PREP_RULES, rule);
      }
      return defaultRules;
    }
    return rows;
  }
  try {
    const raw = localStorage.getItem(PREP_RULES_FALLBACK_KEY);
    if (!raw) {
      localStorage.setItem(PREP_RULES_FALLBACK_KEY, JSON.stringify(defaultRules));
      return defaultRules;
    }
    return JSON.parse(raw) as PreparationRule[];
  } catch {
    return defaultRules;
  }
}

export async function savePreparationRule(rule: PreparationRule): Promise<void> {
  const ok = await idbPut(STORE_PREP_RULES, rule);
  if (ok) return;
  try {
    const raw = localStorage.getItem(PREP_RULES_FALLBACK_KEY);
    const existing: PreparationRule[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(
      PREP_RULES_FALLBACK_KEY,
      JSON.stringify([rule, ...existing.filter((r) => r.id !== rule.id)])
    );
  } catch {
    // Ignore
  }
}

export async function deletePreparationRule(id: string): Promise<void> {
  const ok = await idbDelete(STORE_PREP_RULES, id);
  if (ok) return;
  try {
    const raw = localStorage.getItem(PREP_RULES_FALLBACK_KEY);
    const existing: PreparationRule[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(
      PREP_RULES_FALLBACK_KEY,
      JSON.stringify(existing.filter((r) => r.id !== id))
    );
  } catch {
    // Ignore
  }
}

/* Ready-to-Publish Draft Queue */
export async function loadReadyDrafts(): Promise<ReadyDraftItem[]> {
  const rows = await idbGetAll<ReadyDraftItem>(STORE_READY_DRAFTS);
  if (rows !== null) {
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  }
  try {
    const raw = localStorage.getItem(READY_DRAFTS_FALLBACK_KEY);
    if (!raw) return [];
    return (JSON.parse(raw) as ReadyDraftItem[]).sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export async function saveReadyDraft(draft: ReadyDraftItem): Promise<void> {
  const ok = await idbPut(STORE_READY_DRAFTS, draft);
  if (ok) return;
  try {
    const existing = await loadReadyDrafts();
    localStorage.setItem(
      READY_DRAFTS_FALLBACK_KEY,
      JSON.stringify([draft, ...existing.filter((d) => d.id !== draft.id)].slice(0, 40))
    );
  } catch {
    // Ignore
  }
}

export async function deleteReadyDraft(id: string): Promise<void> {
  const ok = await idbDelete(STORE_READY_DRAFTS, id);
  if (ok) return;
  try {
    const existing = await loadReadyDrafts();
    localStorage.setItem(
      READY_DRAFTS_FALLBACK_KEY,
      JSON.stringify(existing.filter((d) => d.id !== id))
    );
  } catch {
    // Ignore
  }
}

/* Word Filter Rules (Blocked / Replacement Words) */
export async function loadWordFilterRules(): Promise<WordFilterRule[]> {
  const rows = await idbGetAll<WordFilterRule>(STORE_WORD_FILTERS);
  if (rows !== null) {
    if (rows.length === 0) {
      const localSeed = loadWordFilterRulesSync();
      for (const rule of localSeed) {
        await idbPut(STORE_WORD_FILTERS, rule);
      }
      mirrorWordFilterRulesLocal(localSeed);
      return localSeed;
    }
    const mergedRows = ensureDefaultGuardRules(rows);
    if (mergedRows.length !== rows.length) {
      for (const rule of mergedRows) {
        await idbPut(STORE_WORD_FILTERS, rule);
      }
    }
    mirrorWordFilterRulesLocal(mergedRows);
    return mergedRows;
  }
  const syncRules = loadWordFilterRulesSync();
  mirrorWordFilterRulesLocal(syncRules);
  return syncRules;
}

export async function saveAllWordFilterRules(rules: WordFilterRule[]): Promise<void> {
  mirrorWordFilterRulesLocal(rules);
  const db = await openDatabase();
  if (!db) return;
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_WORD_FILTERS, 'readwrite');
      const store = tx.objectStore(STORE_WORD_FILTERS);
      store.clear();
      for (const r of rules) {
        store.put(r);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // LocalStorage mirror already persisted
  }
}

/* Product & Multi-Weight Catalog (IndexedDB + localStorage) */
export function loadProductCatalogSync(): CatalogProduct[] {
  const rules = loadWordFilterRulesSync();
  const sanitizeCatalog = (list: CatalogProduct[]) =>
    list.map((p) => sanitizeCatalogProduct(p, rules).product);
  try {
    const raw = localStorage.getItem(CATALOG_FALLBACK_KEY);
    if (!raw) return sanitizeCatalog(DEFAULT_PRODUCT_CATALOG);
    const parsed = JSON.parse(raw) as CatalogProduct[];
    return Array.isArray(parsed) && parsed.length > 0
      ? sanitizeCatalog(normalizeProductCatalog(parsed))
      : sanitizeCatalog(DEFAULT_PRODUCT_CATALOG);
  } catch {
    return sanitizeCatalog(DEFAULT_PRODUCT_CATALOG);
  }
}

export async function loadProductCatalog(): Promise<CatalogProduct[]> {
  const rules = loadWordFilterRulesSync();
  const sanitizeCatalog = (list: CatalogProduct[]) =>
    list.map((p) => sanitizeCatalogProduct(p, rules).product);
  const rows = await idbGetAll<CatalogProduct>(STORE_CATALOG);
  if (rows !== null) {
    if (rows.length === 0) {
      const localSeed = loadProductCatalogSync();
      for (const p of localSeed) {
        await idbPut(STORE_CATALOG, p);
      }
      try {
        localStorage.setItem(CATALOG_FALLBACK_KEY, JSON.stringify(localSeed));
      } catch {
        // Ignore
      }
      return localSeed;
    }
    const normalized = sanitizeCatalog(normalizeProductCatalog(rows));
    try {
      localStorage.setItem(CATALOG_FALLBACK_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore
    }
    return normalized;
  }
  return loadProductCatalogSync();
}

export async function saveAllProductCatalog(items: CatalogProduct[]): Promise<void> {
  try {
    localStorage.setItem(CATALOG_FALLBACK_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
  const db = await openDatabase();
  if (!db) return;
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CATALOG, 'readwrite');
      const store = tx.objectStore(STORE_CATALOG);
      store.clear();
      for (const item of items) {
        store.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback already persisted
  }
}

/* Optional Settings PIN Lock */
export function loadSettingsPin(): string {
  try {
    return localStorage.getItem(SETTINGS_PIN_KEY) || '';
  } catch {
    return '';
  }
}

export function saveSettingsPin(pin: string): void {
  try {
    const clean = pin.trim();
    if (!clean) {
      localStorage.removeItem(SETTINGS_PIN_KEY);
    } else {
      localStorage.setItem(SETTINGS_PIN_KEY, clean);
    }
  } catch {
    // Ignore
  }
}

/* Full JSON Backup & Restore */
export interface BackupPayload {
  version: 2 | 3 | 4;
  exportedAt: number;
  brandKit: BrandKit;
  currentDesign: PosterDesign | null;
  savedDesigns: SavedDesignItem[];
  library: LibraryMessageItem[];
  assets: SavedAssetItem[];
  customTemplates: PosterTemplate[];
  preparationRules?: PreparationRule[];
  readyDrafts?: ReadyDraftItem[];
  wordFilters?: WordFilterRule[];
  productCatalog?: CatalogProduct[];
}

export async function exportFullBackup(
  currentDesign: PosterDesign,
  brandKit: BrandKit
): Promise<string> {
  const [
    savedDesigns,
    library,
    assets,
    customTemplates,
    preparationRules,
    readyDrafts,
    wordFilters,
    productCatalog,
  ] = await Promise.all([
    loadSavedDesigns(),
    loadLibraryMessages(),
    loadSavedAssets(),
    loadCustomTemplates(),
    idbGetAll<PreparationRule>(STORE_PREP_RULES),
    loadReadyDrafts(),
    loadWordFilterRules(),
    loadProductCatalog(),
  ]);

  const payload: BackupPayload = {
    version: 4,
    exportedAt: Date.now(),
    brandKit,
    currentDesign,
    savedDesigns,
    library,
    assets,
    customTemplates,
    preparationRules: preparationRules || [],
    readyDrafts,
    wordFilters,
    productCatalog,
  };
  return JSON.stringify(payload, null, 2);
}

export async function importFullBackup(jsonText: string): Promise<{
  brandKit?: BrandKit;
  currentDesign?: PosterDesign;
  importedCount: number;
}> {
  const parsed = JSON.parse(jsonText) as Partial<BackupPayload>;
  if (parsed.brandKit) saveBrandKit(parsed.brandKit);
  if (parsed.currentDesign) saveCurrentDesign(parsed.currentDesign);

  let importedCount = 0;
  if (Array.isArray(parsed.savedDesigns)) {
    for (const item of parsed.savedDesigns) {
      if (item?.id && item?.design) {
        await saveDesignItem(item);
        importedCount += 1;
      }
    }
  }
  if (Array.isArray(parsed.library)) {
    for (const msg of parsed.library) {
      if (msg?.id && msg?.coreText) {
        await saveLibraryMessage(msg);
      }
    }
  }
  if (Array.isArray(parsed.assets)) {
    for (const asset of parsed.assets) {
      if (asset?.id && asset?.dataUrl) {
        await saveAssetItem(asset);
      }
    }
  }
  if (Array.isArray(parsed.customTemplates)) {
    for (const tpl of parsed.customTemplates) {
      if (tpl?.id && tpl?.design) {
        await saveCustomTemplate(tpl);
      }
    }
  }
  if (Array.isArray(parsed.preparationRules)) {
    for (const rule of parsed.preparationRules) {
      if (rule?.id && rule?.title) {
        await savePreparationRule(rule);
      }
    }
  }
  if (Array.isArray(parsed.readyDrafts)) {
    for (const draft of parsed.readyDrafts) {
      if (draft?.id && draft?.socialCaption) {
        await saveReadyDraft(draft);
      }
    }
  }
  if (Array.isArray(parsed.wordFilters)) {
    await saveAllWordFilterRules(parsed.wordFilters);
  }
  if (Array.isArray(parsed.productCatalog) && parsed.productCatalog.length > 0) {
    await saveAllProductCatalog(parsed.productCatalog);
  }

  return {
    brandKit: parsed.brandKit,
    currentDesign: parsed.currentDesign ?? undefined,
    importedCount,
  };
}
