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
import { BOOST_CYCLE_MS, BOOST_DURATION_MS, boostMultiplier } from '../../core/boost/boost';
import { bugCoinReward, bugDamage, bugMaxHp, bugTimeLimitMs, bugVariant, bugXpReward, nextBugDelayMs } from '../../core/bugs/bugs';
import { OFFLINE_MINIMUM_SECONDS, OFFLINE_MINUTES_STAT_CAP, OFFLINE_SECONDS_PER_UPGRADE, calculateOfflineProgress } from '../../core/offline/offline';
import { getCareerLevel } from '../../core/progression/progression';
import { applyProjectWork, projectWorkForTap } from '../../core/project/project';
import { formatDuration, formatShort } from '../../core/shared/format';
import type { UpgradeId } from '../../core/catalog/upgrades.catalog';
import type { GameEvent } from '../gameEvents';
import type { BugEncounter, GameSnapshot } from '../game.types';
import type { GameLogic, LogicResult, UpgradeView } from './gameLogic';
import { STARTER_RULES, costOf, onlineNodes, tapMultiplier, upgradeDef, uptimeChain } from './starterRules';
import { starterPurchases } from './starterPurchases';

const NO_CHANGE: LogicResult = { patch: {}, events: [] };

function effectText(id: UpgradeId, level: number): string {
  if (id === 'auto-script') return `+${formatShort(level * STARTER_RULES.autoTapsPerLevel, 1)}/s`;
  if (id === 'offline-time') return `+${formatShort((level * OFFLINE_SECONDS_PER_UPGRADE) / 60, 0)} min offline`;
  if (id === 'passive-income') return `+${formatShort(level * STARTER_RULES.passivePerLevel, 1)}/s`;
  if (id === 'critical') return `+${formatShort(level * STARTER_RULES.critChancePerLevel * 100, 1)}% crítico`;
  return `+${formatShort(level * STARTER_RULES.tapPowerPerLevel * 100)}%`;
}

function baseIncome(state: GameSnapshot): Decimal {
  const lv = state.upgradeLevels;
  const career = getCareerLevel(state.xp).level;
  const auto = new Decimal(lv['auto-script'] * STARTER_RULES.autoTapsPerLevel).mul(tapPowerBase(career));
  return new Decimal(lv['passive-income'] * STARTER_RULES.passivePerLevel)
    .plus(auto)
    .plus(onlineNodes(state) * STARTER_RULES.incomePerOnlineNode);
}

function income(state: GameSnapshot): Decimal {
  return baseIncome(state)
    .mul(uptimeMultiplier(uptimeChain(state)))
    .mul(boostMultiplier(state.boostExpiresAt));
}

function spawnBug(state: GameSnapshot, now: number, randomRoll: number): BugEncounter {
  const maxHp = bugMaxHp(getCareerLevel(state.xp).level);
  return { hp: maxHp, maxHp, expiresAt: now + bugTimeLimitMs(maxHp), variant: bugVariant(randomRoll) };
}

/** Implementación provisional de GameLogic. Usa las fórmulas existentes de core/. */
export const starterLogic: GameLogic = {
  ...starterPurchases,

  tap(state, keyId, ctx) {
    const comboCount = Math.min(state.comboExpiresAt > ctx.now ? state.comboCount + 1 : 1, 100);
    const before = getCareerLevel(state.xp);
    const boost = boostMultiplier(state.boostExpiresAt);
    const result = calculateTap({
      careerLevel: before.level,
      comboCount,
      uptimeChain: uptimeChain(state),
      tapUpgradeMultiplier: tapMultiplier(state),
      critChance: BASE_CRIT_CHANCE + state.upgradeLevels.critical * STARTER_RULES.critChancePerLevel,
      randomRoll: ctx.random(),
    });

    let coinsGain = result.coins.mul(boost);
    let xpGain = result.xp;
    let bug = state.bug;
    let nextBugAt = state.nextBugAt;
    let bugsFixed = state.stats.bugsFixed;
    const events: GameEvent[] = [
      { type: 'tap', keyId, amount: coinsGain, critical: result.isCritical, combo: Math.floor(result.comboMultiplier.toNumber()) },
    ];

    if (bug) {
      const hp = Math.max(0, bug.hp - bugDamage({ critical: result.isCritical, comboMultiplier: result.comboMultiplier.toNumber() }));
      if (hp === 0) {
        const tapBase = tapPowerBase(before.level).mul(tapMultiplier(state)).mul(uptimeMultiplier(uptimeChain(state))).mul(boost);
        const rewardCoins = bugCoinReward({ incomePerSecond: income(state), tapBase });
        const rewardXp = bugXpReward(before.level);
        coinsGain = coinsGain.plus(rewardCoins);
        xpGain = xpGain.plus(rewardXp);
        bugsFixed += 1;
        bug = null;
        nextBugAt = ctx.now + nextBugDelayMs(ctx.random());
        events.push({ type: 'bug', phase: 'fixed', rewardCoins, rewardXp });
      } else {
        bug = { ...bug, hp };
      }
    }

    const xp = state.xp.plus(xpGain);
    const after = getCareerLevel(xp);
    const multiplier = Math.floor(result.comboMultiplier.toNumber());
    const prevMultiplier = Math.floor(comboMultiplier(state.comboCount).toNumber());
    const dropped = ctx.random() < BITS_DROP_CHANCE;
    const tapPower = tapPowerBase(before.level).mul(tapMultiplier(state)).toNumber();
    const projectResult = applyProjectWork(state.project, state.project.activeLayer, projectWorkForTap(tapPower, result.comboMultiplier.toNumber()));

    if (projectResult.completed) events.push({ type: 'projectLayerCompleted', layer: state.project.activeLayer });
    if (multiplier > prevMultiplier && state.comboExpiresAt > ctx.now) events.push({ type: 'comboUp', multiplier });
    if (after.level > before.level) events.push({ type: 'levelUp', level: after.level, title: after.title });
    if (dropped) events.push({ type: 'btcDrop', amount: BITS_DROP_AMOUNT });

    return {
      patch: {
        coins: state.coins.plus(coinsGain),
        btc: dropped ? state.btc.plus(BITS_DROP_AMOUNT) : state.btc,
        xp,
        comboCount,
        comboExpiresAt: ctx.now + COMBO_WINDOW_MS,
        bug,
        nextBugAt,
        project: projectResult.project,
        stats: {
          ...state.stats,
          taps: state.stats.taps + 1,
          crits: state.stats.crits + (result.isCritical ? 1 : 0),
          bestCombo: Math.max(state.stats.bestCombo, multiplier),
          bugsFixed,
        },
      },
      events,
    };
  },

  tick(state, deltaMs, ctx) {
    const patch: Partial<GameSnapshot> = {};
    const events: GameEvent[] = [];
    if (state.comboCount > 0 && state.comboExpiresAt <= ctx.now) patch.comboCount = 0;
    if (state.boostExpiresAt > 0 && state.boostExpiresAt <= ctx.now) {
      patch.boostExpiresAt = 0;
      events.push({ type: 'boost', phase: 'expired' });
    }
    if (state.boostCooldownUntil > 0 && state.boostCooldownUntil <= ctx.now) patch.boostCooldownUntil = 0;
    const perSecond = income(state);
    if (perSecond.gt(0)) patch.coins = state.coins.plus(perSecond.mul(deltaMs / 1000));

    let nextBugAt = state.nextBugAt;
    if (nextBugAt === 0) nextBugAt = ctx.now + nextBugDelayMs(ctx.random());
    if (state.bug && state.bug.expiresAt <= ctx.now) {
      patch.bug = null;
      nextBugAt = ctx.now + nextBugDelayMs(ctx.random());
      events.push({ type: 'bug', phase: 'failed' });
    } else if (!state.bug && ctx.now >= nextBugAt) {
      patch.bug = spawnBug(state, ctx.now, ctx.random());
      events.push({ type: 'bug', phase: 'spawn' });
    }
    if (nextBugAt !== state.nextBugAt) patch.nextBugAt = nextBugAt;

    return Object.keys(patch).length || events.length ? { patch, events } : NO_CHANGE;
  },

  activateBoost(state, ctx) {
    if (state.boostExpiresAt > ctx.now) {
      return { patch: {}, events: [{ type: 'boost', phase: 'active', remainingMs: state.boostExpiresAt - ctx.now }] };
    }
    if (state.boostCooldownUntil > ctx.now) {
      return { patch: {}, events: [{ type: 'boost', phase: 'cooldown', remainingMs: state.boostCooldownUntil - ctx.now }] };
    }
    return {
      patch: {
        boostExpiresAt: ctx.now + BOOST_DURATION_MS,
        boostCooldownUntil: ctx.now + BOOST_CYCLE_MS,
      },
      events: [{ type: 'boost', phase: 'activated' }],
    };
  },

  applyOfflineProgress(state, elapsedSeconds) {
    const progress = calculateOfflineProgress({
      incomePerSecond: baseIncome(state),
      elapsedSeconds,
      offlineUpgradeLevel: state.upgradeLevels['offline-time'],
    });
    if (progress.creditedSeconds < OFFLINE_MINIMUM_SECONDS || progress.coins.lte(0)) return NO_CHANGE;
    const minutes = Math.floor(progress.creditedSeconds / 60);
    return {
      patch: {
        coins: state.coins.plus(progress.coins),
        comboCount: 0,
        comboExpiresAt: 0,
        stats: { ...state.stats, offlineMinutes: Math.min(OFFLINE_MINUTES_STAT_CAP, state.stats.offlineMinutes + minutes) },
      },
      events: [{ type: 'offlineProgress', coins: progress.coins, minutes }],
    };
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
