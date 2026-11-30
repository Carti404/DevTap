import { memo } from 'react';
import { highlight } from '../lib/highlight';

/** Tokens resaltados como <span>; nunca HTML crudo. */
function aliveChars(text: string, tokenIndex: number) {
  return [...text].map((char, charIndex) => {
    if (/\s/.test(char)) return char;
    const seed = (char.charCodeAt(0) + tokenIndex * 17 + charIndex * 11) % 23;
    const kind = seed < 3 ? 'fx-fire' : seed < 6 ? 'fx-rainbow' : seed < 9 ? 'fx-shake' : '';
    if (!kind) return char;
    return (
      <span key={`${tokenIndex}-${charIndex}`} className={kind} style={{ animationDelay: `${-(seed * 73)}ms` }}>
        {char}
      </span>
    );
  });
}

export const CodeTokens = memo(function CodeTokens({ text, alive = false }: { text: string; alive?: boolean }) {
  return (
    <>
      {highlight(text).map((token, i) =>
        <span key={i} className={token.kind}>
          {alive ? aliveChars(token.text, i) : token.text}
        </span>,
      )}
    </>
  );
});

export function CodeLine({ text, alive = false }: { text: string; alive?: boolean }) {
  return (
    <div className="term-line">
      <CodeTokens text={text} alive={alive} />
    </div>
  );
}
