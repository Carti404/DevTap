import { useEffect, useRef } from 'react';
import { BoostStateRepository } from '../../services/persistence/boost-state.repository';
import { useAuthStore } from '../../store/authStore';
import { useGameStore } from '../../store/gameStore';
import {
  beaconAccountProgress,
  clearProgressHydration,
  hydrateProgress,
  isProgressHydrated,
  markProgressHydrated,
  progressSessionKey,
  reloadGuestProgress,
  saveCurrentAccountProgress,
  saveGuestProgress,
} from '../../store/progressSync';

const SAVE_INTERVAL_MS = 15_000;
const boostRepository = new BoostStateRepository();

function currentKey(): string {
  return progressSessionKey(useAuthStore.getState().session);
}

function persistCurrent(dirty: { current: boolean }): void {
  const current = useAuthStore.getState().session;
  if (current?.kind === 'account') {
    void saveCurrentAccountProgress(current).then((saved) => {
      if (!saved) dirty.current = true;
    });
  }
  if (current?.kind === 'guest' && !saveGuestProgress()) dirty.current = true;
}

/** Hidrata y sincroniza progreso local/nube sin guardar credenciales en el cliente. */
export function useProgressPersistence(): void {
  const session = useAuthStore((s) => s.session);
  const restored = useAuthStore((s) => s.restored);
  const hydratedKey = useRef<string | null>(null);
  const dirty = useRef(false);
  const hiddenAt = useRef<number | null>(null);
  const guestFlushFailed = useRef(false);

  useEffect(() => {
    if (!restored || new URLSearchParams(window.location.search).has('demo')) return;
    const key = currentKey();
    if (hydratedKey.current === key) return;
    hydratedKey.current = key;
    dirty.current = false;
    clearProgressHydration();
    let cancelled = false;
    void hydrateProgress(useAuthStore.getState().session).then((ready) => {
      if (!cancelled && ready) {
        markProgressHydrated(useAuthStore.getState().session);
        dirty.current = false;
      }
    });
    return () => {
      cancelled = true;
    };
  }, [session, restored]);

  useEffect(() => {
    const unsubscribe = useGameStore.subscribe((state, previous) => {
      dirty.current = true;
      const session = useAuthStore.getState().session;
      const boostChanged = state.boostExpiresAt !== previous.boostExpiresAt || state.boostCooldownUntil !== previous.boostCooldownUntil;
      if (boostChanged && session && isProgressHydrated(session)) {
        boostRepository.save(session.userId ?? 'guest', { expiresAt: state.boostExpiresAt, cooldownUntil: state.boostCooldownUntil });
      }
    });
    const interval = window.setInterval(() => {
      const current = useAuthStore.getState().session;
      if (!useAuthStore.getState().restored || !dirty.current || !current) return;
      if (!isProgressHydrated(current)) return;
      dirty.current = false;
      persistCurrent(dirty);
    }, SAVE_INTERVAL_MS);
    return () => {
      unsubscribe();
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const flush = () => {
      const current = useAuthStore.getState().session;
      const hydrated = Boolean(current && isProgressHydrated(current));

      if (document.visibilityState !== 'hidden') {
        if (!hydrated || hiddenAt.current === null || !current) return;
        const hiddenSince = hiddenAt.current;
        const elapsedSeconds = Math.max(0, (Date.now() - hiddenSince) / 1000);
        hiddenAt.current = null;
        if (current.kind === 'guest' && !guestFlushFailed.current && reloadGuestProgress()) {
          dirty.current = false;
          return;
        }
        useGameStore.getState().applyOfflineProgress(elapsedSeconds);
        dirty.current = false;
        if (current.kind === 'guest') {
          const saved = saveGuestProgress();
          dirty.current = !saved;
          guestFlushFailed.current = !saved;
        } else {
          persistCurrent(dirty);
        }
        return;
      }

      if (!hydrated || !current) return;
      if (hiddenAt.current === null) hiddenAt.current = Date.now();
      if (current.kind === 'guest') {
        guestFlushFailed.current = false;
        if (!dirty.current) return;
        dirty.current = false;
        if (!saveGuestProgress()) {
          dirty.current = true;
          guestFlushFailed.current = true;
        }
        return;
      }
      if (!dirty.current) return;
      dirty.current = false;
      if (!beaconAccountProgress(current)) persistCurrent(dirty);
    };
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', flush);
      window.removeEventListener('pagehide', flush);
    };
  }, []);
}
