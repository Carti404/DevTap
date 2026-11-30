import { IncomeBox } from '../../hud/components/IncomeBox';
import { UptimeChip } from '../../hud/components/UptimeChip';
import { NetworkMap } from './NetworkMap';

export function NetworkScreen() {
  return (
    <section className="panel-stage" aria-label="Red">
      <div className="stat-row">
        <UptimeChip />
        <IncomeBox />
      </div>
      <NetworkMap />
    </section>
  );
}
