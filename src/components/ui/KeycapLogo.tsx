import { useEffect, useRef } from 'react';
import { ensureGsap, reducedMotion } from '../motion/motion';

const LETTERS = ['D', 'E', 'V', 'T', 'A', 'P'] as const;
const TONES = ['blue', 'mint', 'yellow', 'coral', 'violet', 'blue'] as const;

/**
 * Firma visual de DevTap v3: el nombre escrito con seis keycaps de colores que se «teclean»
 * en secuencia al aparecer. Reemplaza al wordmark espaciado que se recortaba en pantallas angostas.
 */
export function KeycapLogo({ size = 'lg' }: { size?: 'lg' | 'sm' }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || reducedMotion()) return undefined;
    const keys = el.querySelectorAll<HTMLElement>('.kc-key');
    const gsap = ensureGsap();
    const tl = gsap.timeline({ delay: 0.15 });
    tl.from(keys, { y: -26, autoAlpha: 0, rotate: () => gsap.utils.random(-14, 14), duration: 0.55, stagger: 0.07, ease: 'back.out(2.2)', clearProps: 'all' });
    keys.forEach((key, i) => {
      const at = 0.75 + i * 0.09;
      tl.to(key, { y: 4, duration: 0.07, ease: 'power2.in', onStart: () => key.classList.add('is-down') }, at)
        .to(key, { y: 0, duration: 0.22, ease: 'back.out(3)', clearProps: 'transform', onStart: () => key.classList.remove('is-down') }, at + 0.07);
    });
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div className={`kc-logo is-${size}`} ref={root} role="img" aria-label="DevTap">
      {LETTERS.map((letter, i) => (
        <span key={i} className={`kc-key tone-${TONES[i]}`} aria-hidden="true">
          <span className="kc-cap">{letter}</span>
        </span>
      ))}
    </div>
  );
}
