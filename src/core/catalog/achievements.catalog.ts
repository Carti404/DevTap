/** Logros visibles. `metric` indica qué estadística del jugador mide el progreso. */
export type AchievementMetric = 'ownedKeys' | 'prodOnline' | 'bestCombo' | 'bugsFixed' | 'round' | 'offlineMinutes';

export interface AchievementDefinition {
  id: string;
  title: string;
  icon: string;
  metric: AchievementMetric;
  target: number;
}

export const ACHIEVEMENTS_TOTAL = 24;

export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  { id: 'all-keys', title: 'Desbloquea todas las teclas', icon: 'ui/customize', metric: 'ownedKeys', target: 8 },
  { id: 'prod', title: 'Mejora la red a Prod', icon: 'ui/network', metric: 'prodOnline', target: 1 },
  { id: 'combo-10', title: 'Alcanza el combo ×10', icon: 'ui/combo-star', metric: 'bestCombo', target: 10 },
  { id: 'bugs-40', title: 'Resuelve 40 bugs', icon: 'keycaps/bug-idle', metric: 'bugsFixed', target: 40 },
  { id: 'round-15', title: 'Llega a la ronda 15', icon: 'ui/trophy', metric: 'round', target: 15 },
  { id: 'offline-2h', title: 'Tiempo offline de 2 h', icon: 'icons/hourglass', metric: 'offlineMinutes', target: 120 },
];
