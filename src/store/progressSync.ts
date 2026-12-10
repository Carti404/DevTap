import { env } from '../config/env';
import { ApiRequestError } from '../services/api/client';
import { getGameSave, putGameSave } from '../services/api/endpoints/save.endpoints';
import { parseGameSave, parseGameSaveWithMetadata, serializeGameSave } from '../services/api/mappers/game-save.mapper';
import { BoostStateRepository } from '../services/persistence/boost-state.repository';
import { GameSaveRepository } from '../services/persistence/game-save.repository';
import type { AuthSession } from '../services/auth';
import { gameEvents } from './gameEvents';
import { useGameStore, type GameState } from './gameStore';
import type { GameSnapshot } from './game.types';
import { activeLogic } from './logic';
import { createInitialSnapshot } from './initialState';

const localRepository = new GameSaveRepository();
const boostRepository = new BoostStateRepository();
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
    boostExpiresAt: state.boostExpiresAt,
    boostCooldownUntil: state.boostCooldownUntil,
  };
}

function boostOwnerKey(ownerId: string | undefined): string {
  return ownerId ?? 'guest';
}

function withPersistedBoost(snapshot: GameSnapshot, now: number, ownerId: string | undefined): GameSnapshot {
  const boost = boostRepository.load(boostOwnerKey(ownerId));
  if (!boost) return snapshot;
  return {
    ...snapshot,
    boostExpiresAt: boost.expiresAt > now ? boost.expiresAt : 0,
    boostCooldownUntil: boost.cooldownUntil > now ? boost.cooldownUntil : 0,
  };
}

function loadSnapshotWithOfflineProgress(snapshot: GameSnapshot, savedAt: string, ownerId: string | undefined, now = Date.now()): boolean {
  snapshot = withPersistedBoost(snapshot, now, ownerId);
  const savedMs = Date.parse(savedAt);
  const elapsedSeconds = Number.isFinite(savedMs) ? Math.max(0, (now - savedMs) / 1000) : 0;
  const result = activeLogic.applyOfflineProgress(snapshot, elapsedSeconds);
  useGameStore.getState().loadSnapshot({ ...snapshot, ...result.patch } as GameSnapshot);
  if (result.events.length) gameEvents.emit(result.events);
  return result.events.some((event) => event.type === 'offlineProgress');
}

export function reloadGuestProgress(): boolean {
  const local = localRepository.load();
  if (!local) return false;
  const offlineApplied = loadSnapshotWithOfflineProgress(local.snapshot, local.savedAt, undefined);
  if (offlineApplied) saveGuestProgress();
  return true;
}

function loadAccountBackup(userId: string): { snapshot: GameSnapshot; savedAt: string } | null {
  const local = localRepository.load(userId);
  if (!local) return null;
  const offlineApplied = loadSnapshotWithOfflineProgress(local.snapshot, local.savedAt, userId);
  if (offlineApplied) localRepository.save(snapshotFromGameState(useGameStore.getState()), userId);
  return local;
}

export function saveAccountBackupProgress(session: AuthSession): boolean {
  if (!session.userId) return false;
  return localRepository.save(snapshotFromGameState(useGameStore.getState()), session.userId);
}

/**
 * Carga cuenta con respaldo local primero. La nube solo reemplaza ese respaldo si es más reciente;
 * si la red falla, la sesión puede reintentar sin perder el progreso local.
 */
export async function hydrateProgress(session: AuthSession | null, canCommit: () => boolean = () => true): Promise<boolean> {
  if (!session) {
    useGameStore.getState().loadSnapshot(createInitialSnapshot());
    return true;
  }
  if (session.kind === 'guest') {
    if (!reloadGuestProgress()) useGameStore.getState().loadSnapshot(createInitialSnapshot());
    return true;
  }
  if (!session.userId) return false;

  const backup = loadAccountBackup(session.userId);
  try {
    const response = await getGameSave();
    if (!canCommit()) return false;
    const remote = response.save ? parseGameSaveWithMetadata(response.save) : null;
    if (remote) {
      const remoteMs = Date.parse(remote.savedAt);
      const backupMs = backup ? Date.parse(backup.savedAt) : Number.NEGATIVE_INFINITY;
      // XP es monótona: evita que un respaldo re-fechado tras un error pise una carrera más avanzada.
      const remoteHasMoreCareerProgress = backup ? remote.snapshot.xp.gt(backup.snapshot.xp) : true;
      const sameCareerProgress = backup ? remote.snapshot.xp.eq(backup.snapshot.xp) : false;
      if (!backup || remoteHasMoreCareerProgress || (sameCareerProgress && remoteMs >= backupMs)) {
        const offlineApplied = loadSnapshotWithOfflineProgress(remote.snapshot, remote.savedAt, session.userId);
        if (offlineApplied) void saveAccountSnapshot(snapshotFromGameState(useGameStore.getState()), session.userId);
        else localRepository.save(snapshotFromGameState(useGameStore.getState()), session.userId);
      } else {
        await saveAccountSnapshot(snapshotFromGameState(useGameStore.getState()), session.userId);
      }
      return true;
    }
  } catch {
    // Sin red no activamos autosave nube; el respaldo local ya cargado sigue protegiendo esta sesión.
    return false;
  }
  // Ya existe respaldo local: reintentar sincronización es mejor que bloquearla para siempre.
  if (!canCommit()) return false;
  await saveAccountSnapshot(snapshotFromGameState(useGameStore.getState()), session.userId);
  return true;
}

export interface AccountSaveStatus {
  saved: boolean;
  unauthenticated: boolean;
}

function accountSaveFailure(error: unknown): AccountSaveStatus {
  return {
    saved: false,
    unauthenticated: error instanceof ApiRequestError && (error.status === 401 || error.code === 'unauthenticated'),
  };
}

export async function saveAccountSnapshot(snapshot: GameSnapshot, ownerId: string | undefined): Promise<AccountSaveStatus> {
  if (!ownerId) return { saved: false, unauthenticated: false };
  localRepository.save(snapshot, ownerId);
  try {
    const result = await putGameSave(serializeGameSave(snapshot, new Date(), ownerId));
    if (result.status === 'conflict') {
      const remote = parseGameSave(result.envelope);
      if (remote) {
        useGameStore.getState().loadSnapshot(remote);
        localRepository.save(remote, ownerId);
      }
    }
    return { saved: true, unauthenticated: false };
  } catch (error) {
    return accountSaveFailure(error);
  }
}

export function saveCurrentAccountProgress(session: AuthSession): Promise<AccountSaveStatus> {
  return saveAccountSnapshot(snapshotFromGameState(useGameStore.getState()), session.userId);
}

export function saveGuestProgress(): boolean {
  return localRepository.save(snapshotFromGameState(useGameStore.getState()));
}

/** Envío best-effort al ocultar/cerrar la app; usa POST porque sendBeacon no permite PUT. */
export function beaconAccountProgress(session: AuthSession): boolean {
  if (!navigator.sendBeacon || !session.userId) return false;
  const envelope = serializeGameSave(snapshotFromGameState(useGameStore.getState()), new Date(), session.userId);
  const body = new Blob([JSON.stringify(envelope)], { type: 'application/json' });
  const base = env.apiBaseUrl.replace(/\/$/, '');
  return navigator.sendBeacon(`${base}/api/save`, body);
}
