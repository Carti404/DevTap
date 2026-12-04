/** Marca compacta: keycap «</>» + «devtap» con cursor de terminal. Se usa en cabeceras pequeñas. */
export function Wordmark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <span className={`wordmark is-${size}`} aria-label="DevTap">
      <span className="wordmark-mark" aria-hidden="true">&lt;/&gt;</span>
      <span className="wordmark-text" aria-hidden="true">
        devtap<span className="wordmark-cursor">_</span>
      </span>
    </span>
  );
}
