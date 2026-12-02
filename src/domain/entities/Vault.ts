import type { Account } from './Account';

export interface EncryptedPayload {
  iv: number[];
  cipher: number[];
}

export interface Argon2idParameters {
  memoryKiB: number;
  passes: number;
  parallelism: number;
  outputLength: number;
}

export interface VaultState {
  formatVersion: 1 | 2;
  ownerProfileId: string;
  salt: number[];
  encryptedVaultKey: EncryptedPayload;
  accounts: Account[];
  kdf?: {
    name: 'PBKDF2-SHA256' | 'Argon2id';
    parameters?: Argon2idParameters;
  };
}