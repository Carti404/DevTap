import { useEffect, useRef, type CSSProperties } from 'react';
import { PixelCompanion } from '../../pixelart/components/PixelCompanion';
import { useReducedMotion } from '../../settings/hooks/useReducedMotion';
import { startMatrixRain } from '../lib/matrixRain';

interface AuthHeroProps {
  command: string;
  lines: [string, string];
  bubble: string;
}

const typed = (text: string, delay: number): CSSProperties => ({ '--chars': text.length, '--delay': `${delay}s` } as CSSProperties);

/** Monitor CRT: lluvia de código, un comando que se escribe solo y Bit (sin cambios) con su globo de diálogo. */
export function AuthHero({ command, lines, bubble }: AuthHeroProps) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = canvas.current;
    const box = host.current;
    if (!el || !box || reduce) return undefined;
    return startMatrixRain(el, box);
  }, [reduce]);

  return (
    <div className="crt" aria-hidden="true">
      <div className="crt-screen" ref={host}>
        <canvas ref={canvas} className="matrix-rain" />
        <div className="crt-code">
          <p className="crt-line is-prompt" style={typed(`$ ${command}`, 0.1)}><span>$ {command}</span></p>
          <p className="crt-line is-out" style={typed(lines[0], 0.6)}><span>{lines[0]}</span></p>
          <p className="crt-line is-hot" style={typed(lines[1], 1.05)}><span>{lines[1]}</span><i className="crt-caret" /></p>
        </div>
        <div className="crt-bit">
          <span className="bit-bubble">{bubble}</span>
          <PixelCompanion />
        </div>
      </div>
      <div className="crt-chin">
        <span className="crt-led" />
        <span className="crt-brand">DEVTAP·86</span>
      </div>
    </div>
  );
}
