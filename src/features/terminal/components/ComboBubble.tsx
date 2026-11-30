import { useEffect, useRef } from 'react';
import { pop } from '../../../components/motion/motion';
import { gameSelectors, useGameStore } from '../../../store/gameStore';
import type { CSSProperties } from 'react';
import { COMBO_FIRE_ANIMATION } from '../../pixelart/pixelAnimationCatalog';
import { PixelSprite } from '../../pixelart/components/PixelSprite';

/** Píldora de combo centrada bajo la terminal (antes burbuja; más limpia según ref. sudoku). */
export function ComboBubble({ heat }: { heat: number }) {
  const combo = useGameStore(gameSelectors.combo);
  const burning = heat > 0.03;
  const style = { '--heat': heat.toFixed(2) } as CSSProperties;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (combo > 1) pop(ref.current, 1.3);
  }, [combo]);

  return (
    <div
      ref={ref}
      className={`combo-pill${combo > 1 ? ' is-hot' : ''}${burning ? ' is-burning' : ''}`}
      style={style}
      aria-live="polite"
    >
      {burning && (
        <span className="combo-fire" aria-hidden="true">
          <PixelSprite animation={COMBO_FIRE_ANIMATION} />
        </span>
      )}
      <em>COMBO</em>
      <b data-testid="combo">×{combo}</b>
    </div>
  );
}
