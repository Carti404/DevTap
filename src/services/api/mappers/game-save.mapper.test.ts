import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';
import { createInitialSnapshot } from '../../../store/initialState';
import { parseGameSave, parseGameSaveWithMetadata, serializeGameSave } from './game-save.mapper';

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
    expect(restored?.project.layers.frontend.status).toBe('active');
  });

  it('acepta guardados anteriores sin boost y conserva savedAt', () => {
    const envelope = serializeGameSave(createInitialSnapshot(), new Date('2026-01-01T00:00:00.000Z')) as unknown as Record<string, unknown>;
    const data = envelope.data as Record<string, unknown>;
    expect(data).not.toHaveProperty('boostExpiresAt');
    expect(data).not.toHaveProperty('boostCooldownUntil');
    delete data.project;

    const restored = parseGameSaveWithMetadata(envelope);
    expect(restored?.savedAt).toBe('2026-01-01T00:00:00.000Z');
    expect(restored?.snapshot.boostExpiresAt).toBe(0);
    expect(restored?.snapshot.boostCooldownUntil).toBe(0);
    expect(restored?.snapshot.project.layers.frontend.progress).toBe(0);
  });

  it('rechaza una capa marcada como completa sin el trabajo requerido', () => {
    const envelope = JSON.parse(JSON.stringify(serializeGameSave(createInitialSnapshot()))) as Record<string, unknown>;
    const data = envelope.data as { project: { layers: { frontend: { progress: number; status: string } } } };
    data.project.layers.frontend = { progress: 999, status: 'complete' };

    expect(parseGameSave(envelope)).toBeNull();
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
