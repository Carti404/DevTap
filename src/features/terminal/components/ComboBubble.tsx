import { useEffect, useRef } from 'react';
import { pop } from '../../../components/motion/motion';
import { gameSelectors, useGameStore } from '../../../store/gameStore';

/** Píldora de combo centrada bajo la terminal (antes burbuja; más limpia según ref. sudoku). */
export function ComboBubble() {
  const combo = useGameStore(gameSelectors.combo);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (combo > 1) pop(ref.current, 1.3);
  }, [combo]);

  return (
    <div ref={ref} className={`combo-pill ${combo > 1 ? 'is-hot' : ''}`.trim()} aria-live="polite">
      <em>COMBO</em>
      <b data-testid="combo">×{combo}</b>
    </div>
  );
}
