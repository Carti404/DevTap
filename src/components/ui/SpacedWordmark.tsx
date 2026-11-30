interface SpacedWordmarkProps {
  text: string;
  size?: 'lg' | 'md';
}

/** Wordmark fino y espaciado con ornamento de rombos bajo una línea (referencia Colorma). */
export function SpacedWordmark({ text, size = 'lg' }: SpacedWordmarkProps) {
  return (
    <div className={`spaced-wordmark is-${size}`} data-in>
      <span className="spaced-text">{text}</span>
      <svg className="spaced-ornament" viewBox="0 0 320 14" aria-hidden="true">
        <line x1="0" y1="7" x2="138" y2="7" />
        <line x1="182" y1="7" x2="320" y2="7" />
        <path d="M140 7l7-6 7 6-7 6z M152 7l8-6 8 6-8 6z M166 7l7-6 7 6-7 6z" />
      </svg>
    </div>
  );
}
