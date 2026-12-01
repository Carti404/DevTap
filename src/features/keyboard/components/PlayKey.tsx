import { forwardRef, type CSSProperties, type PointerEvent } from 'react';
import { GameIcon } from '../../../components/ui/GameIcon';
import type { KeycapDefinition } from '../../../core/catalog/keycaps.catalog';
import { gameSelectors, useGameStore } from '../../../store/gameStore';
import { FlameCanvas } from '../../fx/components/FlameCanvas';

interface PlayKeyProps {
  keycap: KeycapDefinition;
  onPress: (event: PointerEvent<HTMLButtonElement>) => void;
  heat: number;
}

/** Tecla de juego táctil con halo energético y flamas luminosas limpias al encenderse el combo. */
export const PlayKey = forwardRef<HTMLButtonElement, PlayKeyProps>(function PlayKey({ keycap, onPress, heat }, ref) {
  const combo = useGameStore(gameSelectors.combo);
  const burning = heat > 0.03;
  const blazing = combo >= 10 && burning;
  const style = { '--heat': heat.toFixed(2) } as CSSProperties;
  return (
    <button
      ref={ref}
      type="button"
      className={`play-key face-${keycap.face}${burning ? ' is-burning' : ''}${blazing ? ' is-blazing' : ''}`}
      style={style}
      aria-label={`Tecla ${keycap.name}`}
      data-testid={`key-${keycap.id}`}
      onPointerDown={onPress}
      onContextMenu={(e) => e.preventDefault()}
    >
      {burning && (
        <span className="play-key-flame" aria-hidden="true">
          <FlameCanvas heat={heat} variant="key" blazing={blazing} />
        </span>
      )}
      <span className="play-key-glyph">{keycap.glyph ?? <GameIcon name={keycap.art} />}</span>
    </button>
  );
});
