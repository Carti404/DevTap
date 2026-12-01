import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../settings/hooks/useReducedMotion';

interface FlameCanvasProps {
  heat: number;
  variant: 'pill' | 'key';
  blazing?: boolean;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  hue: number;
}

const BOUNDS = {
  key: { padX: 8, padTop: 28, padBottom: 4, radius: 22 },
  pill: { padX: 10, padTop: 24, padBottom: 6, radius: 999 },
} as const;

function roundedRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const cr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + cr, y);
  ctx.lineTo(x + w - cr, y);
  ctx.arcTo(x + w, y, x + w, y + cr, cr);
  ctx.lineTo(x + w, y + h - cr);
  ctx.arcTo(x + w, y + h, x + w - cr, y + h, cr);
  ctx.lineTo(x + cr, y + h);
  ctx.arcTo(x, y + h, x, y + h - cr, cr);
  ctx.lineTo(x, y + cr);
  ctx.arcTo(x, y, x + cr, y, cr);
  ctx.closePath();
}

/**
 * Lienzo Canvas 2D ligero para flamas orgánicas luminosas que siguen el contorno redondeado
 * exacto de cada botón o píldora y emiten chispas ascendentes sin oscurecer el contenido.
 */
export function FlameCanvas({ heat, variant, blazing = false }: FlameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heatRef = useRef(heat);
  const blazingRef = useRef(blazing);
  const reduce = useReducedMotion();

  heatRef.current = heat;
  blazingRef.current = blazing;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduce) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cfg = BOUNDS[variant];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const embers: Ember[] = [];
    let raf = 0;
    let last = performance.now();

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const drawTongue = (
      x: number,
      baseY: number,
      w: number,
      h: number,
      sway: number,
      tilt: number,
      innerColor: string,
      outerColor: string,
    ) => {
      ctx.save();
      ctx.translate(x, baseY);
      ctx.rotate(tilt);
      const grad = ctx.createLinearGradient(0, 0, sway * 0.45, -h);
      grad.addColorStop(0, innerColor);
      grad.addColorStop(0.58, outerColor);
      grad.addColorStop(1, 'rgba(255, 180, 40, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-w, 0);
      ctx.quadraticCurveTo(-w * 0.72 + sway * 0.35, -h * 0.56, sway, -h);
      ctx.quadraticCurveTo(w * 0.72 + sway * 0.35, -h * 0.56, w, 0);
      ctx.quadraticCurveTo(0, w * 0.35, -w, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const hVal = heatRef.current;
      const isBlazing = blazingRef.current;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.clearRect(0, 0, width, height);

      const bw = width - cfg.padX * 2;
      const bh = height - cfg.padTop - cfg.padBottom;
      if (hVal > 0.03 && bw > 12 && bh > 12) {
        const bx = cfg.padX;
        const by = cfg.padTop;
        const r = Math.min(cfg.radius, bw / 2, bh / 2);
        const t = now * 0.006;

        const arcY = (x: number) => {
          const leftCx = bx + r;
          const rightCx = bx + bw - r;
          if (x < leftCx) {
            const dx = Math.min(r, leftCx - x);
            return by + r - Math.sqrt(Math.max(0, r * r - dx * dx));
          }
          if (x > rightCx) {
            const dx = Math.min(r, x - rightCx);
            return by + r - Math.sqrt(Math.max(0, r * r - dx * dx));
          }
          return by;
        };

        const shoulderTilt = (x: number) => {
          const leftCx = bx + r;
          const rightCx = bx + bw - r;
          if (x < leftCx) return -((leftCx - x) / Math.max(1, r)) * 0.42;
          if (x > rightCx) return ((x - rightCx) / Math.max(1, r)) * 0.42;
          return 0;
        };

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        const count = variant === 'pill' ? 9 : 11;
        const inset = variant === 'pill' ? 7 : 6;
        const span = Math.max(10, bw - inset * 2);
        const maxH = cfg.padTop * 0.92 * (0.48 + hVal * 0.52);

        for (let i = 0; i < count; i += 1) {
          const ratio = count > 1 ? i / (count - 1) : 0.5;
          const x = bx + inset + span * ratio;
          const edgeDrop = 1 - Math.pow(Math.abs(ratio - 0.5) * 2, 2.6) * (variant === 'pill' ? 0.34 : 0.24);
          const wave = Math.sin(t * 1.45 + i * 1.7) * 0.5 + 0.5;
          const sway = Math.sin(t * 1.9 + i * 2.1) * (variant === 'pill' ? 3.5 : 4.8) * hVal;
          const flameH = maxH * edgeDrop * (0.64 + wave * 0.42);
          const flameW = (span / count) * (variant === 'pill' ? 0.92 : 0.88);
          const baseY = arcY(x) + 7;
          const tilt = shoulderTilt(x);
          const alpha = (0.38 + hVal * 0.42).toFixed(2);
          const outer = isBlazing ? `rgba(255, 92, 168, ${alpha})` : `rgba(255, 114, 24, ${alpha})`;
          const core = `rgba(255, 224, 96, ${(0.45 + hVal * 0.45).toFixed(2)})`;
          drawTongue(x, baseY, flameW, flameH + 5, sway, tilt, core, outer);
          drawTongue(x, baseY, flameW * 0.48, flameH * 0.68 + 4, sway * 0.7, tilt, `rgba(255, 250, 220, ${(0.58 * hVal).toFixed(2)})`, core);
        }

        // Recorta el interior del botón con su radio exacto para que las flamas nazcan del borde sin cortes rectos.
        ctx.globalCompositeOperation = 'destination-out';
        roundedRectPath(ctx, bx + 0.5, by + 0.5, bw - 1, bh - 1, Math.max(0, r - 0.5));
        ctx.fillStyle = '#000000';
        ctx.fill();

        // Chispas ascendentes sobre el halo luminoso.
        ctx.globalCompositeOperation = 'lighter';
        const spawnChance = (variant === 'pill' ? 0.36 : 0.48) * hVal;
        if (Math.random() < spawnChance && embers.length < 24) {
          const ex = bx + inset + Math.random() * span;
          embers.push({
            x: ex,
            y: arcY(ex) - 1,
            vx: (Math.random() - 0.5) * 26,
            vy: -(30 + Math.random() * 44) * (0.6 + hVal * 0.55),
            r: 1.3 + Math.random() * 2,
            life: 0,
            maxLife: 0.42 + Math.random() * 0.42,
            hue: isBlazing && Math.random() < 0.35 ? 330 : 32 + Math.random() * 24,
          });
        }

        for (let i = embers.length - 1; i >= 0; i -= 1) {
          const e = embers[i];
          e.life += dt;
          if (e.life >= e.maxLife) {
            embers.splice(i, 1);
            continue;
          }
          e.x += e.vx * dt + Math.sin(t * 2 + i) * 6 * dt;
          e.y += e.vy * dt;
          const fade = 1 - e.life / e.maxLife;
          ctx.fillStyle = `hsla(${e.hue}, 100%, 72%, ${(fade * 0.92).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.r * (0.4 + fade * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else {
        embers.length = 0;
      }

      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [reduce, variant]);

  if (reduce) return null;
  return <canvas ref={canvasRef} className={`flame-canvas is-${variant}`} aria-hidden="true" />;
}
