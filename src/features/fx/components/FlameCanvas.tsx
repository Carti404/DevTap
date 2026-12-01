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

/**
 * Lienzo Canvas 2D ligero para flamas orgánicas luminosas y chispas ascendentes.
 * Usa composición aditiva ('lighter') para iluminar sin oscurecer el fondo ni el texto.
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
      innerColor: string,
      outerColor: string,
    ) => {
      const grad = ctx.createLinearGradient(x, baseY, x + sway * 0.5, baseY - h);
      grad.addColorStop(0, innerColor);
      grad.addColorStop(0.55, outerColor);
      grad.addColorStop(1, 'rgba(255, 180, 40, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x - w, baseY);
      ctx.quadraticCurveTo(x - w * 0.7 + sway * 0.35, baseY - h * 0.55, x + sway, baseY - h);
      ctx.quadraticCurveTo(x + w * 0.7 + sway * 0.35, baseY - h * 0.55, x + w, baseY);
      ctx.closePath();
      ctx.fill();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const hVal = heatRef.current;
      const isBlazing = blazingRef.current;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.clearRect(0, 0, width, height);

      if (hVal > 0.03 && width > 0 && height > 0) {
        const t = now * 0.006;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        const count = variant === 'pill' ? 7 : 9;
        const margin = variant === 'pill' ? width * 0.14 : width * 0.08;
        const span = Math.max(10, width - margin * 2);
        const baseY = height * (variant === 'pill' ? 0.78 : 0.72);
        const maxH = height * (variant === 'pill' ? 0.62 : 0.58) * (0.45 + hVal * 0.55);

        for (let i = 0; i < count; i += 1) {
          const ratio = count > 1 ? i / (count - 1) : 0.5;
          const edgeBoost = variant === 'key' ? 0.72 + Math.abs(ratio - 0.5) * 0.65 : 1 - Math.abs(ratio - 0.5) * 0.45;
          const x = margin + span * ratio;
          const wave = Math.sin(t * 1.45 + i * 1.7) * 0.5 + 0.5;
          const sway = Math.sin(t * 1.9 + i * 2.1) * (variant === 'pill' ? 4 : 5.5) * hVal;
          const flameH = maxH * edgeBoost * (0.62 + wave * 0.44);
          const flameW = (span / count) * (variant === 'pill' ? 0.95 : 0.85);
          const alpha = (0.34 + hVal * 0.42).toFixed(2);
          const outer = isBlazing
            ? `rgba(255, 92, 168, ${alpha})`
            : `rgba(255, 114, 24, ${alpha})`;
          const core = `rgba(255, 224, 96, ${(0.42 + hVal * 0.45).toFixed(2)})`;
          drawTongue(x, baseY, flameW, flameH, sway, core, outer);
          drawTongue(x, baseY, flameW * 0.46, flameH * 0.66, sway * 0.7, `rgba(255, 250, 220, ${(0.55 * hVal).toFixed(2)})`, core);
        }

        const spawnChance = (variant === 'pill' ? 0.35 : 0.48) * hVal;
        if (Math.random() < spawnChance && embers.length < 24) {
          embers.push({
            x: margin + Math.random() * span,
            y: baseY - Math.random() * 8,
            vx: (Math.random() - 0.5) * 28,
            vy: -(32 + Math.random() * 48) * (0.6 + hVal * 0.6),
            r: 1.4 + Math.random() * 2.2,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.45,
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
