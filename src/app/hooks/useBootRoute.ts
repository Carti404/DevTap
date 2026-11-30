import { useEffect } from 'react';
import { env } from '../../config/env';
import { useAuthStore } from '../../store/authStore';
import { useGameStore } from '../../store/gameStore';
import { createDemoSnapshot } from '../../store/initialState';
import { useUiStore } from '../../store/uiStore';

/**
 * Arranque: `?demo` carga el estado de las capturas (fuera de producción) y sin sesión
 * se muestra Login, salvo que el hash pida otra pantalla.
 */
export function useBootRoute(): void {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('demo') && !env.isProduction) useGameStore.getState().loadSnapshot(createDemoSnapshot(Date.now()));
    const hasHash = window.location.hash.length > 2;
    if (!useAuthStore.getState().session && !hasHash) useUiStore.getState().openScreen('login');
  }, []);
}
