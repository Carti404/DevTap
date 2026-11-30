import { getCareerLevel } from '../../../core/progression/progression';
import { useGameStore } from '../../../store/gameStore';

const nodes = [
  { id: 'client', label: 'client', x: 8, y: 48, state: 'online' },
  { id: 'api', label: 'api', x: 38, y: 20, state: 'idle' },
  { id: 'db', label: 'db', x: 62, y: 58, state: 'idle' },
  { id: 'cdn', label: 'cdn', x: 84, y: 28, state: 'offline' },
];

export function NetworkPreview() {
  const xp = useGameStore((state) => state.xp);
  const career = getCareerLevel(xp);
  const isLocked = career.level < 3;

  return (
    <section className="side-card network-card">
      <div className="card-heading compact">
        <div>
          <p className="eyebrow">Vista 2</p>
          <h2>Redes y servidores</h2>
        </div>
        <span className={`status-pill ${isLocked ? 'status-locked' : 'status-ready'}`}>
          {isLocked ? 'bloqueado' : 'listo'}
        </span>
      </div>

      <div className="network-map" aria-label="Vista previa de topología de red">
        <svg className="network-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M12 52 C 24 42, 28 28, 41 25" />
          <path d="M43 29 C 52 38, 55 52, 64 60" />
          <path d="M66 56 C 75 48, 78 38, 86 32" />
        </svg>

        {nodes.map((node) => (
          <div
            key={node.id}
            className={`network-node network-node-${node.state}`}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
          >
            <span />
            <p>{node.label}</p>
          </div>
        ))}

        {isLocked && (
          <div className="network-lock">
            <span>◌</span>
            <strong>Desbloquea en Becario</strong>
            <p>Nivel 3 · 1,450 XP</p>
          </div>
        )}
      </div>

      <div className="uptime-preview">
        <span>Uptime potencial</span>
        <strong>x2 — x5</strong>
      </div>
    </section>
  );
}
