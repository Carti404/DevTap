import { formatXp } from '../../../core/shared/format';
import { CAREER_LEVELS, getLevelProgress } from '../../../core/progression/progression';
import { useGameStore } from '../../../store/gameStore';

export function ProgressPanel() {
  const xp = useGameStore((state) => state.xp);
  const progress = getLevelProgress(xp);

  return (
    <section className="side-card progress-card">
      <div className="card-heading">
        <div>
          <p className="eyebrow">Carrera profesional</p>
          <h2>{progress.current.title}</h2>
        </div>
        <span className="level-badge">Nv. {progress.current.level}</span>
      </div>

      <div className="progress-copy">
        <span>{formatXp(progress.xpIntoLevel)} XP</span>
        <span>
          {progress.isMaxLevel ? 'CTO alcanzado' : `${formatXp(progress.xpNeededForNext)} XP para avanzar`}
        </span>
      </div>

      <div className="career-progress-bar">
        <div style={{ width: `${progress.progress * 100}%` }} />
      </div>

      {!progress.isMaxLevel && progress.next && (
        <div className="next-unlock">
          <span className="unlock-icon">▸</span>
          <div>
            <p>Siguiente: {progress.next.title}</p>
            <strong>{progress.next.unlock}</strong>
          </div>
        </div>
      )}

      <div className="career-roadmap">
        {CAREER_LEVELS.slice(0, 6).map((level) => {
          const state = level.level < progress.current.level ? 'done' : level.level === progress.current.level ? 'active' : 'locked';

          return (
            <div key={level.level} className={`roadmap-step roadmap-${state}`}>
              <span>{level.level}</span>
              <p>{level.title}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
