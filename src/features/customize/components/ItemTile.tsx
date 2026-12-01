import { GameIcon } from '../../../components/ui/GameIcon';
import { LineIcon } from '../../../components/ui/LineIcon';

interface ItemTileProps {
  art: string | null;
  label: string;
  caption?: string;
  isOn: boolean;
  isLocked: boolean;
  onSelect: () => void;
}

/** Casilla de la retícula: equipado (check), bloqueado (candado) o disponible. */
export function ItemTile({ art, label, caption, isOn, isLocked, onSelect }: ItemTileProps) {
  const state = isLocked ? 'bloqueado' : isOn ? 'equipado' : 'disponible';
  return (
    <button
      type="button"
      className={`item-tile ${isOn ? 'is-on' : ''} ${isLocked ? 'is-locked' : ''}`.trim()}
      aria-label={`${label}, ${state}`}
      aria-pressed={isOn}
      onClick={onSelect}
      data-in
    >
      {art ? <GameIcon name={art} /> : <span className="tile-text">{label}</span>}
      {caption && <span className="tile-caption">{caption}</span>}
      {isOn && <LineIcon className="tick" name="check" size={18} />}
      {isLocked && <LineIcon className="lock" name="lock" size={18} />}
    </button>
  );
}
