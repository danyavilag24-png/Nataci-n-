// Security utilities: salted PBKDF2-SHA256 password hashing (150k iterations),
// strong password policy, URL/image sanitization, brand sanitization,
// progressive brute-force rate limiting, and session inactivity timeout checks.

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);

const MAX_LOGO_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
export const PBKDF2_ITERATIONS = 150_000;
export const LEGACY_PBKDF2_ITERATIONS = 100_000;
export const SESSION_IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes inactivity auto-lock
const THROTTLE_STORAGE_KEY = 'swimcontrol_login_guard_v1';

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export function generateSaltHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function hashPasswordWithSalt(
  password: string,
  providedSalt?: string,
  iterations = PBKDF2_ITERATIONS
): Promise<{ hash: string; salt: string; iterations: number }> {
  const salt = providedSalt || generateSaltHex(16);
  const enc = new TextEncoder();
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const saltBytes = hexToBytes(salt);
  const derivedBits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return {
    hash: bytesToHex(new Uint8Array(derivedBits)),
    salt,
    iterations,
  };
}

export async function verifyPasswordHash(
  password: string,
  expectedHash: string,
  salt: string,
  iterations?: number
): Promise<boolean> {
  if (!expectedHash || !salt) return false;
  const effectiveIterations = iterations || LEGACY_PBKDF2_ITERATIONS;
  const { hash } = await hashPasswordWithSalt(password, salt, effectiveIterations);
  return constantTimeEqual(hash, expectedHash);
}

export function validatePasswordStrength(password: string): {
  valid: boolean;
  reason?: string;
} {
  const trimmed = password.trim();
  if (trimmed.length < 10) {
    return { valid: false, reason: 'La contraseña debe tener al menos 10 caracteres.' };
  }
  if (!/[A-Z]/.test(trimmed)) {
    return { valid: false, reason: 'Incluye al menos una letra mayúscula.' };
  }
  if (!/[a-z]/.test(trimmed)) {
    return { valid: false, reason: 'Incluye al menos una letra minúscula.' };
  }
  if (!/[0-9]/.test(trimmed)) {
    return { valid: false, reason: 'Incluye al menos un número.' };
  }
  if (!/[^A-Za-z0-9]/.test(trimmed)) {
    return { valid: false, reason: 'Incluye al menos un símbolo especial (ej. ! @ # $).' };
  }
  return { valid: true };
}

export function sanitizeLogoUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Reject control characters and whitespace tricks
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return null;

  // Allow safe root-relative app asset paths (e.g. /logo-swimcontrol.svg), block protocol-relative //
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    if (trimmed.includes('..')) return null;
    return trimmed;
  }

  // Allow safe base64 raster data URIs only (explicitly exclude SVG/HTML data URIs to prevent script execution)
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  // Allow strict https:// URLs only
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }

  return null;
}

export function validateImageFile(
  file: File,
  maxBytes = MAX_LOGO_FILE_BYTES
): { valid: boolean; error?: string } {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
    return {
      valid: false,
      error: 'Formato no permitido. Usa una imagen PNG, JPG, WEBP o GIF.',
    };
  }
  if (file.size > maxBytes) {
    const mb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    return {
      valid: false,
      error: `La imagen supera el límite de ${mb} MB. Elige un archivo más ligero.`,
    };
  }
  return { valid: true };
}

export function compressImageFileToDataUrl(
  file: File,
  maxSize = 256,
  options?: { maxBytes?: number; mimeType?: 'image/png' | 'image/jpeg'; quality?: number }
): Promise<string> {
  return new Promise((resolve, reject) => {
    const check = validateImageFile(file, options?.maxBytes ?? MAX_LOGO_FILE_BYTES);
    if (!check.valid) {
      reject(new Error(check.error || 'Archivo de imagen no válido.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
      img.onload = () => {
        try {
          const scale = Math.min(1, maxSize / Math.max(img.width || 1, img.height || 1));
          const targetW = Math.max(1, Math.round(img.width * scale));
          const targetH = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.clearRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const mime = options?.mimeType || 'image/png';
          const output =
            mime === 'image/jpeg'
              ? canvas.toDataURL('image/jpeg', options?.quality ?? 0.85)
              : canvas.toDataURL('image/png');
          resolve(output);
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function sanitizeBrandName(input: string, fallback = 'SWIMCONTROL'): string {
  const cleaned = input.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, 48);
  return cleaned || fallback;
}

export function escapeSqlString(value: string): string {
  return String(value)
    .replace(/\0/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "''")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\x1a/g, '\\Z');
}

export function isSessionExpired(
  lastActivityMs: number,
  now = Date.now(),
  timeoutMs = SESSION_IDLE_TIMEOUT_MS
): boolean {
  return now - lastActivityMs >= timeoutMs;
}

// Progressive login brute-force throttle (5 failed attempts -> 30s, 60s, 120s, max 300s lockout)
export interface ThrottleEntry {
  failures: number;
  lockedUntil: number;
  lockoutCount?: number;
}

const MAX_FAILED_ATTEMPTS = 5;
const BASE_LOCKOUT_DURATION_MS = 30_000;
const MAX_LOCKOUT_DURATION_MS = 300_000;

export function loadThrottleStore(): Map<string, ThrottleEntry> {
  const map = new Map<string, ThrottleEntry>();
  try {
    if (typeof sessionStorage === 'undefined') return map;
    const raw = sessionStorage.getItem(THROTTLE_STORAGE_KEY);
    if (!raw) return map;
    const parsed = JSON.parse(raw) as Record<string, ThrottleEntry>;
    Object.entries(parsed).forEach(([k, v]) => {
      if (v && typeof v.failures === 'number' && typeof v.lockedUntil === 'number') {
        map.set(k, v);
      }
    });
  } catch {
    // Ignore storage read errors
  }
  return map;
}

export function saveThrottleStore(store: Map<string, ThrottleEntry>): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    const obj: Record<string, ThrottleEntry> = {};
    store.forEach((v, k) => {
      obj[k] = v;
    });
    sessionStorage.setItem(THROTTLE_STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // Ignore storage write errors
  }
}

export function checkLoginThrottle(
  store: Map<string, ThrottleEntry>,
  username: string,
  now = Date.now()
): { allowed: boolean; retryAfterSec: number } {
  const key = username.trim().toLowerCase();
  const entry = store.get(key);
  if (!entry) return { allowed: true, retryAfterSec: 0 };
  if (entry.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.lockedUntil - now) / 1000),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordLoginFailure(
  store: Map<string, ThrottleEntry>,
  username: string,
  now = Date.now()
): { locked: boolean; remainingAttempts: number; retryAfterSec: number } {
  const key = username.trim().toLowerCase();
  const prev = store.get(key) || { failures: 0, lockedUntil: 0, lockoutCount: 0 };
  const wasExpiredLock = prev.lockedUntil > 0 && prev.lockedUntil <= now;
  const failures = wasExpiredLock ? 1 : prev.failures + 1;
  const prevLockouts = prev.lockoutCount || 0;

  if (failures >= MAX_FAILED_ATTEMPTS) {
    const nextLockouts = prevLockouts + 1;
    const durationMs = Math.min(
      BASE_LOCKOUT_DURATION_MS * Math.pow(2, nextLockouts - 1),
      MAX_LOCKOUT_DURATION_MS
    );
    const lockedUntil = now + durationMs;
    store.set(key, { failures, lockedUntil, lockoutCount: nextLockouts });
    saveThrottleStore(store);
    return { locked: true, remainingAttempts: 0, retryAfterSec: Math.ceil(durationMs / 1000) };
  }

  store.set(key, { failures, lockedUntil: 0, lockoutCount: prevLockouts });
  saveThrottleStore(store);
  return {
    locked: false,
    remainingAttempts: MAX_FAILED_ATTEMPTS - failures,
    retryAfterSec: 0,
  };
}

export function clearLoginFailures(store: Map<string, ThrottleEntry>, username: string): void {
  store.delete(username.trim().toLowerCase());
  saveThrottleStore(store);
}

// ====================================================================
// RBAC Helpers: Super Usuario (superadmin) vs Administrador (admin)
// ====================================================================

export function isSuperAdminRole(role?: string | null): boolean {
  return role === 'superadmin';
}

export function isAdminRole(role?: string | null): boolean {
  return role === 'superadmin' || role === 'admin';
}

export function canManageOtherPasswords(role?: string | null): boolean {
  return role === 'superadmin';
}

export function canUpdateTargetPassword(
  actor: { username: string; role: string } | null | undefined,
  targetUsername: string
): boolean {
  if (!actor || !targetUsername) return false;
  if (actor.role === 'superadmin') return true;
  if (actor.role === 'admin') {
    return actor.username.trim().toLowerCase() === targetUsername.trim().toLowerCase();
  }
  return false;
}

/**
 * Safely upgrades stored user lists:
 * 1) Promotes legacy `admin` (role: 'admin') to `superadmin` while preserving any custom password hash.
 * 2) Injects newly added seed accounts (e.g. `admin1`) when missing from older localStorage snapshots.
 */
export function syncAndMigrateSeedUsers<
  T extends { username: string; name: string; role: string }
>(storedUsers: T[], seedUsers: T[]): { users: T[]; changed: boolean } {
  let changed = false;

  const upgraded = storedUsers.map((u) => {
    if (u.username.toLowerCase() === 'admin' && u.role !== 'superadmin') {
      changed = true;
      return {
        ...u,
        role: 'superadmin',
        name: u.name === 'Administrador General' ? 'Super Usuario' : u.name,
      };
    }
    return u;
  });

  const existingSet = new Set(upgraded.map((u) => u.username.toLowerCase()));
  const missingSeeds = seedUsers.filter((seed) => !existingSet.has(seed.username.toLowerCase()));

  if (missingSeeds.length === 0) {
    return { users: upgraded, changed };
  }

  changed = true;
  const merged = [...upgraded];
  // Insert missing admin accounts right after `admin` for tidy display ordering
  missingSeeds.forEach((seed) => {
    if (seed.role === 'admin') {
      const superIdx = merged.findIndex((u) => u.username.toLowerCase() === 'admin');
      if (superIdx >= 0) {
        merged.splice(superIdx + 1, 0, seed);
        return;
      }
    }
    merged.push(seed);
  });

  return { users: merged, changed };
}
