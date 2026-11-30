import { memo } from 'react';
import { highlight } from '../lib/highlight';

/** Tokens resaltados como <span>; nunca HTML crudo. */
export const CodeTokens = memo(function CodeTokens({ text }: { text: string }) {
  return (
    <>
      {highlight(text).map((token, i) =>
        token.kind === 'plain' ? (
          token.text
        ) : (
          <span key={i} className={token.kind}>
            {token.text}
          </span>
        ),
      )}
    </>
  );
});

export function CodeLine({ text }: { text: string }) {
  return (
    <div className="term-line">
      <CodeTokens text={text} />
    </div>
  );
}
