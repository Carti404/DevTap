import { useEffect, useRef } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useGameStore } from '../../store/gameStore';
import { beaconAccountProgress, hydrateProgress, saveCurrentAccountProgress, saveGuestProgress } from '../../store/progressSync';

const SAVE_INTERVAL_MS = 15_000;

function sessionKey(): string {
  const session = useAuthStore.getState().session;
  if (!session) return 'none';
  return `${session.kind}:${session.userId ?? session.displayName}`;
}

/** Hidrata y sincroniza progreso local/nube sin guardar credenciales en el cliente. */
export function useProgressPersistence(): void {
  const session = useAuthStore((s) => s.session);
  const restored = useAuthStore((s) => s.restored);
  const hydratedKey = useRef<string | null>(null);
  const readyKey = useRef<string | null>(null);
  const dirty = useRef(false);

  useEffect(() => {
    if (!restored || new URLSearchParams(window.location.search).has('demo')) return;
    const key = sessionKey();
    if (hydratedKey.current === key) return;
    hydratedKey.current = key;
    readyKey.current = null;
    let cancelled = false;
    void hydrateProgress(useAuthStore.getState().session).then((ready) => {
      if (!cancelled && ready) readyKey.current = key;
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
      if (!useAuthStore.getState().restored || readyKey.current !== sessionKey() || !dirty.current) return;
      dirty.current = false;
      const current = useAuthStore.getState().session;
      if (current?.kind === 'account') void saveCurrentAccountProgress();
      if (current?.kind === 'guest') saveGuestProgress();
    }, SAVE_INTERVAL_MS);
    return () => {
      unsubscribe();
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const flush = () => {
      if (document.visibilityState !== 'hidden' || readyKey.current !== sessionKey()) return;
      const current = useAuthStore.getState().session;
      if (current?.kind === 'account' && !beaconAccountProgress()) void saveCurrentAccountProgress();
      if (current?.kind === 'guest') saveGuestProgress();
    };
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', flush);
      window.removeEventListener('pagehide', flush);
    };
  }, []);
}
