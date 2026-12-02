import { VaultState } from '../entities/Vault';

export interface VaultRepository {
  save(vault: VaultState): Promise<void>;
  load(): Promise<VaultState | null>;
}