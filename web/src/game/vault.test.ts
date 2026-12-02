import { describe, expect, it } from "vitest";
import { encryptLevelsPayload } from "../../vite-level-vault";
import { FREE_LEVELS } from "./levels";
import {
  decryptVaultWithPassword,
  decryptVaultWithRawKey,
  isVaultEnabled,
} from "./vault";

describe("web level vault build-time encryption & Web Crypto decryption", () => {
  it("encrypts and decrypts levels with the right password and rejects wrong passwords", async () => {
    const sample = FREE_LEVELS.slice(0, 2);
    const payload = encryptLevelsPayload(sample, "secret-pass-42", 10_000);

    expect(isVaultEnabled(payload)).toBe(true);
    expect(JSON.stringify(payload)).not.toContain("secret-pass-42");
    expect(JSON.stringify(payload)).not.toContain(sample[0].name);

    const wrong = await decryptVaultWithPassword("wrong-pass", payload);
    expect(wrong.ok).toBe(false);

    const right = await decryptVaultWithPassword("secret-pass-42", payload);
    expect(right.ok).toBe(true);
    if (!right.ok) return;
    expect(right.levels).toEqual(sample);

    const fromRawKey = await decryptVaultWithRawKey(right.rawKeyBase64, payload);
    expect(fromRawKey).toEqual(sample);
  });

  it("returns ok:false when vault is disabled", async () => {
    expect(isVaultEnabled({ enabled: false })).toBe(false);
    const res = await decryptVaultWithPassword("anything", { enabled: false });
    expect(res.ok).toBe(false);
  });
});
