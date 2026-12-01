import { useEffect, useRef, type CSSProperties } from 'react';
import { pop } from '../../../components/motion/motion';
import { gameSelectors, useGameStore } from '../../../store/gameStore';
import { FlameCanvas } from '../../fx/components/FlameCanvas';

function FlameGlyph() {
  return (
    <svg className="combo-flame-glyph" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M12.6 2.2c.4 2.8-1.4 4.6-2.8 6.1-1.3 1.4-2.3 2.7-2.3 4.6 0 2.7 2 4.9 4.5 4.9s4.5-2.2 4.5-4.9c0-2.1-1.2-3.9-2.2-5.4-.2 1.2-.8 2.1-1.7 2.7.5-2.1 1-4.8 0-8Z"
        fill="url(#dt-flame-grad)"
        stroke="#2B0E00"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M12 10.8c-.9 1.1-1.6 2-1.6 3.3 0 1.4 1 2.5 2.1 2.5s2.1-1.1 2.1-2.5c0-1.1-.6-2-1.2-2.8-.2.7-.6 1.2-1.4 1.5.2-.7.3-1.3 0-2Z"
        fill="#FFF6C4"
      />
      <defs>
        <linearGradient id="dt-flame-grad" x1="12" y1="2" x2="12" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF08A" />
          <stop offset="50%" stopColor="#FF9E1B" />
          <stop offset="100%" stopColor="#FF4B2B" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Píldora de combo con energía progresiva, flama luminosa y barra de enfriamiento. */
export function ComboBubble({ heat }: { heat: number }) {
  const combo = useGameStore(gameSelectors.combo);
  const burning = heat > 0.22;
  const blazing = combo >= 10 && burning;
  const style = { '--heat': heat.toFixed(2) } as CSSProperties;
  const pillRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (combo > 1) {
      pop(pillRef.current, burning ? 1.16 : 1.1);
      pop(countRef.current, burning ? 1.32 : 1.2);
    }
  }, [combo, burning]);

  return (
    <div
      ref={pillRef}
      className={`combo-pill${combo > 1 ? ' is-hot' : ''}${burning ? ' is-burning' : ''}${blazing ? ' is-blazing' : ''}`}
      style={style}
      aria-live="polite"
    >
      {burning && (
        <span className="combo-fire" aria-hidden="true">
          <FlameCanvas heat={heat} variant="pill" blazing={blazing} />
        </span>
      )}
      <span className="combo-content">
        {burning && <FlameGlyph />}
        <em>COMBO</em>
        <b ref={countRef} data-testid="combo">×{combo}</b>
      </span>
      {burning && <span className="combo-meter" aria-hidden="true"><i /></span>}
    </div>
  );
}
