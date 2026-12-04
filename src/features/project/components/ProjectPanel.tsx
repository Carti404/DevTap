import { projectProgressPercent } from '../../../core/project/project';
import { useGameStore } from '../../../store/gameStore';

/** Proyecto activo: la capa frontend avanza con trabajo realizado por taps. */
export function ProjectPanel() {
  const project = useGameStore((s) => s.project);
  const layer = project.layers[project.activeLayer];
  const percent = projectProgressPercent(layer);
  const complete = layer.status === 'complete';

  return (
    <section className={`project-panel${complete ? ' is-complete' : ''}`} data-testid="project-panel" aria-label="Proyecto en construcción">
      <div className="project-copy">
        <div className="project-heading">
          <span>Proyecto final</span>
          <strong>Frontend</strong>
          <b data-testid="frontend-progress-label">{percent}%</b>
        </div>
        <div
          className="project-progress"
          role="progressbar"
          aria-label="Progreso del frontend"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        <p>{complete ? '¡Felicidades! Tu primera interfaz está lista.' : 'Escribe código con las teclas para construir la interfaz.'}</p>
      </div>
      <div className="mini-browser" aria-label="Simulación de página web">
        <div className="mini-browser-bar"><i /><i /><i /></div>
        <div className="mini-page">
          <span className={`mini-nav${percent >= 10 ? ' is-built' : ''}`} />
          <span className={`mini-hero${percent >= 35 ? ' is-built' : ''}`} />
          <span className={`mini-card one${percent >= 60 ? ' is-built' : ''}`} />
          <span className={`mini-card two${percent >= 85 ? ' is-built' : ''}`} />
        </div>
      </div>
    </section>
  );
}
