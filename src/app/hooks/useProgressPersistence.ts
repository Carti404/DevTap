import { useEffect, useRef } from 'react';
import { toastStore } from '../../components/ui/toastStore';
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
  saveAccountBackupProgress,
  saveCurrentAccountProgress,
  saveGuestProgress,
} from '../../store/progressSync';

const SAVE_INTERVAL_MS = 15_000;
const boostRepository = new BoostStateRepository();

function currentKey(): string {
  return progressSessionKey(useAuthStore.getState().session);
}

/** Hidrata y sincroniza progreso local/nube sin guardar credenciales en el cliente. */
export function useProgressPersistence(): void {
  const session = useAuthStore((s) => s.session);
  const sessionKey = progressSessionKey(session);
  const restored = useAuthStore((s) => s.restored);
  const hydratedKey = useRef<string | null>(null);
  const dirty = useRef(false);
  const hiddenAt = useRef<number | null>(null);
  const guestFlushFailed = useRef(false);
  const hydrationSettled = useRef(false);
  const cloudHydrationFailed = useRef(false);
  const retryingHydration = useRef(false);
  const syncWarningShown = useRef(false);

  const notifySyncFailure = (backupSaved: boolean, unauthenticated: boolean): void => {
    if (syncWarningShown.current) return;
    syncWarningShown.current = true;
    const text = unauthenticated
      ? 'Tu sesión expiró; el progreso quedó respaldado en este dispositivo. Vuelve a iniciar sesión para sincronizarlo'
      : backupSaved
        ? 'Sin conexión con la nube; el progreso quedó respaldado en este dispositivo y seguiremos reintentando'
        : 'No se pudo guardar el progreso en este dispositivo ni sincronizarlo';
    toastStore.add({ text, type: 'warning' });
  };

  const persistCurrent = (): void => {
    const current = useAuthStore.getState().session;
    if (current?.kind === 'account') {
      const backupSaved = saveAccountBackupProgress(current);
      void saveCurrentAccountProgress(current).then((result) => {
        if (!result.saved) {
          dirty.current = true;
          notifySyncFailure(backupSaved, result.unauthenticated);
        } else {
          syncWarningShown.current = false;
        }
      });
    }
    if (current?.kind === 'guest' && !saveGuestProgress()) dirty.current = true;
  };

  const retryAccountHydration = (): void => {
    const current = useAuthStore.getState().session;
    if (current?.kind !== 'account' || !cloudHydrationFailed.current || isProgressHydrated(current) || retryingHydration.current) return;
    retryingHydration.current = true;
    const expectedKey = progressSessionKey(current);
    const isCurrentSession = () => progressSessionKey(useAuthStore.getState().session) === expectedKey;
    void hydrateProgress(current, isCurrentSession).then((ready) => {
      if (ready && isCurrentSession()) {
        markProgressHydrated(current);
        cloudHydrationFailed.current = false;
        persistCurrent();
      }
    }).finally(() => {
      retryingHydration.current = false;
    });
  };

  useEffect(() => {
    if (!restored || new URLSearchParams(window.location.search).has('demo')) return;
    const key = currentKey();
    if (hydratedKey.current === key) return;
    hydratedKey.current = key;
    dirty.current = false;
    hydrationSettled.current = false;
    cloudHydrationFailed.current = false;
    retryingHydration.current = false;
    syncWarningShown.current = false;
    clearProgressHydration();
    let cancelled = false;
    const expectedKey = key;
    const isCurrentSession = () => !cancelled && currentKey() === expectedKey;
    void hydrateProgress(useAuthStore.getState().session, isCurrentSession).then((ready) => {
      if (cancelled) return;
      hydrationSettled.current = true;
      if (ready) {
        markProgressHydrated(useAuthStore.getState().session);
        dirty.current = false;
      } else {
        cloudHydrationFailed.current = true;
      }
    });
    return () => {
      cancelled = true;
    };
  }, [sessionKey, restored]);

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
      if (current.kind === 'account' && !isProgressHydrated(current)) {
        if (hydrationSettled.current) saveAccountBackupProgress(current);
        retryAccountHydration();
        return;
      }
      if (!isProgressHydrated(current)) return;
      dirty.current = false;
      persistCurrent();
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
        if (hiddenAt.current === null || !current) return;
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
          if (hydrationSettled.current) saveAccountBackupProgress(current);
          if (hydrated) persistCurrent();
          else retryAccountHydration();
        }
        return;
      }

      if (!current) return;
      const wasAlreadyHidden = hiddenAt.current !== null;
      if (!wasAlreadyHidden) hiddenAt.current = Date.now();
      if (current.kind === 'guest') {
        guestFlushFailed.current = false;
        if (!dirty.current || !hydrated || wasAlreadyHidden) return;
        dirty.current = false;
        if (!saveGuestProgress()) {
          dirty.current = true;
          guestFlushFailed.current = true;
        }
        return;
      }

      if (hydrationSettled.current && !wasAlreadyHidden) saveAccountBackupProgress(current);
      if (!hydrated || !dirty.current) return;
      dirty.current = false;
      if (!beaconAccountProgress(current)) persistCurrent();
    };
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', flush);
      window.removeEventListener('pagehide', flush);
    };
  }, []);
}
