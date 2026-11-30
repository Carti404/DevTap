import Decimal from 'decimal.js';

export const BASE_CRIT_CHANCE = 0.02;
export const BASE_CRIT_MULTIPLIER = 2.5;
export const BASE_COMBO_CAP = 10;
export const COMBO_WINDOW_MS = 1250;
export const BITS_DROP_CHANCE = 0.0001;
export const BITS_DROP_AMOUNT = new Decimal(0.05);

export function tapPowerBase(careerLevel: number): Decimal {
  return new Decimal(1).plus(new Decimal(0.75).mul(careerLevel - 1));
}

export function xpBaseTap(careerLevel: number): Decimal {
  return new Decimal(1 + Math.floor((careerLevel - 1) / 2));
}

export function comboMultiplier(comboCount: number, comboCap = BASE_COMBO_CAP): Decimal {
  const clampedCombo = Math.min(Math.max(comboCount, 0), 100);
  return new Decimal(1).plus(new Decimal(comboCap - 1).mul(clampedCombo).div(100));
}

export function uptimeMultiplier(uptimeChain: number): Decimal {
  if (uptimeChain <= 0) return new Decimal(1);
  return new Decimal(Math.min(5, 1 + uptimeChain));
}

export interface TapCalculationInput {
  careerLevel: number;
  comboCount: number;
  uptimeChain?: number;
  tapUpgradeMultiplier?: Decimal;
  prestigeMultiplier?: Decimal;
  permanentCoinMultiplier?: Decimal;
  critChance?: number;
  critMultiplier?: number;
  randomRoll?: number;
}

export interface TapCalculationResult {
  baseCoins: Decimal;
  coins: Decimal;
  xp: Decimal;
  isCritical: boolean;
  comboMultiplier: Decimal;
}

export function calculateTap(input: TapCalculationInput): TapCalculationResult {
  const comboMult = comboMultiplier(input.comboCount);
  const uptimeMult = uptimeMultiplier(input.uptimeChain ?? 0);
  const tapUpgradeMultiplier = input.tapUpgradeMultiplier ?? new Decimal(1);
  const prestigeMultiplier = input.prestigeMultiplier ?? new Decimal(1);
  const permanentCoinMultiplier = input.permanentCoinMultiplier ?? new Decimal(1);
  const critChance = input.critChance ?? BASE_CRIT_CHANCE;
  const critMultiplier = input.critMultiplier ?? BASE_CRIT_MULTIPLIER;
  const randomRoll = input.randomRoll ?? Math.random();

  const baseCoins = tapPowerBase(input.careerLevel)
    .mul(tapUpgradeMultiplier)
    .mul(comboMult)
    .mul(uptimeMult)
    .mul(permanentCoinMultiplier)
    .mul(prestigeMultiplier);

  const isCritical = randomRoll < critChance;
  const coins = isCritical ? baseCoins.mul(critMultiplier) : baseCoins;
  const xp = xpBaseTap(input.careerLevel).mul(comboMult).mul(prestigeMultiplier);

  return {
    baseCoins,
    coins,
    xp,
    isCritical,
    comboMultiplier: comboMult,
  };
}

export function upgradeCost(baseCost: Decimal, growthFactor: number, currentLevel: number): Decimal {
  return baseCost.mul(new Decimal(growthFactor).pow(currentLevel));
}

export function prestigeMultiplier(exits: number): Decimal {
  return new Decimal(1).plus(new Decimal(0.5).mul(exits));
}
