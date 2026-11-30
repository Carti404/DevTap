import Decimal from 'decimal.js';
import {
  BASE_CRIT_CHANCE,
  BITS_DROP_AMOUNT,
  BITS_DROP_CHANCE,
  COMBO_WINDOW_MS,
  calculateTap,
  comboMultiplier,
  tapPowerBase,
  uptimeMultiplier,
} from '../../core/economy/economy';
import { getCareerLevel } from '../../core/progression/progression';
import { formatDuration, formatShort } from '../../core/shared/format';
import type { UpgradeId } from '../../core/catalog/upgrades.catalog';
import type { GameEvent } from '../gameEvents';
import type { GameSnapshot } from '../game.types';
import type { GameLogic, LogicResult, UpgradeView } from './gameLogic';
import { STARTER_RULES, costOf, onlineNodes, tapMultiplier, upgradeDef, uptimeChain } from './starterRules';
import { starterPurchases } from './starterPurchases';

const NO_CHANGE: LogicResult = { patch: {}, events: [] };

function effectText(id: UpgradeId, level: number): string {
  if (id === 'auto-script') return `+${formatShort(level * STARTER_RULES.autoTapsPerLevel, 1)}/s`;
  return `+${formatShort(level * STARTER_RULES.tapPowerPerLevel)}%`;
}

function income(state: GameSnapshot): Decimal {
  const lv = state.upgradeLevels;
  const career = getCareerLevel(state.xp).level;
  const auto = new Decimal(lv['auto-script'] * STARTER_RULES.autoTapsPerLevel).mul(tapPowerBase(career));
  return new Decimal(lv['passive-income'] * STARTER_RULES.passivePerLevel)
    .plus(auto)
    .plus(onlineNodes(state) * STARTER_RULES.incomePerOnlineNode)
    .mul(uptimeMultiplier(uptimeChain(state)));
}

/** Implementación provisional de GameLogic. Usa las fórmulas existentes de core/. */
export const starterLogic: GameLogic = {
  ...starterPurchases,

  tap(state, keyId, ctx) {
    const comboCount = Math.min(state.comboExpiresAt > ctx.now ? state.comboCount + 1 : 1, 100);
    const before = getCareerLevel(state.xp);
    const result = calculateTap({
      careerLevel: before.level,
      comboCount,
      uptimeChain: uptimeChain(state),
      tapUpgradeMultiplier: tapMultiplier(state),
      critChance: BASE_CRIT_CHANCE + state.upgradeLevels.critical * STARTER_RULES.critChancePerLevel,
      randomRoll: ctx.random(),
    });
    const xp = state.xp.plus(result.xp);
    const after = getCareerLevel(xp);
    const multiplier = Math.floor(result.comboMultiplier.toNumber());
    const prevMultiplier = Math.floor(comboMultiplier(state.comboCount).toNumber());
    const dropped = ctx.random() < BITS_DROP_CHANCE;

    const events: GameEvent[] = [
      { type: 'tap', keyId, amount: result.coins, critical: result.isCritical, combo: multiplier },
    ];
    if (multiplier > prevMultiplier && state.comboExpiresAt > ctx.now) events.push({ type: 'comboUp', multiplier });
    if (after.level > before.level) events.push({ type: 'levelUp', level: after.level, title: after.title });
    if (dropped) events.push({ type: 'btcDrop', amount: BITS_DROP_AMOUNT });

    return {
      patch: {
        coins: state.coins.plus(result.coins),
        btc: dropped ? state.btc.plus(BITS_DROP_AMOUNT) : state.btc,
        xp,
        comboCount,
        comboExpiresAt: ctx.now + COMBO_WINDOW_MS,
        stats: {
          ...state.stats,
          taps: state.stats.taps + 1,
          crits: state.stats.crits + (result.isCritical ? 1 : 0),
          bestCombo: Math.max(state.stats.bestCombo, multiplier),
        },
      },
      events,
    };
  },

  tick(state, deltaMs, ctx) {
    const patch: Partial<GameSnapshot> = {};
    if (state.comboCount > 0 && state.comboExpiresAt <= ctx.now) patch.comboCount = 0;
    const perSecond = income(state);
    if (perSecond.gt(0)) patch.coins = state.coins.plus(perSecond.mul(deltaMs / 1000));
    return Object.keys(patch).length ? { patch, events: [] } : NO_CHANGE;
  },

  incomePerSecond: income,
  uptimeMultiplier: (state) => uptimeMultiplier(uptimeChain(state)).toNumber(),
  comboMultiplier: (state) => (state.comboCount > 0 ? Math.floor(comboMultiplier(state.comboCount).toNumber()) : 1),
  careerLevel: (state) => {
    const level = getCareerLevel(state.xp);
    return { level: level.level, title: level.title };
  },

  upgradeView(state, id): UpgradeView {
    const level = state.upgradeLevels[id];
    const cost = costOf(state, id);
    const perSecond = income(state);
    const missing = cost.minus(state.coins);
    let eta: string | null = null;
    if (missing.gt(0)) eta = perSecond.gt(0) ? formatDuration(missing.div(perSecond).toNumber()) : 'Toca para ganar';
    return {
      cost,
      current: effectText(id, level),
      next: effectText(id, level + 1),
      eta,
      isMaxed: level >= upgradeDef(id).maxLevel,
    };
  },
};
