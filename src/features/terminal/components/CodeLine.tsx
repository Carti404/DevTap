import { memo } from 'react';
import { highlight } from '../lib/highlight';

/** Tokens resaltados como <span>; nunca HTML crudo. */
function wordSeed(word: string, tokenIndex: number): number {
  return [...word].reduce((total, char) => total + char.charCodeAt(0), tokenIndex * 17);
}

function aliveChars(text: string, tokenIndex: number) {
  return text.split(/([\p{L}_$][\p{L}\p{N}_$]*)/gu).map((part, partIndex) => {
    const seed = wordSeed(part, tokenIndex + partIndex);
    if (/^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(part) && seed % 7 < 2) {
      return (
        <span key={`${tokenIndex}-${partIndex}`} className="fx-word-rainbow" style={{ animationDelay: `${-(seed * 41)}ms` }}>
          {part}
        </span>
      );
    }
    return [...part].map((char, charIndex) => {
      if (/\s/.test(char)) return char;
      const charSeed = (char.charCodeAt(0) + tokenIndex * 17 + charIndex * 11) % 23;
      const kind = charSeed < 3 ? 'fx-fire' : charSeed < 6 ? 'fx-shake' : '';
      if (!kind) return char;
      return (
        <span key={`${tokenIndex}-${partIndex}-${charIndex}`} className={kind} style={{ animationDelay: `${-(charSeed * 73)}ms` }}>
          {char}
        </span>
      );
    });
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
