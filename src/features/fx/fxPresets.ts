import type { BurstSpec } from './three/particleField';

/** Paleta de partículas: solo colores del manual v1.2. */
const BRAND = ['#2A58A4', '#FFC72C', '#77B8E6'] as const;

export const FX_PRESETS = {
  tap: { count: 4, colors: BRAND, speed: 230, size: 7, gravity: 820, life: 0.42, spread: Math.PI * 0.8 },
  combo: { count: 16, colors: ['#FFF4B8', '#FFC72C', '#FF8A2B', '#FF5CA8'], speed: 340, size: 9, gravity: 520, life: 0.65, spread: Math.PI * 1.4 },
  crit: { count: 28, colors: ['#FFC72C', '#FF8A80', '#FFFFFF'], speed: 420, size: 12, gravity: 800, life: 0.8, spread: Math.PI * 1.8 },
  purchase: { count: 16, colors: ['#6ED6AA', '#FFC72C', '#FFFFFF'], speed: 300, size: 10, gravity: 700, life: 0.7 },
  reveal: { count: 70, colors: ['#2A58A4', '#FFC72C', '#6ED6AA', '#F5B4C4', '#77B8E6'], speed: 520, size: 12, gravity: 650, life: 1.3, spread: Math.PI * 2 },
  node: { count: 22, colors: ['#6ED6AA', '#2DB872', '#FFFFFF'], speed: 240, size: 10, gravity: 300, life: 0.9, spread: Math.PI * 2 },
} satisfies Record<string, BurstSpec>;

export type FxPreset = keyof typeof FX_PRESETS;
