import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../../../components/motion/motion';
import { gameEvents, type GameEvent } from '../../../store/gameEvents';
import { useSettingsStore } from '../../../store/settingsStore';
import { PIXEL_ANIMATIONS, pixelAnimationDuration, type PixelAnimationId } from '../pixelAnimationCatalog';
import { PixelSprite } from './PixelSprite';

interface ActivePixelFx {
  id: number;
  animation: PixelAnimationId;
  x: number;
  y: number;
}

const MAX_ACTIVE_FX = 12;
const TAP_FX_INTERVAL_MS = 150;

const $ = (selector: string) => document.querySelector(selector);
const actor = () => (document.activeElement instanceof HTMLElement ? document.activeElement : null);

/** Capa DOM ligera para efectos pixel art disparados por el bus de eventos del juego. */
export function PixelFxLayer() {
  const host = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);
  const lastTapFxAt = useRef(0);
  const timers = useRef<number[]>([]);
  const [active, setActive] = useState<ActivePixelFx[]>([]);

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    const toLocal = (x: number, y: number) => {
      const box = host.current?.getBoundingClientRect();
      return box ? { x: x - box.left, y: y - box.top } : { x, y };
    };
    const centerOf = (el: Element | null) => {
      const hostBox = host.current?.getBoundingClientRect();
      if (!el || !hostBox) return { x: (hostBox?.width ?? 0) / 2, y: (hostBox?.height ?? 0) / 2 };
      const box = el.getBoundingClientRect();
      return { x: box.left + box.width / 2 - hostBox.left, y: box.top + box.height / 2 - hostBox.top };
    };
    const spawn = (animation: PixelAnimationId, x: number, y: number) => {
      if (useSettingsStore.getState().reduceMotion || reducedMotion()) return;
      const id = ++nextId.current;
      setActive((current) => [...current.slice(-MAX_ACTIVE_FX + 1), { id, animation, x, y }]);
      const timer = window.setTimeout(() => {
        timers.current = timers.current.filter((pending) => pending !== timer);
        setActive((current) => current.filter((fx) => fx.id !== id));
      }, pixelAnimationDuration(animation) + 90);
      timers.current.push(timer);
    };
    const react = (event: GameEvent) => {
      switch (event.type) {
        case 'tap': {
          const now = window.performance.now();
          if (!event.origin || (!event.critical && (event.combo >= 5 || now - lastTapFxAt.current < TAP_FX_INTERVAL_MS))) return;
          lastTapFxAt.current = now;
          const point = toLocal(event.origin.x, event.origin.y);
          return spawn(event.critical ? 'critBurst' : 'tapSpark', point.x, point.y);
        }
        case 'comboUp': {
          const point = centerOf($('.combo-pill'));
          return spawn('comboFlame', point.x, point.y - 8);
        }
        case 'levelUp': {
          const point = centerOf($('.level-btn'));
          return spawn('levelUp', point.x, point.y);
        }
        case 'purchase': {
          const point = centerOf(actor());
          return spawn('purchaseBurst', point.x, point.y);
        }
        case 'nodeOnline': {
          const point = centerOf($(`[data-node="${event.id}"]`));
          return spawn('purchaseBurst', point.x, point.y);
        }
        case 'packOpened': {
          const point = centerOf($('.modal-card'));
          return spawn('levelUp', point.x, point.y);
        }
      }
    };
    return gameEvents.subscribe(react);
  }, []);

  return (
    <div ref={host} className="pixel-fx-layer" aria-hidden="true">
      {active.map((fx) => (
        <span key={fx.id} className="pixel-fx" style={{ left: fx.x, top: fx.y }}>
          <PixelSprite animation={PIXEL_ANIMATIONS[fx.animation]} />
        </span>
      ))}
    </div>
  );
}
