import { LEVEL_VAULT, type LevelVaultPayload } from "virtual:level-vault";
import type { LevelSpec } from "./levels";

const VAULT_STORAGE_KEY = "tiltroom:web:vault:v1";

interface CachedVaultKey {
  salt: string;
  rawKey: string;
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function isValidLevelSpecArray(value: unknown): value is LevelSpec[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as LevelSpec).id === "number" &&
        Array.isArray((item as LevelSpec).grid),
    )
  );
}

export function isVaultEnabled(vault: LevelVaultPayload = LEVEL_VAULT): boolean {
  return vault.enabled;
}

export async function decryptVaultWithPassword(
  password: string,
  vault: LevelVaultPayload = LEVEL_VAULT,
): Promise<{ ok: true; levels: LevelSpec[]; rawKeyBase64: string; salt: string } | { ok: false }> {
  const trimmed = password.trim();
  if (!vault.enabled || !trimmed || !globalThis.crypto?.subtle) {
    return { ok: false };
  }

  try {
    const subtle = globalThis.crypto.subtle;
    const enc = new TextEncoder();
    const baseKey = await subtle.importKey(
      "raw",
      enc.encode(trimmed),
      "PBKDF2",
      false,
      ["deriveKey"],
    );
    const aesKey = await subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: base64ToBytes(vault.salt),
        iterations: vault.iterations,
        hash: "SHA-256",
      },
      baseKey,
      { name: "AES-GCM", length: 256 },
      true,
      ["decrypt"],
    );

    const plainBuf = await subtle.decrypt(
      { name: "AES-GCM", iv: base64ToBytes(vault.iv) },
      aesKey,
      base64ToBytes(vault.ciphertext),
    );
    const parsed = JSON.parse(new TextDecoder().decode(plainBuf)) as unknown;
    if (!isValidLevelSpecArray(parsed)) {
      return { ok: false };
    }

    const rawKey = new Uint8Array(await subtle.exportKey("raw", aesKey));
    return {
      ok: true,
      levels: parsed,
      rawKeyBase64: bytesToBase64(rawKey),
      salt: vault.salt,
    };
  } catch {
    return { ok: false };
  }
}

export async function decryptVaultWithRawKey(
  rawKeyBase64: string,
  vault: LevelVaultPayload = LEVEL_VAULT,
): Promise<LevelSpec[] | null> {
  if (!vault.enabled || !rawKeyBase64 || !globalThis.crypto?.subtle) {
    return null;
  }

  try {
    const subtle = globalThis.crypto.subtle;
    const aesKey = await subtle.importKey(
      "raw",
      base64ToBytes(rawKeyBase64),
      { name: "AES-GCM" },
      false,
      ["decrypt"],
    );
    const plainBuf = await subtle.decrypt(
      { name: "AES-GCM", iv: base64ToBytes(vault.iv) },
      aesKey,
      base64ToBytes(vault.ciphertext),
    );
    const parsed = JSON.parse(new TextDecoder().decode(plainBuf)) as unknown;
    return isValidLevelSpecArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveCachedVaultKey(salt: string, rawKeyBase64: string): void {
  try {
    const payload: CachedVaultKey = { salt, rawKey: rawKeyBase64 };
    window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function clearCachedVaultKey(): void {
  try {
    window.localStorage.removeItem(VAULT_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export async function loadCachedVaultLevels(
  vault: LevelVaultPayload = LEVEL_VAULT,
): Promise<LevelSpec[] | null> {
  if (!vault.enabled) return null;
  try {
    const raw = window.localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedVaultKey>;
    if (
      typeof parsed.salt !== "string" ||
      typeof parsed.rawKey !== "string" ||
      parsed.salt !== vault.salt
    ) {
      clearCachedVaultKey();
      return null;
    }
    const levels = await decryptVaultWithRawKey(parsed.rawKey, vault);
    if (!levels) {
      clearCachedVaultKey();
      return null;
    }
    return levels;
  } catch {
    clearCachedVaultKey();
    return null;
  }
}
