import Decimal from 'decimal.js';

export const BUG_SPAWN_MIN_MS = 120_000;
export const BUG_SPAWN_MAX_MS = 240_000;
export const BUG_VARIANTS = ['mite', 'beetle', 'worm'] as const;
export type BugVariant = (typeof BUG_VARIANTS)[number];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Dificultad de GDD §8: HP equivalente a los taps base requeridos según carrera. */
export function bugMaxHp(careerLevel: number): number {
  return clamp(8 + 2 * careerLevel, 10, 28);
}

export function bugVariant(randomRoll: number): BugVariant {
  const clamped = Math.min(0.999999, Math.max(0, randomRoll));
  return BUG_VARIANTS[Math.floor(clamped * BUG_VARIANTS.length)];
}

export function bugTimeLimitMs(maxHp: number): number {
  return (8 + Math.floor(maxHp / 10)) * 1000;
}

/** Críticos golpean +2 y el combo añade daño progresivo sin hacer trivial el evento. */
export function bugDamage(input: { critical: boolean; comboMultiplier: number }): number {
  const comboBonus = Math.floor(Math.max(0, input.comboMultiplier - 1) / 2);
  return 1 + (input.critical ? 2 : 0) + comboBonus;
}

export function nextBugDelayMs(randomRoll: number): number {
  const clamped = Math.min(0.999999, Math.max(0, randomRoll));
  return BUG_SPAWN_MIN_MS + Math.floor(clamped * (BUG_SPAWN_MAX_MS - BUG_SPAWN_MIN_MS));
}

export function bugXpReward(careerLevel: number, prestigeMultiplier = 1): Decimal {
  return new Decimal(40 * careerLevel).mul(prestigeMultiplier);
}

export function bugCoinReward(input: { incomePerSecond: Decimal; tapBase: Decimal }): Decimal {
  return input.incomePerSecond.mul(120).plus(input.tapBase.mul(20));
}
