import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useGameStore } from '../../../store/gameStore';
import { useReducedMotion } from '../../settings/hooks/useReducedMotion';
import { BUG_IDLE_ANIMATIONS } from '../../pixelart/pixelAnimationCatalog';
import type { PixelAnimationDefinition } from '../../pixelart/pixelAnimationCatalog';
import { PixelSprite } from '../../pixelart/components/PixelSprite';

function StaticBug({ animation }: { animation: PixelAnimationDefinition }) {
  const style = {
    width: animation.frameWidth * animation.scale,
    height: animation.frameHeight * animation.scale,
    backgroundImage: `url(${animation.src})`,
    backgroundSize: `${animation.frameWidth * animation.frames * animation.scale}px ${animation.frameHeight * animation.scale}px`,
  } satisfies CSSProperties;
  return <span className="pixel-sprite" style={style} aria-hidden="true" />;
}

/** Bug activo dentro del código: se ataca con las teclas normales y muestra vida restante. */
export function BugEncounter() {
  const bug = useGameStore((s) => s.bug);
  const reduce = useReducedMotion();
  const [hit, setHit] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const previousHp = useRef<number>();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!bug || previousHp.current === bug.hp) {
      previousHp.current = bug?.hp;
      return undefined;
    }
    previousHp.current = bug.hp;
    setHit(true);
    const timer = window.setTimeout(() => setHit(false), 180);
    return () => window.clearTimeout(timer);
  }, [bug]);

  if (!bug) return null;
  const animation = BUG_IDLE_ANIMATIONS[bug.variant ?? 'mite'];
  const ratio = Math.max(0, bug.hp / bug.maxHp);
  const seconds = Math.max(0, Math.ceil((bug.expiresAt - now) / 1000));

  return (
    <div className={`bug-encounter${hit ? ' is-hit' : ''}`} role="status" aria-label={`Bug activo, ${bug.hp} de ${bug.maxHp} de vida`}>
      <div className="bug-sprite-wrap">
        {reduce ? <StaticBug animation={animation} /> : <PixelSprite animation={animation} />}
      </div>
      <div className="bug-panel">
        <div className="bug-meta">
          <strong>BUG</strong>
          <span>{seconds}s</span>
        </div>
        <div className="bug-health" aria-hidden="true">
          <span className="bug-health-fill" style={{ width: `${ratio * 100}%` }} />
        </div>
        <div className="bug-hp">{bug.hp}/{bug.maxHp}</div>
      </div>
    </div>
  );
}
