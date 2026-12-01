import { LineIcon } from '../../../components/ui/LineIcon';
import { gameSelectors, useGameStore } from '../../../store/gameStore';

export function UptimeChip() {
  const uptime = useGameStore(gameSelectors.uptime);
  return (
    <div className={`status-chip ${uptime > 1 ? '' : 'is-off'}`.trim()} data-in>
      <LineIcon name="bolt" size={16} />
      {uptime > 1 ? `Uptime ×${uptime}` : 'Uptime ×1'}
    </div>
  );
}
