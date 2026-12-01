const CHARS = '01{}[]<>/\\=+-*#$%&;:.abcdefx';
const COLORS = ['#1D5F8F', '#22A2DD', '#77B8E6', '#2A58A4'];

/** Lluvia de caracteres tipo matrix con símbolos de código y la paleta DevTap. */
export function startMatrixRain(canvas: HTMLCanvasElement, host: HTMLElement): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const fontSize = 15;
  let width = 0;
  let height = 0;
  let drops: number[] = [];
  let raf = 0;
  let last = 0;
  let running = false;

  const resize = () => {
    const ratio = window.devicePixelRatio || 1;
    width = host.clientWidth;
    height = host.clientHeight;
    canvas.width = Math.max(1, Math.floor(width * ratio));
    canvas.height = Math.max(1, Math.floor(height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.font = `700 ${fontSize}px "JetBrains Mono", monospace`;
    drops = Array.from({ length: Math.ceil(width / fontSize) + 1 }, () => Math.random() * height / fontSize);
  };

  const draw = (now: number) => {
    if (!running) return;
    raf = requestAnimationFrame(draw);
    if (document.hidden || now - last < 42) return;
    last = now;
    ctx.fillStyle = 'rgba(7, 10, 28, .18)';
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < drops.length; i += 1) {
      const y = drops[i] * fontSize;
      const char = CHARS[Math.floor(Math.random() * CHARS.length)];
      const head = Math.random() > 0.94;
      ctx.fillStyle = head ? '#FFC72C' : COLORS[i % COLORS.length];
      ctx.globalAlpha = head ? 0.95 : 0.5;
      ctx.fillText(char, i * fontSize, y);
      if (y > height && Math.random() > 0.972) drops[i] = Math.random() * -30;
      drops[i] += 0.86 + (i % 5) * 0.07;
    }
    ctx.globalAlpha = 1;
  };

  const start = () => {
    if (running) return;
    running = true;
    raf = requestAnimationFrame(draw);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };
  const visibility = () => (document.hidden ? stop() : start());
  const observer = new ResizeObserver(resize);
  resize();
  start();
  observer.observe(host);
  document.addEventListener('visibilitychange', visibility);

  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', visibility);
    stop();
  };
}
