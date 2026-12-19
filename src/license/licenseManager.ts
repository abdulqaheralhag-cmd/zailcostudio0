import { Device } from '@capacitor/device';

/**
 * معرّف التطبيق الموحّد (غيّره لكل تطبيق جديد قبل البناء)
 */
export const APP_CODE = 'HESABATI';

/**
 * المفتاح السري الموحّد لتوقيع مفاتيح التفعيل دون إنترنت
 */
export const SECRET_KEY = 'MySuperSecretFactoryKey2026_abdulqaher';

/**
 * مدة السماح المجانية قبل طلب كود التفعيل (سنة كاملة)
 */
export const GRACE_PERIOD_DAYS = 365;

/**
 * بيانات التواصل الرسمية مع المطور
 */
export const DEVELOPER_CONTACT = {
  primaryWhatsApp: '967734971701',
  secondaryWhatsApp: '96772812122',
  smsPhone: '967734971701',
  email: 'abdulqaheralhag@gmail.com',
} as const;

const STORAGE_KEYS = {
  firstInstallDate: 'first_install_date',
  lastSeenDate: 'last_seen_date',
  deviceIdFallback: 'unified_license_device_id',
  licenseKey: 'unified_license_key',
} as const;

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const CLOCK_ROLLBACK_TOLERANCE_MS = 60 * 60 * 1000; // 1 hour tolerance for minor DST/NTP shifts

export type LicenseStatusReason =
  | 'trial'
  | 'licensed'
  | 'trial_expired'
  | 'license_expired'
  | 'clock_tampered';

export interface LicenseStatus {
  allowed: boolean;
  reason: LicenseStatusReason;
  appCode: string;
  deviceId: string;
  qrPayload: string;
  firstInstallDate: string; // YYYYMMDD
  lastSeenDate: string; // YYYYMMDD
  daysRemaining: number;
  licenseKey: string | null;
  expiryDate: string | null; // YYYYMMDD
}

export interface LicenseVerificationResult {
  valid: boolean;
  normalizedKey?: string;
  expiryDate?: string;
  error?: string;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function getLocalYYYYMMDD(date: Date = new Date()): string {
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}`;
}

export function formatYYYYMMDD(value: string | null | undefined): string {
  if (!value || !/^\d{8}$/.test(value)) return '—';
  return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
}

function isValidCalendarYYYYMMDD(value: string): boolean {
  if (!/^\d{8}$/.test(value)) return false;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(4, 6));
  const day = Number(value.slice(6, 8));
  if (year < 2024 || year > 2199 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const dt = new Date(year, month - 1, day);
  return dt.getFullYear() === year && dt.getMonth() === month - 1 && dt.getDate() === day;
}

function safeReadStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Pure-JS SHA-256 fallback so license verification works 100% offline
 * even in non-HTTPS WebViews or browsers where crypto.subtle is unavailable.
 */
function sha256FallbackHex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((val) => val.toString(16).padStart(8, '0'))
    .join('')
    .toUpperCase();
}

export async function sha256HexUpper(input: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const encoded = new TextEncoder().encode(input);
      const digest = await crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
    }
  } catch {
    // Fallback below
  }
  return sha256FallbackHex(input);
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function generateBrowserDeviceId(): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()
      : Math.random().toString(36).slice(2, 14).toUpperCase().padEnd(12, '0');
  return `WEB-${randomPart}`;
}

export async function getDeviceId(): Promise<string> {
  try {
    const info = await Device.getId();
    const rawId = info?.identifier?.trim();
    if (rawId && rawId.length >= 4) {
      return rawId.toUpperCase();
    }
  } catch {
    // Browser or unsupported runtime — fall back to stable persisted local ID
  }

  const saved = safeReadStorage(STORAGE_KEYS.deviceIdFallback);
  if (saved && saved.trim().length >= 4) {
    return saved.trim().toUpperCase();
  }

  const generated = generateBrowserDeviceId();
  safeWriteStorage(STORAGE_KEYS.deviceIdFallback, generated);
  return generated;
}

export function buildQrPayload(deviceId: string): string {
  return JSON.stringify({
    app: APP_CODE,
    deviceId,
  });
}

export async function computeLicenseSignature(
  deviceId: string,
  expiryYYYYMMDD: string
): Promise<string> {
  const payload = `${APP_CODE}|${deviceId.trim().toUpperCase()}|${expiryYYYYMMDD}|${SECRET_KEY}`;
  const fullHash = await sha256HexUpper(payload);
  return fullHash.slice(0, 12);
}

interface StoredDateRecord {
  ms: number;
  ymd: string;
}

function readDateRecord(key: string): StoredDateRecord | null {
  const raw = safeReadStorage(key);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredDateRecord>;
    if (typeof parsed.ms === 'number' && Number.isFinite(parsed.ms) && typeof parsed.ymd === 'string' && /^\d{8}$/.test(parsed.ymd)) {
      return { ms: parsed.ms, ymd: parsed.ymd };
    }
  } catch {
    // Legacy plain ISO or YYYYMMDD format
  }
  if (/^\d{8}$/.test(raw)) {
    const dt = new Date(Number(raw.slice(0, 4)), Number(raw.slice(4, 6)) - 1, Number(raw.slice(6, 8)));
    return { ms: dt.getTime(), ymd: raw };
  }
  const parsedMs = Date.parse(raw);
  if (Number.isFinite(parsedMs)) {
    return { ms: parsedMs, ymd: getLocalYYYYMMDD(new Date(parsedMs)) };
  }
  return null;
}

function writeDateRecord(key: string, ms: number): StoredDateRecord {
  const record: StoredDateRecord = {
    ms,
    ymd: getLocalYYYYMMDD(new Date(ms)),
  };
  safeWriteStorage(key, JSON.stringify(record));
  return record;
}

export async function verifyLicenseKey(
  rawKey: string,
  deviceId: string,
  todayYYYYMMDD: string = getLocalYYYYMMDD()
): Promise<LicenseVerificationResult> {
  const normalized = rawKey.trim().toUpperCase().replace(/\s+/g, '');
  const match = normalized.match(/^(\d{8})-([A-F0-9]{12})$/);
  if (!match) {
    return {
      valid: false,
      error: 'صيغة مفتاح التفعيل غير صحيحة. الصيغة المطلوبة: YYYYMMDD-SIGNATURE12',
    };
  }

  const expiryDate = match[1];
  const providedSignature = match[2];

  if (!isValidCalendarYYYYMMDD(expiryDate)) {
    return {
      valid: false,
      error: 'تاريخ الانتهاء المضمّن في مفتاح التفعيل غير صالح.',
    };
  }

  const expectedSignature = await computeLicenseSignature(deviceId, expiryDate);
  if (!timingSafeEqual(providedSignature, expectedSignature)) {
    return {
      valid: false,
      error: 'مفتاح التفعيل غير مطابق لمعرّف هذا الجهاز أو لهذا التطبيق.',
    };
  }

  if (expiryDate < todayYYYYMMDD) {
    return {
      valid: false,
      expiryDate,
      error: `انتهت صلاحية مفتاح التفعيل بتاريخ ${formatYYYYMMDD(expiryDate)}.`,
    };
  }

  return {
    valid: true,
    normalizedKey: `${expiryDate}-${providedSignature}`,
    expiryDate,
  };
}

export async function evaluateLicenseStatus(): Promise<LicenseStatus> {
  const now = new Date();
  const nowMs = now.getTime();
  const todayYMD = getLocalYYYYMMDD(now);
  const deviceId = await getDeviceId();
  const qrPayload = buildQrPayload(deviceId);

  let firstInstall = readDateRecord(STORAGE_KEYS.firstInstallDate);
  if (!firstInstall) {
    firstInstall = writeDateRecord(STORAGE_KEYS.firstInstallDate, nowMs);
  }

  let lastSeen = readDateRecord(STORAGE_KEYS.lastSeenDate);
  if (!lastSeen) {
    lastSeen = writeDateRecord(STORAGE_KEYS.lastSeenDate, nowMs);
  }

  const savedKey = safeReadStorage(STORAGE_KEYS.licenseKey);

  // 1. Clock rollback protection
  const isClockRolledBack =
    todayYMD < lastSeen.ymd || nowMs < lastSeen.ms - CLOCK_ROLLBACK_TOLERANCE_MS;

  if (isClockRolledBack) {
    return {
      allowed: false,
      reason: 'clock_tampered',
      appCode: APP_CODE,
      deviceId,
      qrPayload,
      firstInstallDate: firstInstall.ymd,
      lastSeenDate: lastSeen.ymd,
      daysRemaining: 0,
      licenseKey: savedKey,
      expiryDate: savedKey && /^\d{8}-/.test(savedKey) ? savedKey.slice(0, 8) : null,
    };
  }

  // Advance last_seen_date forward only when clock moves forward normally
  if (nowMs > lastSeen.ms || todayYMD > lastSeen.ymd) {
    lastSeen = writeDateRecord(STORAGE_KEYS.lastSeenDate, nowMs);
  }

  // 2. Check saved unified license key first
  if (savedKey) {
    const check = await verifyLicenseKey(savedKey, deviceId, todayYMD);
    if (check.valid && check.expiryDate) {
      const expDt = new Date(
        Number(check.expiryDate.slice(0, 4)),
        Number(check.expiryDate.slice(4, 6)) - 1,
        Number(check.expiryDate.slice(6, 8)),
        23,
        59,
        59
      );
      const remaining = Math.max(0, Math.ceil((expDt.getTime() - nowMs) / MS_PER_DAY));
      return {
        allowed: true,
        reason: 'licensed',
        appCode: APP_CODE,
        deviceId,
        qrPayload,
        firstInstallDate: firstInstall.ymd,
        lastSeenDate: lastSeen.ymd,
        daysRemaining: remaining,
        licenseKey: check.normalizedKey || savedKey,
        expiryDate: check.expiryDate,
      };
    }

    return {
      allowed: false,
      reason: 'license_expired',
      appCode: APP_CODE,
      deviceId,
      qrPayload,
      firstInstallDate: firstInstall.ymd,
      lastSeenDate: lastSeen.ymd,
      daysRemaining: 0,
      licenseKey: savedKey,
      expiryDate: check.expiryDate || null,
    };
  }

  // 3. Full 365-day grace period check from first_install_date
  const elapsedDays = Math.floor(Math.max(0, nowMs - firstInstall.ms) / MS_PER_DAY);
  const daysRemaining = Math.max(0, GRACE_PERIOD_DAYS - elapsedDays);

  if (daysRemaining > 0) {
    return {
      allowed: true,
      reason: 'trial',
      appCode: APP_CODE,
      deviceId,
      qrPayload,
      firstInstallDate: firstInstall.ymd,
      lastSeenDate: lastSeen.ymd,
      daysRemaining,
      licenseKey: null,
      expiryDate: null,
    };
  }

  return {
    allowed: false,
    reason: 'trial_expired',
    appCode: APP_CODE,
    deviceId,
    qrPayload,
    firstInstallDate: firstInstall.ymd,
    lastSeenDate: lastSeen.ymd,
    daysRemaining: 0,
    licenseKey: null,
    expiryDate: null,
  };
}

export async function activateWithLicenseKey(
  rawKey: string
): Promise<{ ok: boolean; status?: LicenseStatus; error?: string }> {
  const deviceId = await getDeviceId();
  const nowMs = Date.now();
  const todayYMD = getLocalYYYYMMDD(new Date(nowMs));

  const verification = await verifyLicenseKey(rawKey, deviceId, todayYMD);
  if (!verification.valid || !verification.normalizedKey) {
    return {
      ok: false,
      error: verification.error || 'تعذر التحقق من مفتاح التفعيل.',
    };
  }

  safeWriteStorage(STORAGE_KEYS.licenseKey, verification.normalizedKey);
  writeDateRecord(STORAGE_KEYS.lastSeenDate, nowMs);

  const status = await evaluateLicenseStatus();
  return { ok: true, status };
}

export function buildActivationRequestMessage(status: LicenseStatus): string {
  const reasonLabel =
    status.reason === 'clock_tampered'
      ? 'تم إيقاف التطبيق بسبب تعديل تاريخ الجهاز'
      : status.reason === 'license_expired'
        ? `انتهت صلاحية التفعيل السابق (${formatYYYYMMDD(status.expiryDate)})`
        : 'انتهت فترة السماح السنوية (365 يوماً)';

  return [
    'طلب تفعيل ترخيص التطبيق',
    `التطبيق: ${status.appCode}`,
    `معرّف الجهاز: ${status.deviceId}`,
    `السبب: ${reasonLabel}`,
    `تاريخ أول تثبيت: ${formatYYYYMMDD(status.firstInstallDate)}`,
    'أرجو تزويدي بمفتاح التفعيل الرسمي.',
  ].join('\n');
}
