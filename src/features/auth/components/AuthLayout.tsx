import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { enterStagger } from '../../../components/motion/motion';
import { ThemeToggle } from '../../../components/ui/ThemeToggle';
import { Wordmark } from '../../../components/ui/Wordmark';
import { AuthHero } from './AuthHero';

interface AuthLayoutProps {
  label: string;
  title: string;
  subtitle: string;
  badge?: string;
  hero?: [string, string];
  children: ReactNode;
}

/** Marco común de Login, Registro, Verificación y Recuperación (estilo SpyderQ v2 con paleta DevTap). */
export function AuthLayout({ label, title, subtitle, badge, hero = ['Escribe código.', 'Sube de nivel.'], children }: AuthLayoutProps) {
  const card = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => enterStagger(card.current), []);

  return (
    <section className="auth-screen" aria-label={label}>
      <AuthHero line1={hero[0]} line2={hero[1]} />
      <div className="auth-brand">
        <div>
          <Wordmark />
          <p className="auth-tagline">El idle clicker para devs</p>
        </div>
        <ThemeToggle />
      </div>
      <div className="auth-card" ref={card}>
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
