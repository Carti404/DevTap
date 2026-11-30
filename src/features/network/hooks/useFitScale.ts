import { useLayoutEffect, useRef, useState } from 'react';

/** Escala un lienzo lógico (p. ej. 350×340) para que quepa en su contenedor sin pasar de `max`. */
export function useFitScale(width: number, height: number, max = 1.25) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const fit = () => {
      const pad = 16;
      const next = Math.min(max, (el.clientWidth - pad) / width, (el.clientHeight - pad) / height);
      setScale(Number.isFinite(next) && next > 0 ? next : 1);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width, height, max]);

  return { frame, scale };
}
