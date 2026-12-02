import { useEffect, useRef } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useGameStore } from '../../store/gameStore';
import {
  beaconAccountProgress,
  clearProgressHydration,
  hydrateProgress,
  isProgressHydrated,
  markProgressHydrated,
  progressSessionKey,
  saveCurrentAccountProgress,
  saveGuestProgress,
} from '../../store/progressSync';

const SAVE_INTERVAL_MS = 15_000;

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
  if (current?.kind === 'guest') saveGuestProgress();
}

/** Hidrata y sincroniza progreso local/nube sin guardar credenciales en el cliente. */
export function useProgressPersistence(): void {
  const session = useAuthStore((s) => s.session);
  const restored = useAuthStore((s) => s.restored);
  const hydratedKey = useRef<string | null>(null);
  const dirty = useRef(false);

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
    const unsubscribe = useGameStore.subscribe(() => {
      dirty.current = true;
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
      if (document.visibilityState !== 'hidden' || !dirty.current) return;
      const current = useAuthStore.getState().session;
      if (!current || !isProgressHydrated(current)) return;
      dirty.current = false;
      if (current.kind === 'account' && !beaconAccountProgress(current)) persistCurrent(dirty);
      if (current.kind === 'guest') saveGuestProgress();
    };
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', flush);
      window.removeEventListener('pagehide', flush);
    };
  }, []);
}
