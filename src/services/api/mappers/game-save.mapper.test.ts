import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';
import { createInitialSnapshot } from '../../../store/initialState';
import { parseGameSave, serializeGameSave } from './game-save.mapper';

describe('game-save mapper', () => {
  it('serializa y restaura un snapshot válido', () => {
    const snapshot = createInitialSnapshot();
    snapshot.coins = new Decimal('123.45');
    snapshot.xp = new Decimal('67');
    const envelope = serializeGameSave(snapshot, new Date('2026-01-01T00:00:00.000Z'));
    const restored = parseGameSave(envelope);
    expect(restored?.coins.toString()).toBe('123.45');
    expect(restored?.xp.toString()).toBe('67');
    expect(restored?.equippedKeys).toEqual(snapshot.equippedKeys);
  });

  it('rechaza datos corruptos o niveles fuera de rango', () => {
    const envelope = serializeGameSave(createInitialSnapshot());
    const corrupt = JSON.parse(JSON.stringify(envelope)) as Record<string, unknown>;
    (corrupt.data as Record<string, unknown>).coins = 'Infinity';
    expect(parseGameSave(corrupt)).toBeNull();

    const impossible = JSON.parse(JSON.stringify(envelope)) as Record<string, unknown>;
    ((impossible.data as Record<string, unknown>).upgradeLevels as Record<string, number>)['tap-power'] = 999;
    expect(parseGameSave(impossible)).toBeNull();
  });
});
