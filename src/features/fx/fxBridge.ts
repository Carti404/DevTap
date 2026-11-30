import type { ParticleField } from './three/particleField';
import { FX_PRESETS, type FxPreset } from './fxPresets';

/**
 * Puente entre eventos y el lienzo de partículas. Si three.js aún no cargó, no hay WebGL
 * o el movimiento está reducido, las ráfagas se ignoran sin errores.
 */
let field: ParticleField | null = null;
let host: HTMLElement | null = null;

export const fxBridge = {
  attach(next: ParticleField, container: HTMLElement): void {
    field = next;
    host = container;
  },
  detach(): void {
    field = null;
    host = null;
  },
  burstAt(clientX: number, clientY: number, preset: FxPreset): void {
    if (!field || !host) return;
    const box = host.getBoundingClientRect();
    field.burst(clientX - box.left, clientY - box.top, FX_PRESETS[preset]);
  },
  burstFrom(el: Element | null, preset: FxPreset): void {
    if (!el) return;
    const r = el.getBoundingClientRect();
    fxBridge.burstAt(r.left + r.width / 2, r.top + r.height / 2, preset);
  },
};
