import { GameIcon } from '../../../components/ui/GameIcon';
import { gameSelectors, useGameStore } from '../../../store/gameStore';

export function UptimeChip() {
  const uptime = useGameStore(gameSelectors.uptime);
  return (
    <div className={`status-chip ${uptime > 1 ? '' : 'is-off'}`.trim()} data-in>
      <GameIcon name="icons/bolt" />
      {uptime > 1 ? `Uptime ×${uptime}` : 'Uptime ×1'}
    </div>
  );
}
