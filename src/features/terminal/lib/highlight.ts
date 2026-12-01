export type TokenKind = 'kw' | 'fn' | 'st' | 'num' | 'cm' | 'plain';

export interface CodeToken {
  text: string;
  kind: TokenKind;
}

const KEYWORDS = new Set([
  'if', 'for', 'while', 'return', 'true', 'false', 'var', 'let', 'const', 'function', 'await', 'export', 'default', 'of', 'new',
]);
const PATTERN = /(\/\/.*$)|('[^']*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;

/** Resaltado mínimo estilo JS. Devuelve tokens (sin HTML) para pintar con <span>. */
export function highlight(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  for (const m of line.matchAll(PATTERN)) {
    const [text, comment, str, num, word] = m;
    let kind: TokenKind = 'plain';
    if (comment) kind = 'cm';
    else if (str) kind = 'st';
    else if (num) kind = 'num';
    else if (word) {
      const next = line[(m.index ?? 0) + text.length];
      kind = KEYWORDS.has(word) ? 'kw' : next === '(' || next === '.' ? 'fn' : 'plain';
    }
    const last = tokens[tokens.length - 1];
    if (last && last.kind === kind && kind === 'plain') last.text += text;
    else tokens.push({ text, kind });
  }
  return tokens;
}
