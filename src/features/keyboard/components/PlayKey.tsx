import { forwardRef, type CSSProperties, type PointerEvent } from 'react';
import { GameIcon } from '../../../components/ui/GameIcon';
import type { KeycapDefinition } from '../../../core/catalog/keycaps.catalog';
import { COMBO_FIRE_ANIMATION } from '../../pixelart/pixelAnimationCatalog';
import { PixelSprite } from '../../pixelart/components/PixelSprite';

interface PlayKeyProps {
  keycap: KeycapDefinition;
  onPress: (event: PointerEvent<HTMLButtonElement>) => void;
  heat: number;
}

/** Tecla de juego plana (no keycap con brillo): cara sólida y canto de 6 px. */
export const PlayKey = forwardRef<HTMLButtonElement, PlayKeyProps>(function PlayKey({ keycap, onPress, heat }, ref) {
  const burning = heat > 0.03;
  const style = { '--heat': heat.toFixed(2) } as CSSProperties;
  return (
    <button
      ref={ref}
      type="button"
      className={`play-key face-${keycap.face}${burning ? ' is-burning' : ''}`}
      style={style}
      aria-label={`Tecla ${keycap.name}`}
      data-testid={`key-${keycap.id}`}
      onPointerDown={onPress}
      onContextMenu={(e) => e.preventDefault()}
    >
      {heat > 0.03 && (
        <span className="play-key-flame" aria-hidden="true">
          <PixelSprite animation={COMBO_FIRE_ANIMATION} />
        </span>
      )}
      <span className="play-key-glyph">{keycap.glyph ?? <GameIcon name={keycap.art} />}</span>
    </button>
  );
});
