/** Marca DevTap «Studio»: isotipo </> en tile oscuro + «devtap.» con punto amarillo. */
export function Wordmark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <span className={`wordmark is-${size}`} aria-label="DevTap">
      <span className="wordmark-mark" aria-hidden="true">&lt;/&gt;</span>
      <span className="wordmark-text" aria-hidden="true">
        devtap<span className="wordmark-dot">.</span>
      </span>
    </span>
  );
}
