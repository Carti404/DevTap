export const BOOST_DURATION_MS = 60_000;
export const BOOST_CYCLE_MS = 360_000;
export const BOOST_MULTIPLIER = 2;

export function boostMultiplier(boostExpiresAt: number): number {
  return boostExpiresAt > 0 ? BOOST_MULTIPLIER : 1;
}
