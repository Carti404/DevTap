import { GameIcon } from '../../../components/ui/GameIcon';
import { formatDecimal } from '../../../core/shared/format';
import { gameSelectors, useGameStore } from '../../../store/gameStore';

export function IncomeBox() {
  const income = useGameStore((s) => formatDecimal(gameSelectors.income(s), 1));
  return (
    <div className="income-box" data-in>
      <span>Ingresos / s</span>
      <strong>
        <GameIcon name="icons/coin" />
        {income}
      </strong>
    </div>
  );
}
