import { describe, expect, it } from 'vitest';
import { argon2id } from '@noble/hashes/argon2';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils';
import { initialize } from '../src/application/usecases/InitializeVault';
import { unlock } from '../src/application/usecases/UnlockVault';
import { addAccount } from '../src/application/usecases/AddAccount';
import { dec, enc } from '../src/infrastructure/crypto/AES';
import { generate } from '../src/totp/totp';

describe('VaultExt cryptography', () => {
  it('creates a format 2 vault with persisted Argon2id parameters', async () => {
    const vault = await initialize('correct horse battery staple', 'profile-1');
    expect(vault.formatVersion).toBe(2);
    expect(vault.ownerProfileId).toBe('profile-1');
    expect(vault.salt).toHaveLength(32);
    expect(vault.accounts).toEqual([]);
    expect(vault.kdf?.name).toBe('Argon2id');
  });

  it('unlocks only with the correct password and profile', async () => {
    const vault = await initialize('correct horse battery staple', 'profile-1');

    await expect(unlock('wrong password', 'profile-1', vault)).rejects.toThrow();
    await expect(unlock('correct horse battery staple', 'profile-2', vault)).rejects.toThrow(/another Chrome account/);

    const key = await unlock('correct horse battery staple', 'profile-1', vault);
    expect(key.algorithm.name).toBe('AES-GCM');
  });

  it('encrypts an account secret without exposing plaintext', async () => {
    const vault = await initialize('password', 'profile-1');
    const key = await unlock('password', 'profile-1', vault);
    const account = await addAccount('JBSWY3DPEHPK3PXP', 'Example', 'user@example.com', key);

    expect(JSON.stringify(account.ciphertext)).not.toContain('JBSWY3DPEHPK3PXP');
    expect(await dec(account.ciphertext, key)).toBe('JBSWY3DPEHPK3PXP');
  });

  it('generates a six-digit TOTP code', () => {
    expect(generate('JBSWY3DPEHPK3PXP')).toMatch(/^\d{6}$/);
  });

  it('uses a unique IV and ciphertext for repeated encryption', async () => {
    const vault = await initialize('password', 'profile-1');
    const key = await unlock('password', 'profile-1', vault);
    const first = await enc('secret', key);
    const second = await enc('secret', key);

    expect(first.iv).not.toEqual(second.iv);
    expect(first.cipher).not.toEqual(second.cipher);
  });

  it('rejects a tampered AES-GCM ciphertext', async () => {
    const vault = await initialize('password', 'profile-1');
    const key = await unlock('password', 'profile-1', vault);
    const payload = await enc('authenticated data', key);
    payload.cipher[0] ^= 1;

    await expect(dec(payload, key)).rejects.toThrow();
  });

  it('matches a known AES-256-GCM empty-message vector', async () => {
    const key = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(32),
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: new Uint8Array(12), tagLength: 128 },
      key,
      new Uint8Array()
    );

    expect(Array.from(new Uint8Array(ciphertext), byte => byte.toString(16).padStart(2, '0')).join(''))
      .toBe('530f8afbc74536b9a963b4f1c4cb738b');
  });

  it('matches the Argon2id RFC 9106 vector', () => {
    const derived = argon2id(
      hexToBytes('0101010101010101010101010101010101010101010101010101010101010101'),
      hexToBytes('02020202020202020202020202020202'),
      {
        m: 32,
        t: 3,
        p: 4,
        dkLen: 32,
        version: 0x13,
        key: hexToBytes('0303030303030303'),
        personalization: hexToBytes('040404040404040404040404')
      }
    );

    expect(bytesToHex(derived)).toBe(
      '0d640df58d78766c08c037a34a8b53c9d01ef0452d75b65eb52520e96b01e659'
    );
  });
});