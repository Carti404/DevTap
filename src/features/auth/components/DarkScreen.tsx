import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { enterStagger } from '../../../components/motion/motion';
import { LockedTiles } from './LockedTiles';
import { SquaresBackdrop } from './SquaresBackdrop';

/** Marco común de Login, Registro y Ajustes (estilo Colorma con paleta DevTap). */
export function DarkScreen({ label, children }: { label: string; children: ReactNode }) {
  const body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => enterStagger(body.current), []);

  return (
    <section className="dark-screen" aria-label={label}>
      <SquaresBackdrop />
      <LockedTiles />
      <div className="dark-body" ref={body}>
        {children}
      </div>
    </section>
  );
}
