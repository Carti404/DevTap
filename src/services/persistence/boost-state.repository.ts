import { z } from 'zod';

import { WebKeyValueStorage, type KeyValueStorage } from './key-value.storage';

const KEY = 'devtap.boost-state';
const timestamp = z.number().int().min(0).max(4_102_444_800_000);
const boostStateSchema = z.object({
  version: z.literal(1),
  savedAt: z.string(),
  data: z.object({
    expiresAt: timestamp,
    cooldownUntil: timestamp,
  }).strict(),
}).strict();

export interface BoostState {
  expiresAt: number;
  cooldownUntil: number;
}

/** Estado local del boost: no es sensible y evita que recargar reinicie su enfriamiento. */
export class BoostStateRepository {
  constructor(private readonly storage: KeyValueStorage = new WebKeyValueStorage()) {}

  load(): BoostState | null {
    const raw = this.storage.read(KEY);
    if (!raw) return null;
    try {
      const parsed = boostStateSchema.safeParse(JSON.parse(raw));
      return parsed.success ? { ...parsed.data.data } : null;
    } catch {
      return null;
    }
  }

  save(state: BoostState): void {
    this.storage.write(KEY, JSON.stringify({ version: 1, savedAt: new Date().toISOString(), data: state }));
  }
}
