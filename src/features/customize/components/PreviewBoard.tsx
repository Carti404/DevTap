import { GameIcon } from '../../../components/ui/GameIcon';
import { findKeycap } from '../../../core/catalog/keycaps.catalog';
import { useGameStore } from '../../../store/gameStore';

/** Vista previa del set equipado (las mismas caras que las teclas de juego). */
export function PreviewBoard() {
  const equipped = useGameStore((s) => s.equippedKeys);
  const first = findKeycap(equipped[0]);

  return (
    <div className="preview-board" data-in>
      <span className="preview-label">{`Set activo · ${first.name}`}</span>
      <div className="preview-keys">
        {equipped.map((id, slot) => {
          const keycap = findKeycap(id);
          return (
            <span key={`${slot}-${id}`} className={`mini-key face-${slot === 0 && keycap.face === 'blue' ? 'white' : keycap.face}`}>
              {keycap.glyph ?? <GameIcon name={keycap.art} label={keycap.name} />}
            </span>
          );
        })}
      </div>
    </div>
  );
}
