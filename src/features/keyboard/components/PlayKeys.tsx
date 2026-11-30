import { useEffect, useRef, type PointerEvent } from 'react';
import { ensureGsap, reducedMotion } from '../../../components/motion/motion';
import { findKeycap } from '../../../core/catalog/keycaps.catalog';
import { gameSelectors, useGameStore } from '../../../store/gameStore';
import { useReducedMotion } from '../../settings/hooks/useReducedMotion';
import { PlayKey } from './PlayKey';

const LEFT_KEYS = new Set(['f', 'a', 'arrowleft']);
const RIGHT_KEYS = new Set(['j', 'l', 'arrowright']);

function squash(el: HTMLElement | null): void {
  if (!el || reducedMotion()) return;
  const glyph = el.querySelector('.play-key-glyph');
  ensureGsap().fromTo(glyph, { scale: 0.82, rotate: -4 }, { scale: 1, rotate: 0, duration: 0.5, ease: 'elastic.out(1.1, .4)' });
}

/** Las dos teclas equipadas. Pulsar = tap. En escritorio también F/J o ←/→. */
export function PlayKeys() {
  const equipped = useGameStore((s) => s.equippedKeys);
  const tap = useGameStore((s) => s.tap);
  const combo = useGameStore(gameSelectors.combo);
  const reduce = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const press = (slot: 0 | 1, x?: number, y?: number) => {
    const el = refs.current[slot];
    const box = el?.getBoundingClientRect();
    squash(el ?? null);
    tap(equipped[slot], { x: x ?? (box ? box.left + box.width / 2 : 0), y: y ?? (box ? box.top + 12 : 0) });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey) return;
      const key = e.key.toLowerCase();
      const slot = LEFT_KEYS.has(key) ? 0 : RIGHT_KEYS.has(key) ? 1 : null;
      if (slot === null) return;
      const el = refs.current[slot];
      el?.classList.add('is-pressed');
      window.setTimeout(() => el?.classList.remove('is-pressed'), 110);
      press(slot);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onPointer = (slot: 0 | 1) => (e: PointerEvent<HTMLButtonElement>) => press(slot, e.clientX, e.clientY);

  return (
    <div className="play-keys" data-in>
      {equipped.map((id, slot) => (
        <PlayKey
          key={`${slot}-${id}`}
          ref={(el) => {
            refs.current[slot] = el;
          }}
          keycap={findKeycap(id)}
          burning={!reduce && combo >= 5}
          onPress={onPointer(slot as 0 | 1)}
        />
      ))}
    </div>
  );
}
