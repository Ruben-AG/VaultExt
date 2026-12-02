import { enc } from '../../infrastructure/crypto/AES';
import { VaultState } from '../../domain/entities/Vault';
import {
  DEFAULT_ARGON2ID_PARAMETERS,
  deriveArgon2id
} from '../../infrastructure/crypto/Argon2id';

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export async function initialize(password: string, profileId: string): Promise<VaultState> {
  const salt = crypto.getRandomValues(new Uint8Array(32));
  const kek = await deriveArgon2id(password, salt);
  const vaultKeyBytes = crypto.getRandomValues(new Uint8Array(32));
  const vaultKeyText = bytesToBase64(vaultKeyBytes);
  const encryptedVaultKey = await enc(vaultKeyText, kek);

  return {
    formatVersion: 2,
    ownerProfileId: profileId,
    salt: Array.from(salt),
    encryptedVaultKey,
    accounts: [],
    kdf: {
      name: 'Argon2id',
      parameters: { ...DEFAULT_ARGON2ID_PARAMETERS }
    }
  };
}