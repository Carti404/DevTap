import { describe, expect, it } from 'vitest';
import { createInitialSnapshot } from '../../store/initialState';
import { GameSaveRepository } from './game-save.repository';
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

describe('GameSaveRepository', () => {
  it('mantiene separados el guardado de invitado y los respaldos por cuenta', () => {
    const storage = memoryStorage();
    const repository = new GameSaveRepository(storage);
    const guest = createInitialSnapshot();
    const account = createInitialSnapshot();
    account.coins = account.coins.plus(250);

    expect(repository.save(guest)).toBe(true);
    expect(repository.save(account, 'user-1')).toBe(true);

    expect(storage.data['devtap.game-save']).toBeDefined();
    expect(storage.data['devtap.game-save:user-1']).toBeDefined();
    expect(repository.load()?.snapshot.coins.toString()).toBe('0');
    expect(repository.load('user-1')?.snapshot.coins.toString()).toBe('250');
    expect(repository.load('user-2')).toBeNull();
  });

  it('permite conservar la fecha remota al copiar un guardado sincronizado', () => {
    const storage = memoryStorage();
    const repository = new GameSaveRepository(storage);
    const snapshot = createInitialSnapshot();
    const savedAt = new Date('2026-01-01T12:00:00.000Z');

    expect(repository.save(snapshot, 'user-1', savedAt)).toBe(true);

    expect(repository.load('user-1')?.savedAt).toBe(savedAt.toISOString());
  });
});
