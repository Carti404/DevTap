import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';

/**
 * Kit de movimiento de DevTap (mismo enfoque que rs-motion / diner-motion de Resoft):
 * una curva expo.out, animaciones cortas e interrumpibles, solo transform/opacity.
 * Todo respeta movimiento reducido (sistema o ajuste del juego): se aplica el estado final.
 */
let registered = false;
export function ensureGsap(): typeof gsap {
  if (!registered) {
    gsap.registerPlugin(Flip);
    gsap.defaults({ ease: 'expo.out', duration: 0.4, overwrite: 'auto' });
    registered = true;
  }
  return gsap;
}

export function reducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  if (document.documentElement.dataset.motion === 'reduced') return true;
  return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Entrada escalonada de hijos marcados con `data-in` (cambio de vista). */
export function enterStagger(scope: Element | null, selector = '[data-in]'): void {
  if (!scope || reducedMotion()) return;
  const items = Array.from(scope.querySelectorAll(selector)).slice(0, 10);
  if (!items.length) return;
  ensureGsap().fromTo(items, { y: 18, autoAlpha: 0 }, {
    y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.05, ease: 'expo.out', clearProps: 'transform,opacity,visibility',
  });
}

/** Rebote elástico (combo, monedas, fila comprada). */
export function pop(el: Element | null, scale = 1.18): void {
  if (!el || reducedMotion()) return;
  ensureGsap().fromTo(el, { scale }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, .45)' });
}

/** Sacudida corta (fondos insuficientes, crítico). */
export function shake(el: Element | null, px = 8): void {
  if (!el || reducedMotion()) return;
  ensureGsap().fromTo(el, { x: 0 }, {
    keyframes: [{ x: -px }, { x: px }, { x: -px * 0.6 }, { x: px * 0.4 }, { x: 0 }], duration: 0.42, ease: 'none',
  });
}

/** Diálogo: escala .94 → 1 con resorte corto. */
export function dialogIn(el: Element | null): void {
  if (!el || reducedMotion()) return;
  ensureGsap().fromTo(el, { scale: 0.94, y: 24, autoAlpha: 0 }, {
    scale: 1, y: 0, autoAlpha: 1, duration: 0.45, ease: 'back.out(1.6)', clearProps: 'transform',
  });
}

export function captureFlip(targets: string | Element): Flip.FlipState | null {
  if (reducedMotion()) return null;
  ensureGsap();
  return Flip.getState(targets);
}

export function playFlip(state: Flip.FlipState | null): void {
  if (!state || reducedMotion()) return;
  Flip.from(state, { duration: 0.45, ease: 'expo.out' });
}
