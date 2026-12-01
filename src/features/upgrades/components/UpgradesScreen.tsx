import { UPGRADES } from '../../../core/catalog/upgrades.catalog';
import { IncomeBox } from '../../hud/components/IncomeBox';
import { UpgradeRow } from './UpgradeRow';

export function UpgradesScreen() {
  return (
    <section className="panel-stage" aria-label="Mejoras">
      <div className="stat-row is-center">
        <IncomeBox />
      </div>
      <div className="upgrade-list">
        {UPGRADES.map((upgrade) => (
          <UpgradeRow key={upgrade.id} upgrade={upgrade} />
        ))}
      </div>
    </section>
  );
}
