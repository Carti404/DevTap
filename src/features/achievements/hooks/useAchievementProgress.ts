import { ACHIEVEMENTS, type AchievementMetric } from '../../../core/catalog/achievements.catalog';
import type { GameSnapshot } from '../../../store/game.types';
import { useGameStore } from '../../../store/gameStore';

/** PUNTO DE ENGANCHE: cómo se mide cada logro. La lógica definitiva puede mover esto a GameLogic. */
const METRICS: Record<AchievementMetric, (s: GameSnapshot) => number> = {
  ownedKeys: (s) => s.ownedKeys.length,
  prodOnline: (s) => (s.nodes.prod === 'ok' ? 1 : 0),
  bestCombo: (s) => s.stats.bestCombo,
  bugsFixed: (s) => s.stats.bugsFixed,
  round: (s) => s.stats.round,
  offlineMinutes: (s) => s.stats.offlineMinutes,
};

export function useAchievementProgress(): number[] {
  const signature = useGameStore((s) => ACHIEVEMENTS.map((a) => Math.min(a.target, METRICS[a.metric](s))).join(','));
  return signature.split(',').map(Number);
}
