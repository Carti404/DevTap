import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { enterStagger } from '../../../components/motion/motion';
import { KeycapLogo } from '../../../components/ui/KeycapLogo';
import { ThemeToggle } from '../../../components/ui/ThemeToggle';
import { AuthHero } from './AuthHero';

export interface AuthScene {
  /** Comando que «teclea» el monitor. */
  command: string;
  lines: [string, string];
  /** Lo que dice Bit en su globo. */
  bubble: string;
}

interface AuthLayoutProps {
  label: string;
  /** Pestaña de archivo de la tarjeta (firma «IDE»), p. ej. `login.tsx`. */
  file: string;
  title: string;
  subtitle: string;
  badge?: string;
  scene?: AuthScene;
  children: ReactNode;
}

const DEFAULT_SCENE: AuthScene = { command: 'npm run carrera', lines: ['✓ café cargado', 'listo para programar'], bubble: '¡Hola, dev!' };

/** Pantalla de título estilo «Arcade IDE»: logo de keycaps, monitor con Bit y tarjeta-archivo con el formulario. */
export function AuthLayout({ label, file, title, subtitle, badge, scene = DEFAULT_SCENE, children }: AuthLayoutProps) {
  const card = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => enterStagger(card.current), []);

  return (
    <section className="auth-screen" aria-label={label}>
      <div className="auth-top">
        <span className="pixel-tag">IDLE CLICKER · DEVS</span>
        <ThemeToggle />
      </div>
      <KeycapLogo />
      <AuthHero command={scene.command} lines={scene.lines} bubble={scene.bubble} />
      <div className="file-card" ref={card}>
        <div className="file-tab" aria-hidden="true">
          <i className="file-dot" />
          {file}
        </div>
        <header className="auth-card-head" data-in>
          <h1>{title}</h1>
          {badge && <span className="auth-badge">{badge}</span>}
          <p>{subtitle}</p>
        </header>
        {children}
      </div>
    </section>
  );
}
