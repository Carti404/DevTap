import { formatBits, formatDecimal, formatXp } from '../../../core/shared/format';
import { getCareerLevel } from '../../../core/progression/progression';
import { useGameStore } from '../../../store/gameStore';

export function Hud() {
  const coins = useGameStore((state) => state.coins);
  const bits = useGameStore((state) => state.bits);
  const xp = useGameStore((state) => state.xp);
  const totalTaps = useGameStore((state) => state.totalTaps);
  const career = getCareerLevel(xp);

  return (
    <header className="hud">
      <div className="brand-block">
        <div className="brand-icon">⌘</div>
        <div>
          <p className="eyebrow">DevTap Studio</p>
          <h1>DevTap</h1>
        </div>
      </div>

      <div className="resource-grid" aria-label="Recursos del jugador">
        <section className="resource-card coins-card">
          <span className="resource-icon">◉</span>
          <div>
            <p>Monedas</p>
            <strong>{formatDecimal(coins)}</strong>
          </div>
        </section>

        <section className="resource-card bits-card">
          <span className="resource-icon">◆</span>
          <div>
            <p>Bits</p>
            <strong>{formatBits(bits)}</strong>
          </div>
        </section>

        <section className="resource-card xp-card">
          <span className="resource-icon">✦</span>
          <div>
            <p>XP total</p>
            <strong>{formatXp(xp)}</strong>
          </div>
        </section>

        <section className="resource-card rank-card">
          <span className="resource-icon">◈</span>
          <div>
            <p>Cargo actual</p>
            <strong>{career.title}</strong>
          </div>
        </section>
      </div>

      <div className="session-chip" title="Cantidad total de taps manuales">
        <span>{totalTaps}</span>
        taps
      </div>
    </header>
  );
}
