import { useEffect, useRef } from 'react';
import { ensureGsap, reducedMotion } from '../../../components/motion/motion';
import { PixelCompanion } from '../../pixelart/components/PixelCompanion';
import { useReducedMotion } from '../../settings/hooks/useReducedMotion';
import { startMatrixRain } from '../lib/matrixRain';

/** Banner de bienvenida: lluvia de código, titular grande y Bit (el robot pixelado, sin cambios). */
export function AuthHero({ line1, line2 }: { line1: string; line2: string }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = canvas.current;
    const box = host.current;
    if (!el || !box || reduce) return undefined;
    return startMatrixRain(el, box);
  }, [reduce]);

  useEffect(() => {
    const el = host.current;
    if (!el || reducedMotion()) return undefined;
    const tween = ensureGsap().fromTo(el.querySelectorAll('.auth-hero-line'), { y: 22, autoAlpha: 0 }, {
      y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08, ease: 'expo.out', clearProps: 'transform,opacity,visibility',
    });
    return () => {
      tween.kill();
    };
  }, []);

  return (
    <div className="auth-hero" ref={host}>
      <canvas ref={canvas} className="matrix-rain" aria-hidden="true" />
      <i className="auth-hero-orb" aria-hidden="true" />
      <h2 className="auth-hero-title">
        <span className="auth-hero-line">{line1}</span>
        <span className="auth-hero-line is-accent">{line2}</span>
      </h2>
      <div className="auth-hero-bot">
        <PixelCompanion />
      </div>
    </div>
  );
}
