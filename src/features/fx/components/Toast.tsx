import { useEffect, useRef, useState } from 'react';
import { ensureGsap, reducedMotion } from '../../../components/motion/motion';
import { useUiStore } from '../../../store/uiStore';

/** Aviso corto que sube con resorte y se va solo (avisoIn de rs-motion). */
export function Toast() {
  const toast = useUiStore((s) => s.toast);
  const [visible, setVisible] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!toast) return;
    setVisible(toast.text);
    const timer = window.setTimeout(() => setVisible(null), 1800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!visible || !ref.current || reducedMotion()) return;
    ensureGsap().fromTo(ref.current, { y: 20, autoAlpha: 0, scale: 0.97 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(1.6)' });
  }, [visible, toast]);

  if (!visible) return null;
  return (
    <div ref={ref} className="toast" role="status">
      {visible}
    </div>
  );
}
