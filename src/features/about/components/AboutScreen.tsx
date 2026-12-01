import { LineIcon } from '../../../components/ui/LineIcon';

/** Pantalla informativa «Acerca de» accesible desde el menú lateral. */
export function AboutScreen() {
  return (
    <section className="panel-stage about-stage" aria-label="Acerca de">
      <div className="hero-card about-hero" data-in>
        <span className="about-badge">
          <LineIcon name="gamepad" size={32} />
        </span>
        <div>
          <strong>DevTap</strong>
          <p>Idle clicker sobre carrera de ingeniería de software, combos de código y redes de servidores.</p>
        </div>
      </div>

      <div className="clean-panel about-card" data-in>
        <div className="about-row">
          <span>Versión</span>
          <strong>0.2.0</strong>
        </div>
        <div className="about-row">
          <span>Iconos de interfaz</span>
          <strong>Kenney Game Icons (CC0)</strong>
        </div>
        <div className="about-row">
          <span>Motor visual</span>
          <strong>React · GSAP · Three.js</strong>
        </div>
      </div>
    </section>
  );
}
