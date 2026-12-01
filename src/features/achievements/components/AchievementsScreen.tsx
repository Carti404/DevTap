import { GameIcon } from '../../../components/ui/GameIcon';
import { StickerIcon } from '../../../components/ui/StickerIcon';
import { ProgressBar } from '../../../components/ui/ProgressBar';
import { ACHIEVEMENTS, ACHIEVEMENTS_TOTAL } from '../../../core/catalog/achievements.catalog';
import { useAchievementProgress } from '../hooks/useAchievementProgress';

/** Logros: recuento centrado y filas con barra naranja. */
export function AchievementsScreen() {
  const progress = useAchievementProgress();
  const done = progress.filter((value, i) => value >= ACHIEVEMENTS[i].target).length;

  return (
    <section className="panel-stage" aria-label="Logros">
      <div className="stat-row is-center">
        <span className="pill-stat" data-in>
          <StickerIcon name="trophy" size={18} />
          {`Desbloqueados ${done} / ${ACHIEVEMENTS_TOTAL}`}
        </span>
      </div>
      <div className="achieve-list clean-panel">
        {ACHIEVEMENTS.map((a, i) => (
          <div className="achieve-row" key={a.id} data-in>
            <div>
              <strong>{a.title}</strong>
              <ProgressBar value={progress[i]} max={a.target} label={a.title} />
            </div>
            <GameIcon name={a.icon} />
          </div>
        ))}
      </div>
    </section>
  );
}
