import { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';

const STEP_MS = 250;

/** Reloj del juego: producción pasiva y caída del combo. Se pausa con la app en segundo plano. */
export function useGameLoop(): void {
  useEffect(() => {
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      if (!document.hidden) useGameStore.getState().tick(Math.min(now - last, 2000));
      last = now;
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, []);
}
