import { describe, expect, it } from 'vitest';
import { BoostStateRepository } from './boost-state.repository';
import type { KeyValueStorage } from './key-value.storage';

function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage & { data: Record<string, string> } {
  return {
    data: { ...initial },
    read(key) {
      return this.data[key] ?? null;
    },
    write(key, value) {
      this.data[key] = value;
      return true;
    },
  };
}

describe('BoostStateRepository', () => {
  it('guarda y restaura plazos válidos', () => {
    const storage = memoryStorage();
    const repository = new BoostStateRepository(storage);
    repository.save('guest', { expiresAt: 1000, cooldownUntil: 2000 });

    repository.save('other-user', { expiresAt: 3000, cooldownUntil: 4000 });

    expect(new BoostStateRepository(storage).load('guest')).toEqual({ expiresAt: 1000, cooldownUntil: 2000 });
    expect(new BoostStateRepository(storage).load('other-user')).toEqual({ expiresAt: 3000, cooldownUntil: 4000 });
  });

  it('rechaza datos corruptos', () => {
    const repository = new BoostStateRepository(memoryStorage({ 'devtap.boost-state': '{"version":1' }));
    expect(repository.load('guest')).toBeNull();
  });
});
