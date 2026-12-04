import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';
import { OFFLINE_BASE_LIMIT_SECONDS, OFFLINE_MAX_LIMIT_SECONDS, calculateOfflineProgress, offlineLimitSeconds } from './offline';

describe('offline progress', () => {
  it('otorga el 50% de la producción dentro del límite base', () => {
    const result = calculateOfflineProgress({
      incomePerSecond: new Decimal(2),
      elapsedSeconds: 600,
      offlineUpgradeLevel: 0,
    });

    expect(result.coins.toString()).toBe('600');
    expect(result.creditedSeconds).toBe(600);
    expect(result.wasCapped).toBe(false);
  });

  it('limita el tiempo acumulado al tope base de 30 minutos', () => {
    const result = calculateOfflineProgress({
      incomePerSecond: new Decimal(1),
      elapsedSeconds: OFFLINE_BASE_LIMIT_SECONDS + 600,
      offlineUpgradeLevel: 0,
    });

    expect(result.creditedSeconds).toBe(OFFLINE_BASE_LIMIT_SECONDS);
    expect(result.coins.toString()).toBe('900');
    expect(result.wasCapped).toBe(true);
  });

  it('la mejora de tiempo offline amplía el tope sin superar el máximo', () => {
    expect(offlineLimitSeconds(1)).toBe(2100);
    expect(offlineLimitSeconds(100)).toBe(OFFLINE_MAX_LIMIT_SECONDS);
  });

  it('nunca produce monedas negativas', () => {
    const result = calculateOfflineProgress({
      incomePerSecond: new Decimal(-5),
      elapsedSeconds: 600,
      offlineUpgradeLevel: 0,
    });

    expect(result.coins.toString()).toBe('0');
  });
});
