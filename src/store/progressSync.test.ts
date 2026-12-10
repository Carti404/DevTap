import Decimal from 'decimal.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { serializeGameSave } from '../services/api/mappers/game-save.mapper';
import type { AuthSession } from '../services/auth';
import { createInitialSnapshot } from './initialState';

vi.mock('../services/api/endpoints/save.endpoints', () => ({
  getGameSave: vi.fn(),
  putGameSave: vi.fn(),
  postGameSave: vi.fn(),
}));

const userId = '11111111-1111-4111-8111-111111111111';
const session: AuthSession = { kind: 'account', displayName: 'Tester', userId };

function installLocalStorage(): Map<string, string> {
  const data = new Map<string, string>();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
      removeItem: (key: string) => data.delete(key),
    },
  });
  return data;
}

function snapshotWithXp(xp: string) {
  const snapshot = createInitialSnapshot();
  snapshot.xp = new Decimal(xp);
  return snapshot;
}

async function loadModules() {
  vi.resetModules();
  const endpoints = await import('../services/api/endpoints/save.endpoints');
  const sync = await import('./progressSync');
  const { useGameStore } = await import('./gameStore');
  return { endpoints, sync, useGameStore };
}

describe('hydrateProgress con respaldo de cuenta', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    installLocalStorage();
  });

  it('prefiere la nube cuando tiene más progreso de carrera aunque el respaldo sea más reciente', async () => {
    const storage = installLocalStorage();
    const backup = snapshotWithXp('100');
    storage.set(`devtap.game-save:${userId}`, JSON.stringify(serializeGameSave(backup, new Date('2026-01-02T00:00:00Z'))));
    const remote = snapshotWithXp('500');
    const { endpoints, sync, useGameStore } = await loadModules();
    vi.mocked(endpoints.getGameSave).mockResolvedValue({
      save: serializeGameSave(remote, new Date('2026-01-01T00:00:00Z'), userId),
    });

    await expect(sync.hydrateProgress(session)).resolves.toBe(true);

    expect(useGameStore.getState().xp.toString()).toBe('500');
  });

  it('no aplica ni guarda cambios remotos cuando la sesión quedó obsoleta durante la lectura', async () => {
    installLocalStorage();
    const { endpoints, sync, useGameStore } = await loadModules();
    const current = snapshotWithXp('100');
    useGameStore.getState().loadSnapshot(current);
    const remote = snapshotWithXp('500');
    vi.mocked(endpoints.getGameSave).mockResolvedValue({
      save: serializeGameSave(remote, new Date('2026-01-01T00:00:00Z'), userId),
    });

    await expect(sync.hydrateProgress(session, () => false)).resolves.toBe(false);

    expect(useGameStore.getState().xp.toString()).toBe('100');
    expect(endpoints.putGameSave).not.toHaveBeenCalled();
  });
});
