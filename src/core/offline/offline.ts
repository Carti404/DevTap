import Decimal from 'decimal.js';

export const OFFLINE_BASE_LIMIT_SECONDS = 1800;
export const OFFLINE_SECONDS_PER_UPGRADE = 300;
export const OFFLINE_MAX_LIMIT_SECONDS = 28_800;
export const OFFLINE_BASE_EFFICIENCY = 0.5;
export const OFFLINE_MINIMUM_SECONDS = 60;
export const OFFLINE_MINUTES_STAT_CAP = 100_000;

export interface OfflineProgressInput {
  incomePerSecond: Decimal;
  elapsedSeconds: number;
  offlineUpgradeLevel: number;
}

export interface OfflineProgressResult {
  coins: Decimal;
  creditedSeconds: number;
  limitSeconds: number;
  wasCapped: boolean;
}

export function offlineLimitSeconds(offlineUpgradeLevel: number): number {
  const level = Math.max(0, Math.floor(offlineUpgradeLevel));
  return Math.min(OFFLINE_MAX_LIMIT_SECONDS, OFFLINE_BASE_LIMIT_SECONDS + level * OFFLINE_SECONDS_PER_UPGRADE);
}

/** Progreso offline: sin combo ni uptime, con eficiencia base del 50%. */
export function calculateOfflineProgress(input: OfflineProgressInput): OfflineProgressResult {
  const elapsedSeconds = Math.max(0, input.elapsedSeconds);
  const limitSeconds = offlineLimitSeconds(input.offlineUpgradeLevel);
  const creditedSeconds = Math.min(elapsedSeconds, limitSeconds);
  const income = Decimal.max(0, input.incomePerSecond);
  return {
    coins: income.mul(creditedSeconds).mul(OFFLINE_BASE_EFFICIENCY),
    creditedSeconds,
    limitSeconds,
    wasCapped: elapsedSeconds > limitSeconds,
  };
}
