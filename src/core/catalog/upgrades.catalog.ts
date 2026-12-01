/** Catálogo de mejoras con monedas (pantalla Mejoras). Datos puros; el balance real lo define la lógica del juego. */
export type UpgradeId = 'tap-power' | 'passive-income' | 'critical' | 'offline-time' | 'auto-script';

export interface UpgradeDefinition {
  id: UpgradeId;
  name: string;
  description: string;
  icon: string;
  maxLevel: number;
  baseCost: number;
  growth: number;
}

export const UPGRADES: readonly UpgradeDefinition[] = [
  { id: 'tap-power', name: 'Potencia del toque', description: 'Daño por tap', icon: 'icons/bolt', maxLevel: 60, baseCost: 25, growth: 1.15 },
  { id: 'passive-income', name: 'Ingresos pasivos', description: 'Monedas por segundo', icon: 'icons/coin', maxLevel: 60, baseCost: 40, growth: 1.15 },
  { id: 'critical', name: 'Crítico', description: 'Chance de crítico', icon: 'icons/flame', maxLevel: 60, baseCost: 60, growth: 1.17 },
  { id: 'offline-time', name: 'Tiempo offline', description: 'Tope de acumulación', icon: 'icons/hourglass', maxLevel: 60, baseCost: 80, growth: 1.16 },
  { id: 'auto-script', name: 'Auto-Script', description: 'Taps automáticos', icon: 'icons/bot', maxLevel: 20, baseCost: 150, growth: 1.35 },
];
