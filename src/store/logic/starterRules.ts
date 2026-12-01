import Decimal from 'decimal.js';
import { upgradeCost } from '../../core/economy/economy';
import { NETWORK_NODES } from '../../core/catalog/network.catalog';
import { UPGRADES, type UpgradeDefinition, type UpgradeId } from '../../core/catalog/upgrades.catalog';
import type { GameSnapshot } from '../game.types';

/**
 * Reglas PROVISIONALES para que la UI tenga datos vivos. No son el balance del GDD:
 * la lógica definitiva reemplaza este archivo y starterLogic.ts vía GameLogic.
 */
export const STARTER_RULES = {
  tapPowerPerLevel: 0.12,
  critChancePerLevel: 0.005,
  passivePerLevel: 0.8,
  autoTapsPerLevel: 0.1,
  incomePerOnlineNode: 0.5,
  uptimeFreeNodes: 3,
} as const;

export function upgradeDef(id: UpgradeId): UpgradeDefinition {
  const def = UPGRADES.find((u) => u.id === id);
  if (!def) throw new Error(`Mejora desconocida: ${id}`);
  return def;
}

export function costOf(state: GameSnapshot, id: UpgradeId): Decimal {
  const def = upgradeDef(id);
  return upgradeCost(new Decimal(def.baseCost), def.growth, state.upgradeLevels[id]).ceil();
}

export function onlineNodes(state: GameSnapshot): number {
  return NETWORK_NODES.filter((n) => state.nodes[n.id] === 'ok').length;
}

/** Cadena de uptime para core/uptimeMultiplier: cada nodo en línea por encima de 3 suma un eslabón. */
export function uptimeChain(state: GameSnapshot): number {
  return Math.max(0, onlineNodes(state) - STARTER_RULES.uptimeFreeNodes);
}

export function tapMultiplier(state: GameSnapshot): Decimal {
  return new Decimal(1).plus(state.upgradeLevels['tap-power'] * STARTER_RULES.tapPowerPerLevel);
}
