import { derive } from '../../infrastructure/crypto/PBKDF2';
import { dec } from '../../infrastructure/crypto/AES';
import { VaultState } from '../../domain/entities/Vault';
import { deriveArgon2id } from '../../infrastructure/crypto/Argon2id';

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

export async function unlock(
  password: string,
  profileId: string,
  vault: VaultState
): Promise<CryptoKey> {
  if (vault.formatVersion !== 1 && vault.formatVersion !== 2) {
    throw new Error('Unsupported vault format');
  }
  if (vault.ownerProfileId !== profileId) {
    throw new Error('Vault belongs to another Chrome account');
  }

  const salt = new Uint8Array(vault.salt);
  let kek: CryptoKey;

  if (vault.formatVersion === 1 || vault.kdf?.name === 'PBKDF2-SHA256') {
    kek = await derive(password, salt);
  } else {
    const parameters = vault.kdf?.parameters;
    if (!parameters) throw new Error('Missing Argon2id parameters');
    kek = await deriveArgon2id(password, salt, parameters);
  }

  const vaultKeyText = await dec(vault.encryptedVaultKey, kek);
  const keyBytes = base64ToBytes(vaultKeyText);
  const keyBuffer = new Uint8Array(keyBytes.length);
  keyBuffer.set(keyBytes);

  return crypto.subtle.importKey(
    'raw',
    keyBuffer.buffer as ArrayBuffer,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}