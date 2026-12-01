import { env } from '../config/env';
import { getGameSave, putGameSave } from '../services/api/endpoints/save.endpoints';
import { parseGameSave, serializeGameSave } from '../services/api/mappers/game-save.mapper';
import { GameSaveRepository } from '../services/persistence/game-save.repository';
import type { AuthSession } from '../services/auth';
import { useGameStore, type GameState } from './gameStore';
import type { GameSnapshot } from './game.types';
import { createInitialSnapshot } from './initialState';

const localRepository = new GameSaveRepository();
let hydratedKey: string | null = null;

export function progressSessionKey(session: AuthSession | null): string {
  if (!session) return 'none';
  return `${session.kind}:${session.userId ?? session.displayName}`;
}

export function markProgressHydrated(session: AuthSession | null): void {
  hydratedKey = progressSessionKey(session);
}

export function clearProgressHydration(): void {
  hydratedKey = null;
}

export function isProgressHydrated(session: AuthSession | null): boolean {
  return hydratedKey === progressSessionKey(session);
}

export function snapshotFromGameState(state: GameState): GameSnapshot {
  return {
    coins: state.coins,
    btc: state.btc,
    xp: state.xp,
    comboCount: state.comboCount,
    comboExpiresAt: state.comboExpiresAt,
    upgradeLevels: state.upgradeLevels,
    nodes: state.nodes,
    ownedKeys: state.ownedKeys,
    equippedKeys: state.equippedKeys,
    stats: state.stats,
    bug: state.bug,
    nextBugAt: state.nextBugAt,
  };
}

/** Carga el progreso correcto al entrar a una sesión; una cuenta sin nube migra el estado actual. */
export async function hydrateProgress(session: AuthSession | null): Promise<boolean> {
  if (!session) {
    useGameStore.getState().loadSnapshot(createInitialSnapshot());
    return true;
  }
  if (session.kind === 'guest') {
    const local = localRepository.load();
    useGameStore.getState().loadSnapshot(local ?? createInitialSnapshot());
    return true;
  }
  if (!session.userId) return false;

  try {
    const response = await getGameSave();
    const remote = response.save ? parseGameSave(response.save) : null;
    if (remote) {
      useGameStore.getState().loadSnapshot(remote);
      return true;
    }
  } catch {
    // Si la red falla al entrar, no activamos autosave: así evitamos sobrescribir la nube.
    return false;
  }
  return saveAccountSnapshot(snapshotFromGameState(useGameStore.getState()), session.userId);
}

export async function saveAccountSnapshot(snapshot: GameSnapshot, ownerId: string | undefined): Promise<boolean> {
  if (!ownerId) return false;
  try {
    const result = await putGameSave(serializeGameSave(snapshot, new Date(), ownerId));
    if (result.status === 'conflict') {
      const remote = parseGameSave(result.envelope);
      if (remote) useGameStore.getState().loadSnapshot(remote);
    }
    return true;
  } catch {
    return false;
  }
}

export function saveCurrentAccountProgress(session: AuthSession): Promise<boolean> {
  return saveAccountSnapshot(snapshotFromGameState(useGameStore.getState()), session.userId);
}

export function saveGuestProgress(): void {
  localRepository.save(snapshotFromGameState(useGameStore.getState()));
}

/** Envío best-effort al ocultar/cerrar la app; usa POST porque sendBeacon no permite PUT. */
export function beaconAccountProgress(session: AuthSession): boolean {
  if (!navigator.sendBeacon || !session.userId) return false;
  const envelope = serializeGameSave(snapshotFromGameState(useGameStore.getState()), new Date(), session.userId);
  const body = new Blob([JSON.stringify(envelope)], { type: 'application/json' });
  const base = env.apiBaseUrl.replace(/\/$/, '');
  return navigator.sendBeacon(`${base}/api/save`, body);
}
