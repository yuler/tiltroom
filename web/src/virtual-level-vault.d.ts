declare module "virtual:level-vault" {
  export interface EncryptedVaultPayload {
    readonly enabled: true;
    readonly iterations: number;
    readonly salt: string;
    readonly iv: string;
    readonly ciphertext: string;
  }

  export interface DisabledVaultPayload {
    readonly enabled: false;
  }

  export type LevelVaultPayload = EncryptedVaultPayload | DisabledVaultPayload;

  export const LEVEL_VAULT: LevelVaultPayload;
}
