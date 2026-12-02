import { VaultRepository } from '../../domain/repositories/VaultRepository';
import { VaultState } from '../../domain/entities/Vault';

export class ChromeStorageRepository implements VaultRepository {
  async load(): Promise<VaultState | null> {
    const result = await chrome.storage.local.get('vault');
    return (result.vault as VaultState | undefined) ?? null;
  }

  async save(vault: VaultState): Promise<void> {
    await chrome.storage.local.set({ vault });
  }
}