import { useEffect, useLayoutEffect, useRef } from 'react';
import { ensureGsap, reducedMotion } from '../../../components/motion/motion';
import { useTerminalFeed } from '../hooks/useTerminalFeed';
import { useReducedMotion } from '../../settings/hooks/useReducedMotion';
import { PixelCompanion } from '../../pixelart/components/PixelCompanion';
import { BugEncounter } from './BugEncounter';
import { CodeLine, CodeTokens } from './CodeLine';

/** Terminal marina = área de juego. Muestra el código que se escribe con cada tap. */
export function Terminal({ heat }: { heat: number }) {
  const { lines, typing, flash } = useTerminalFeed();
  const reduce = useReducedMotion();
  const alive = heat > 0.03;
  const body = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight;
  }, [lines, typing]);

  useEffect(() => {
    if (!flash || !body.current || reducedMotion()) return;
    ensureGsap().fromTo(body.current, { backgroundColor: 'rgba(255,199,44,.16)' }, { backgroundColor: 'rgba(255,199,44,0)', duration: 0.6 });
  }, [flash]);

  return (
    <div className="term-wrap" data-in>
      <div className={`term${reduce ? '' : ' term--companion'}${alive ? ' term--alive' : ''}`}>
        <div className="term-bar">
          <span className="dots" aria-hidden="true">
            <i className="r" />
            <i className="y" />
            <i className="g" />
          </span>
          <span className="term-title">devtap.js</span>
          <span className="live">Live</span>
        </div>
        <div ref={body} className="term-body" aria-label="Terminal de código" role="log">
          {lines.map((line) => (
            <CodeLine key={line.id} text={line.text} alive={alive} />
          ))}
          <div className="term-line">
            <CodeTokens text={typing} alive={alive} />
            <span className="cursor" aria-hidden="true">▌</span>
          </div>
        </div>
        <BugEncounter />
        {!reduce && <PixelCompanion />}
      </div>
    </div>
  );
}
