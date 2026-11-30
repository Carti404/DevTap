import { useEffect, useRef } from 'react';
import { ensureGsap, reducedMotion } from '../../../components/motion/motion';
import { BOTTOM_CLUSTER, DRIFT_COLORS, TOP_CLUSTER, type ClusterCell } from '../lib/squareClusters';

function Cluster({ cells, corner }: { cells: ClusterCell[]; corner: 'top' | 'bottom' }) {
  return (
    <div className={`sq-cluster is-${corner}`} aria-hidden="true">
      {cells.map((c) => (
        <i key={`${c.row}-${c.col}`} className="sq" style={{ background: c.color, gridRow: c.row + 1, gridColumn: c.col + 1 }} />
      ))}
    </div>
  );
}

/** Fondo oscuro con racimos de cuadros (GSAP) y cuadritos flotantes (three.js). */
export function SquaresBackdrop() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || reducedMotion()) return;
    const gsap = ensureGsap();
    const squares = el.querySelectorAll('.sq');
    const intro = gsap.from(squares, { scale: 0, autoAlpha: 0, duration: 0.6, ease: 'back.out(2)', stagger: { each: 0.025, from: 'random' } });
    const bob = gsap.to(squares, {
      y: () => -2 - Math.random() * 4, duration: () => 1.6 + Math.random() * 1.4, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 0.8,
    });
    return () => {
      intro.kill();
      bob.kill();
    };
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const host = root.current;
    if (!el || !host || reducedMotion()) return;
    let cleanup = () => {};
    let disposed = false;
    void import('../../fx/three/squareDrift').then(({ SquareDrift }) => {
      if (disposed) return;
      const drift = new SquareDrift(el, DRIFT_COLORS);
      const fit = () => drift.resize(host.clientWidth, host.clientHeight, window.devicePixelRatio || 1);
      const visibility = () => (document.hidden ? drift.stop() : drift.start());
      fit();
      drift.start();
      const observer = new ResizeObserver(fit);
      observer.observe(host);
      document.addEventListener('visibilitychange', visibility);
      cleanup = () => {
        observer.disconnect();
        document.removeEventListener('visibilitychange', visibility);
        drift.dispose();
      };
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div className="sq-backdrop" ref={root} aria-hidden="true">
      <canvas ref={canvas} className="sq-drift" />
      <Cluster cells={TOP_CLUSTER} corner="top" />
      <Cluster cells={BOTTOM_CLUSTER} corner="bottom" />
    </div>
  );
}
