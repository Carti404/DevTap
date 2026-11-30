import { GameIcon } from '../../../components/ui/GameIcon';
import type { PackDefinition } from '../../../core/catalog/shop.catalog';

interface PackCardProps {
  pack: PackDefinition;
  selected: boolean;
  onSelect: () => void;
}

export function PackCard({ pack, selected, onSelect }: PackCardProps) {
  return (
    <button
      type="button"
      className={`pack-card ${pack.id === 'legendary' ? 'is-on' : 'is-off'} ${selected ? 'is-selected' : ''}`.trim()}
      aria-pressed={selected}
      onClick={onSelect}
    >
      {selected && pack.art && <GameIcon name={pack.art} />}
      <strong>{pack.name}</strong>
      {!selected && <p>{pack.blurb}</p>}
      <span className="pack-cost">
        <GameIcon name={pack.currency === 'btc' ? 'icons/btc' : 'icons/coin'} />
        {pack.cost.toLocaleString('en-US')}
      </span>
    </button>
  );
}
