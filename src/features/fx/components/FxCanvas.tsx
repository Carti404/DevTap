import { useEffect, useRef } from 'react';
import { reducedMotion } from '../../../components/motion/motion';
import { useSettingsStore } from '../../../store/settingsStore';
import { fxBridge } from '../fxBridge';

function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Lienzo three.js de partículas sobre toda la app. three se carga aparte (import dinámico). */
export function FxCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useSettingsStore((s) => s.reduceMotion);

  useEffect(() => {
    const el = canvas.current;
    const container = el?.parentElement;
    if (!el || !container || reduce || reducedMotion() || !webglAvailable()) return;
    let disposed = false;
    let cleanup = () => {};
    void import('../three/particleField').then(({ ParticleField }) => {
      if (disposed) return;
      const field = new ParticleField(el);
      const fit = () => field.resize(container.clientWidth, container.clientHeight, window.devicePixelRatio || 1);
      fit();
      const observer = new ResizeObserver(fit);
      observer.observe(container);
      fxBridge.attach(field, container);
      cleanup = () => {
        observer.disconnect();
        fxBridge.detach();
        field.dispose();
      };
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, [reduce]);

  return <canvas ref={canvas} className="fx-canvas" aria-hidden="true" />;
}
