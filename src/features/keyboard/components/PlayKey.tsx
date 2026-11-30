import { forwardRef, type PointerEvent } from 'react';
import { GameIcon } from '../../../components/ui/GameIcon';
import type { KeycapDefinition } from '../../../core/catalog/keycaps.catalog';

interface PlayKeyProps {
  keycap: KeycapDefinition;
  onPress: (event: PointerEvent<HTMLButtonElement>) => void;
}

/** Tecla de juego plana (no keycap con brillo): cara sólida y canto de 6 px. */
export const PlayKey = forwardRef<HTMLButtonElement, PlayKeyProps>(function PlayKey({ keycap, onPress }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={`play-key face-${keycap.face}`}
      aria-label={`Tecla ${keycap.name}`}
      data-testid={`key-${keycap.id}`}
      onPointerDown={onPress}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="play-key-glyph">{keycap.glyph ?? <GameIcon name={keycap.art} />}</span>
    </button>
  );
});
