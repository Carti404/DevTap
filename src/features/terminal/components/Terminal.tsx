import { useEffect, useRef } from 'react';
import { useGameStore } from '../../../store/gameStore';

export function Terminal() {
  const lines = useGameStore((state) => state.terminalLines);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) {
      element.scrollTop = element.scrollHeight;
    }
  }, [lines]);

  return (
    <section className="terminal-card" aria-label="Terminal virtual">
      <div className="terminal-toolbar">
        <div className="window-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="terminal-title">devtap@cozy-terminal: ~/startup</span>
        <span className="terminal-status">live</span>
      </div>

      <div className="terminal-screen" ref={scrollRef}>
        {lines.map((line) => (
          <p key={line.id} className={`terminal-line terminal-line-${line.tone}`}>
            <span className="terminal-prefix">›</span>
            {line.text}
          </p>
        ))}
      </div>
    </section>
  );
}
