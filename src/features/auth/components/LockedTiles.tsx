import { GameIcon } from '../../../components/ui/GameIcon';

const TILES = [
  { icon: 'ui/calendar', label: 'Reto diario', locked: true },
  { icon: 'ui/trophy', label: 'Ranking', locked: true },
  { icon: 'ui/network', label: 'Red', locked: false },
  { icon: 'ui/minigame', label: 'Minijuego', locked: true },
] as const;

/** Mosaico de modos en la esquina superior derecha; los bloqueados llevan candado. */
export function LockedTiles() {
  return (
    <div className="locked-tiles" data-in>
      {TILES.map((t) => (
        <span key={t.label} className={`locked-tile ${t.locked ? 'is-locked' : 'is-open'}`} title={t.label} aria-label={`${t.label}${t.locked ? ', bloqueado' : ''}`}>
          <GameIcon name={t.icon} />
          {t.locked && <GameIcon className="tile-lock" name="ui/lock" />}
        </span>
      ))}
    </div>
  );
}
