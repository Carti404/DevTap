import Decimal from 'decimal.js';
import { createInitialProject } from '../core/project/project';
import type { GameSnapshot } from './game.types';

/** Partida nueva. La lógica definitiva puede sustituirla al cargar un guardado. */
export function createInitialSnapshot(): GameSnapshot {
  return {
    coins: new Decimal(0),
    btc: new Decimal(0),
    xp: new Decimal(0),
    comboCount: 0,
    comboExpiresAt: 0,
    upgradeLevels: { 'tap-power': 0, 'passive-income': 0, critical: 0, 'offline-time': 0, 'auto-script': 0 },
    nodes: { core: 'ok', dev: 'locked', qa: 'locked', staging: 'locked', prod: 'locked' },
    ownedKeys: ['code', 'braces', 'prompt'],
    equippedKeys: ['code', 'braces'],
    stats: { taps: 0, crits: 0, bugsFixed: 0, bestCombo: 0, round: 1, offlineMinutes: 0 },
    bug: null,
    nextBugAt: 0,
    boostExpiresAt: 0,
    boostCooldownUntil: 0,
    project: createInitialProject(),
  };
}

/** Estado de muestra que reproduce las capturas del manual v1.2 (solo desarrollo, `?demo`). */
export function createDemoSnapshot(now: number): GameSnapshot {
  return {
    ...createInitialSnapshot(),
    coins: new Decimal(237000),
    btc: new Decimal(1.45),
    xp: new Decimal(260000),
    comboCount: 12,
    comboExpiresAt: now + 10 * 60 * 1000,
    upgradeLevels: { 'tap-power': 9, 'passive-income': 9, critical: 9, 'offline-time': 9, 'auto-script': 4 },
    nodes: { core: 'ok', dev: 'ok', qa: 'ok', staging: 'ok', prod: 'locked' },
    stats: { taps: 1840, crits: 37, bugsFixed: 16, bestCombo: 2, round: 8, offlineMinutes: 30 },
    nextBugAt: now + 2500,
  };
}
