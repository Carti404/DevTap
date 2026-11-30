import { useEffect, useRef, useState } from 'react';
import { COMBO_WINDOW_MS } from '../../../core/economy/economy';
import { gameSelectors, useGameStore } from '../../../store/gameStore';
import { useReducedMotion } from '../../settings/hooks/useReducedMotion';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Calor visual 0–1 del combo: se enciende desde ×5 y se enfría gradualmente al dejar de teclear. */
export function useComboHeat(): number {
  const combo = useGameStore(gameSelectors.combo);
  const comboExpiresAt = useGameStore((s) => s.comboExpiresAt);
  const reduce = useReducedMotion();
  const [heat, setHeat] = useState(0);
  const live = useRef({ combo, comboExpiresAt });

  useEffect(() => {
    live.current = { combo, comboExpiresAt };
  }, [combo, comboExpiresAt]);

  useEffect(() => {
    if (reduce) {
      setHeat(0);
      return undefined;
    }
    const timer = window.setInterval(() => {
      const current = live.current;
      const remaining = clamp((current.comboExpiresAt - Date.now()) / COMBO_WINDOW_MS);
      const strength = current.combo >= 5 ? 0.45 + 0.55 * clamp((current.combo - 5) / 3) : 0;
      const target = strength * remaining;
      setHeat((current) => (target > current ? current + (target - current) * 0.42 : Math.max(target, current - 0.045)));
    }, 80);
    return () => window.clearInterval(timer);
  }, [reduce]);

  return reduce ? 0 : heat;
}
