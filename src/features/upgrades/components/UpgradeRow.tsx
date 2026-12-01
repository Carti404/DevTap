import { useEffect, useRef } from 'react';
import { GameIcon } from '../../../components/ui/GameIcon';
import { PriceButton } from '../../../components/ui/PriceButton';
import { pop } from '../../../components/motion/motion';
import type { UpgradeDefinition } from '../../../core/catalog/upgrades.catalog';
import { formatPrice } from '../../../core/shared/format';
import { useGameStore } from '../../../store/gameStore';
import { useUpgradeView } from '../hooks/useUpgradeView';

/** Fila estilo idle de aeropuerto: icono, nivel, delta en verde, precio y temporizador. */
export function UpgradeRow({ upgrade }: { upgrade: UpgradeDefinition }) {
  const level = useGameStore((s) => s.upgradeLevels[upgrade.id]);
  const buyUpgrade = useGameStore((s) => s.buyUpgrade);
  const row = useRef<HTMLDivElement>(null);
  const view = useUpgradeView(upgrade.id);

  useEffect(() => {
    if (level > 0) pop(row.current?.querySelector('.upgrade-ico') ?? null, 1.3);
  }, [level]);

  return (
    <div className="upgrade-row" ref={row} data-in>
      <GameIcon className="upgrade-ico" name={upgrade.icon} />
      <div className="upgrade-copy">
        <strong>{upgrade.name}</strong>
        <span className="lvl">{`Niv. ${level} / ${upgrade.maxLevel}`}</span>
        <span className="sub">{upgrade.description}</span>
        <span className="delta">{view.isMaxed ? view.current : `${view.current} → ${view.next}`}</span>
      </div>
      <div className="upgrade-buy">
        <PriceButton
          price={view.isMaxed ? 'MÁX' : formatPrice(view.cost)}
          canAfford={view.canAfford}
          disabled={view.isMaxed}
          aria-label={`Mejorar ${upgrade.name} por ${formatPrice(view.cost)} monedas`}
          onClick={() => buyUpgrade(upgrade.id)}
        />
        {view.eta && <span className="timer">{view.eta}</span>}
      </div>
    </div>
  );
}
