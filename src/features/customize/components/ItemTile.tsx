import { GameIcon } from '../../../components/ui/GameIcon';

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
      {isOn && <GameIcon className="tick" name="ui/check" label="Equipado" />}
      {isLocked && <GameIcon className="lock" name="ui/lock" label="Bloqueado" />}
    </button>
  );
}
