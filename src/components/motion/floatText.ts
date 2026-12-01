import { ensureGsap, reducedMotion } from './motion';

export type FloatTone = 'coin' | 'crit' | 'bad' | 'info';

/** Texto flotante tipo «+12» que sube y se desvanece desde un punto de pantalla (patrón game-fx de Resoft). */
export function floatAt(x: number, y: number, text: string, tone: FloatTone = 'coin'): void {
  if (typeof document === 'undefined') return;
  const host = document.querySelector('.app') ?? document.body;
  const box = host.getBoundingClientRect();
  const el = document.createElement('span');
  el.className = `fx-float is-${tone}`;
  el.textContent = text;
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, { left: `${x - box.left}px`, top: `${y - box.top}px` });
  host.appendChild(el);
  if (reducedMotion()) {
    window.setTimeout(() => el.remove(), 600);
    return;
  }
  const gsap = ensureGsap();
  const drift = (Math.random() - 0.5) * 36;
  gsap.fromTo(el, { xPercent: -50, yPercent: -50, y: 0, x: 0, scale: 0.6, autoAlpha: 0 }, {
    y: -56, x: drift, scale: tone === 'crit' ? 1.25 : 1, autoAlpha: 1, duration: 0.4, ease: 'back.out(2.4)',
    onComplete: () => {
      gsap.to(el, { y: -92, autoAlpha: 0, duration: 0.45, ease: 'power2.in', onComplete: () => el.remove() });
    },
  });
}

export function floatFrom(target: Element | null, text: string, tone: FloatTone = 'coin'): void {
  if (!target) return;
  const r = target.getBoundingClientRect();
  floatAt(r.left + r.width / 2, r.top + r.height / 2, text, tone);
}
