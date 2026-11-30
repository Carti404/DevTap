import { useEffect, useState } from 'react';
import { gameEvents } from '../../../store/gameEvents';
import { INTRO_LINES, SCRIPT } from '../data/snippets';

const MAX_LINES = 24;
let nextId = 0;
const toLine = (text: string): FeedLine => ({ id: nextId++, text });

export interface FeedLine {
  id: number;
  text: string;
}

export interface TerminalFeed {
  lines: FeedLine[];
  typing: string;
  flash: number;
}

/** Cada tap revela unos caracteres del guion; crítico completa la línea; subir de nivel deja un comentario. */
export function useTerminalFeed(): TerminalFeed {
  const [feed, setFeed] = useState<TerminalFeed>(() => ({ lines: INTRO_LINES.map(toLine), typing: '', flash: 0 }));

  useEffect(() => {
    let lineIndex = 0;
    let cursor = 0;
    const append = (lines: FeedLine[], text: string) => [...lines, toLine(text)].slice(-MAX_LINES);

    return gameEvents.subscribe((event) => {
      if (event.type === 'tap') {
        const target = SCRIPT[lineIndex % SCRIPT.length];
        cursor = event.critical ? target.length : Math.min(target.length, cursor + 3 + (event.combo > 2 ? 2 : 0));
        if (cursor >= target.length) {
          lineIndex += 1;
          cursor = 0;
          setFeed((f) => ({ lines: append(f.lines, target), typing: '', flash: event.critical ? f.flash + 1 : f.flash }));
        } else {
          setFeed((f) => ({ ...f, typing: target.slice(0, cursor) }));
        }
      }
      if (event.type === 'levelUp') {
        setFeed((f) => ({ ...f, lines: append(f.lines, `// nivel ${event.level}: ${event.title}`), flash: f.flash + 1 }));
      }
      if (event.type === 'btcDrop') {
        setFeed((f) => ({ ...f, lines: append(f.lines, `// drop raro: +${event.amount.toString()} BTC`) }));
      }
    });
  }, []);

  return feed;
}
