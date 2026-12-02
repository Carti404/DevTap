import { useEffect } from 'react';
import { isRoute, useUiStore } from '../../../store/uiStore';

/** Sincroniza la vista con `#/ruta` (enlaces profundos, botón atrás de Android y pruebas E2E). */
export function useHashRoute(): void {
  useEffect(() => {
    const fromHash = () => {
      const value = window.location.hash.replace(/^#\/?/, '').split('?')[0];
      if (value && isRoute(value)) useUiStore.getState().applyRoute(value);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    const unsubscribe = useUiStore.subscribe((state) => {
      const next = `#/${state.route()}`;
      const currentPath = window.location.hash.split('?')[0];
      if (currentPath === next) return;
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${next}`);
    });
    return () => {
      window.removeEventListener('hashchange', fromHash);
      unsubscribe();
    };
  }, []);
}
