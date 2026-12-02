import { EncryptedPayload } from '../../domain/entities/Vault';

export async function enc(data: string, key: CryptoKey): Promise<EncryptedPayload> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const result = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(data)
  );

  return {
    iv: Array.from(iv),
    cipher: Array.from(new Uint8Array(result))
  };
}

export async function dec(payload: EncryptedPayload, key: CryptoKey): Promise<string> {
  const result = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(payload.iv) },
    key,
    new Uint8Array(payload.cipher)
  );

  return new TextDecoder().decode(result);
}