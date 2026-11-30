import { useEffect, useState } from 'react';
import { useSettingsStore } from '../../../store/settingsStore';

const QUERY = '(prefers-reduced-motion: reduce)';

function systemReducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  return !!window.matchMedia?.(QUERY).matches;
}

/** Preferencia efectiva de movimiento reducido: ajuste del jugador o cambio vivo del sistema. */
export function useReducedMotion(): boolean {
  const reduce = useSettingsStore((s) => s.reduceMotion);
  const [system, setSystem] = useState(systemReducedMotion);

  useEffect(() => {
    const media = window.matchMedia?.(QUERY);
    if (!media) return undefined;
    const update = () => setSystem(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return reduce || system;
}
