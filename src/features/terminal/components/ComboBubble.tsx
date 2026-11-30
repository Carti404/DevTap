import { useEffect, useRef } from 'react';
import { pop } from '../../../components/motion/motion';
import { gameSelectors, useGameStore } from '../../../store/gameStore';
import { COMBO_FIRE_ANIMATION } from '../../pixelart/pixelAnimationCatalog';
import { PixelSprite } from '../../pixelart/components/PixelSprite';
import { useReducedMotion } from '../../settings/hooks/useReducedMotion';

/** Píldora de combo centrada bajo la terminal (antes burbuja; más limpia según ref. sudoku). */
export function ComboBubble() {
  const combo = useGameStore(gameSelectors.combo);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (combo > 1) pop(ref.current, 1.3);
  }, [combo]);

  return (
    <div ref={ref} className={`combo-pill ${combo > 1 ? 'is-hot' : ''}`.trim()} aria-live="polite">
      {!reduce && combo >= 5 && (
        <span className="combo-fire" aria-hidden="true">
          <PixelSprite animation={COMBO_FIRE_ANIMATION} />
        </span>
      )}
      <em>COMBO</em>
      <b data-testid="combo">×{combo}</b>
    </div>
  );
}
