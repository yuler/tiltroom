import { createCipheriv, pbkdf2Sync, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadEnv, type Plugin } from "vite";

const VIRTUAL_MODULE_ID = "virtual:level-vault";
const RESOLVED_VIRTUAL_ID = `\0${VIRTUAL_MODULE_ID}`;
const DEFAULT_ITERATIONS = 210_000;
const WEB_FREE_LEVEL_COUNT = 20;

export interface EncryptedVaultPayload {
  enabled: true;
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

export interface DisabledVaultPayload {
  enabled: false;
}

export type LevelVaultPayload = EncryptedVaultPayload | DisabledVaultPayload;

export function encryptLevelsPayload(
  levels: unknown,
  password: string,
  iterations = DEFAULT_ITERATIONS,
): EncryptedVaultPayload {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = pbkdf2Sync(password, salt, iterations, 32, "sha256");
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const plaintext = Buffer.from(JSON.stringify(levels), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();

  return {
    enabled: true,
    iterations,
    salt: salt.toString("base64"),
    iv: iv.toString("base64"),
    ciphertext: Buffer.concat([encrypted, tag]).toString("base64"),
  };
}

function loadLockedLevels(webRoot: string): unknown[] {
  const levelsDir = resolve(webRoot, "..", "levels");
  const chapters = JSON.parse(
    readFileSync(resolve(levelsDir, "chapters.json"), "utf8"),
  ) as Array<{ file: string }>;

  const locked: Array<{ id: number }> = [];
  for (const ch of chapters) {
    const items = JSON.parse(
      readFileSync(resolve(levelsDir, ch.file), "utf8"),
    ) as Array<{ id: number }>;
    for (const lv of items) {
      if (lv.id > WEB_FREE_LEVEL_COUNT) {
        locked.push(lv);
      }
    }
  }
  locked.sort((a, b) => a.id - b.id);
  return locked;
}

export function levelVaultPlugin(): Plugin {
  let webRoot = process.cwd();
  let mode = "development";

  return {
    name: "tiltroom-level-vault",
    configResolved(config) {
      webRoot = config.root;
      mode = config.mode;
    },
    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_ID;
      }
      return undefined;
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_ID) return undefined;

      const repoRoot = resolve(webRoot, "..");
      const env = loadEnv(mode, repoRoot, "");
      const password = (
        process.env.WEB_UNLOCK_PASSWORD ??
        env.WEB_UNLOCK_PASSWORD ??
        ""
      ).trim();

      if (!password) {
        return "export const LEVEL_VAULT = { enabled: false };\n";
      }

      const lockedLevels = loadLockedLevels(webRoot);
      const payload = encryptLevelsPayload(lockedLevels, password);
      return `export const LEVEL_VAULT = ${JSON.stringify(payload)};\n`;
    },
  };
}
