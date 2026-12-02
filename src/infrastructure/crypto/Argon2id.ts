import { argon2id } from '@noble/hashes/argon2';
import { utf8ToBytes } from '@noble/hashes/utils';

export interface Argon2idParameters {
  memoryKiB: number;
  passes: number;
  parallelism: number;
  outputLength: number;
}

export const DEFAULT_ARGON2ID_PARAMETERS: Argon2idParameters = {
  memoryKiB: 65_536,
  passes: 3,
  parallelism: 4,
  outputLength: 32
};

export async function deriveArgon2id(
  password: string,
  salt: Uint8Array,
  parameters: Argon2idParameters = DEFAULT_ARGON2ID_PARAMETERS
): Promise<CryptoKey> {
  const derivedBytes = argon2id(utf8ToBytes(password), salt, {
    m: parameters.memoryKiB,
    t: parameters.passes,
    p: parameters.parallelism,
    dkLen: parameters.outputLength,
    maxmem: parameters.memoryKiB * 1024
  });

  const keyBytes = new Uint8Array(derivedBytes);
  const keyBuffer = new ArrayBuffer(keyBytes.length);
  new Uint8Array(keyBuffer).set(keyBytes);

  keyBytes.fill(0);

  return crypto.subtle.importKey(
    'raw',
    keyBuffer,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}
