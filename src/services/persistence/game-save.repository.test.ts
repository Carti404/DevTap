import { describe, expect, it } from 'vitest';
import { createInitialSnapshot } from '../../store/initialState';
import { serializeGameSave } from '../api/mappers/game-save.mapper';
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
  it('guarda project fuera del envelope base y lo restaura', () => {
    const storage = memoryStorage();
    const repository = new GameSaveRepository(storage);
    const snapshot = createInitialSnapshot();
    snapshot.project.layers.frontend.progress = 250;

    expect(repository.save(snapshot)).toBe(true);
    expect(storage.data['devtap.game-save']).not.toContain('"project"');
    expect(storage.data['devtap.project-state:guest']).toContain('"progress":250');
    expect(repository.load()?.snapshot.project.layers.frontend.progress).toBe(250);
  });

  it('conserva el project incrustado si no puede escribir la entrada separada', () => {
    const snapshot = createInitialSnapshot();
    snapshot.project.layers.frontend.progress = 300;
    const embedded = JSON.stringify(serializeGameSave(snapshot, new Date('2026-01-01T00:00:00.000Z')));
    const storage = memoryStorage({ 'devtap.game-save': embedded });
    const originalWrite = storage.write.bind(storage);
    storage.write = (key, value) => key.startsWith('devtap.project-state') ? false : originalWrite(key, value);

    const loaded = new GameSaveRepository(storage).load();

    expect(loaded?.snapshot.project.layers.frontend.progress).toBe(300);
    expect(storage.data['devtap.game-save']).toContain('"project"');
  });

  it('migra un project incrustado para que clientes v1 puedan leer el guardado base', () => {
    const snapshot = createInitialSnapshot();
    snapshot.project.layers.frontend.progress = 300;
    const embedded = JSON.stringify(serializeGameSave(snapshot, new Date('2026-01-01T00:00:00.000Z')));
    const storage = memoryStorage({ 'devtap.game-save': embedded });

    const loaded = new GameSaveRepository(storage).load();

    expect(loaded?.snapshot.project.layers.frontend.progress).toBe(300);
    expect(storage.data['devtap.game-save']).not.toContain('"project"');
    expect(storage.data['devtap.project-state:guest']).toContain('"progress":300');
  });
});
