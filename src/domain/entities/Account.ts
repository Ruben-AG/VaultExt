import type { EncryptedPayload } from './Vault';

export interface Account {
  id: string;
  issuer: string;
  accountName: string;
  ciphertext: EncryptedPayload;
  createdAt: string;
}