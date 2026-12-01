import { LineIcon, type LineIconName } from '../../../components/ui/LineIcon';

const TILES: readonly { icon: LineIconName; label: string; locked: boolean }[] = [
  { icon: 'star', label: 'Reto diario', locked: true },
  { icon: 'trophy', label: 'Ranking', locked: true },
  { icon: 'network', label: 'Red', locked: false },
  { icon: 'gamepad', label: 'Minijuego', locked: true },
];

/** Mosaico de modos en la esquina superior derecha; los bloqueados llevan candado. */
export function LockedTiles() {
  return (
    <div className="locked-tiles" data-in>
      {TILES.map((t) => (
        <span key={t.label} className={`locked-tile ${t.locked ? 'is-locked' : 'is-open'}`} title={t.label} aria-label={`${t.label}${t.locked ? ', bloqueado' : ''}`}>
          <LineIcon name={t.icon} size={22} />
          {t.locked && <LineIcon className="tile-lock" name="lock" size={14} />}
        </span>
      ))}
    </div>
  );
}
