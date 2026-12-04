import type Decimal from 'decimal.js';
import type { KeycapId } from '../../core/catalog/keycaps.catalog';
import type { NodeId } from '../../core/catalog/network.catalog';
import type { PackId } from '../../core/catalog/shop.catalog';
import type { UpgradeId } from '../../core/catalog/upgrades.catalog';
import type { GameEvent } from '../gameEvents';
import type { GameSnapshot } from '../game.types';

/** Tiempo y azar se inyectan para que la lógica sea determinista en pruebas (regla 02 §6). */
export interface LogicContext {
  now: number;
  random: () => number;
}

export interface LogicResult {
  patch: Partial<GameSnapshot>;
  events: GameEvent[];
}

export interface UpgradeView {
  cost: Decimal;
  current: string;
  next: string;
  /** Texto corto bajo el precio (p. ej. tiempo para poder pagarlo); null lo oculta. */
  eta: string | null;
  isMaxed: boolean;
}

/**
 * PUNTO DE ENGANCHE PRINCIPAL para la lógica del juego.
 * El store solo llama a estos métodos y aplica `patch` + emite `events`.
 * Para conectar la lógica definitiva, implemente esta interfaz y regístrela en `logic/index.ts`.
 */
export interface GameLogic {
  tap(state: GameSnapshot, keyId: KeycapId, ctx: LogicContext): LogicResult;
  tick(state: GameSnapshot, deltaMs: number, ctx: LogicContext): LogicResult;
  buyUpgrade(state: GameSnapshot, id: UpgradeId, ctx: LogicContext): LogicResult;
  buyNode(state: GameSnapshot, id: NodeId, ctx: LogicContext): LogicResult;
  openPack(state: GameSnapshot, id: PackId, ctx: LogicContext): LogicResult;
  equipKey(state: GameSnapshot, keyId: KeycapId): LogicResult;
  activateBoost(state: GameSnapshot, ctx: LogicContext): LogicResult;
  applyOfflineProgress(state: GameSnapshot, elapsedSeconds: number): LogicResult;

  incomePerSecond(state: GameSnapshot): Decimal;
  uptimeMultiplier(state: GameSnapshot): number;
  comboMultiplier(state: GameSnapshot): number;
  upgradeView(state: GameSnapshot, id: UpgradeId): UpgradeView;
  nodeCost(state: GameSnapshot, id: NodeId): Decimal;
  careerLevel(state: GameSnapshot): { level: number; title: string };
}
