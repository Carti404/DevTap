import { useLayoutEffect, useRef } from 'react';
import { ensureGsap, reducedMotion } from '../motion/motion';

interface ProgressBarProps {
  value: number;
  max: number;
  label: string;
}

/** Barra naranja plana con conteo centrado. Se llena con GSAP al aparecer. */
export function ProgressBar({ value, max, label }: ProgressBarProps) {
  const fill = useRef<HTMLElement>(null);
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

  useLayoutEffect(() => {
    if (!fill.current || reducedMotion()) return;
    ensureGsap().fromTo(fill.current, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'expo.out', delay: 0.15 });
  }, [pct]);

  return (
    <div className="bar-flat" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <i ref={fill} style={{ width: `${pct}%` }} />
      <span>{`${value} / ${max}`}</span>
    </div>
  );
}
