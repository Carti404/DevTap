import type Decimal from 'decimal.js';
import type { KeycapId } from '../core/catalog/keycaps.catalog';
import type { NodeId, NodeStatus } from '../core/catalog/network.catalog';
import type { UpgradeId } from '../core/catalog/upgrades.catalog';
import type { BugVariant } from '../core/bugs/bugs';
import type { ProjectState } from '../core/project/project';

export interface BugEncounter {
  hp: number;
  maxHp: number;
  expiresAt: number;
  variant?: BugVariant;
}

export interface PlayerStats {
  taps: number;
  crits: number;
  bugsFixed: number;
  bestCombo: number;
  round: number;
  offlineMinutes: number;
}

/** Estado serializable del juego. La UI lo lee; solo la lógica (GameLogic) propone cambios. */
export interface GameSnapshot {
  coins: Decimal;
  btc: Decimal;
  xp: Decimal;
  comboCount: number;
  comboExpiresAt: number;
  upgradeLevels: Record<UpgradeId, number>;
  nodes: Record<NodeId, NodeStatus>;
  ownedKeys: KeycapId[];
  equippedKeys: [KeycapId, KeycapId];
  stats: PlayerStats;
  bug: BugEncounter | null;
  nextBugAt: number;
  boostExpiresAt: number;
  boostCooldownUntil: number;
  project: ProjectState;
}

export interface ScreenPoint {
  x: number;
  y: number;
}
