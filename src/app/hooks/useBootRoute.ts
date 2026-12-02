import { useEffect } from 'react';
import { env } from '../../config/env';
import { useAuthStore } from '../../store/authStore';
import { useGameStore } from '../../store/gameStore';
import { createDemoSnapshot } from '../../store/initialState';
import { useUiStore } from '../../store/uiStore';

/**
 * Arranque: restaura la cookie real antes de decidir si Login es necesario.
 * `?demo` carga el estado de capturas fuera de producción.
 */
export function useBootRoute(): void {
  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    if (params.has('demo') && !env.isProduction) useGameStore.getState().loadSnapshot(createDemoSnapshot(Date.now()));

    void useAuthStore.getState().restore().then(() => {
      if (cancelled) return;
      const hasHash = window.location.hash.length > 2;
      if (!useAuthStore.getState().session && !hasHash) useUiStore.getState().openScreen('login');
    });
    return () => {
      cancelled = true;
    };
  }, []);
}
