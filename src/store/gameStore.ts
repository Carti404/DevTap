import { create } from 'zustand';
import type { KeycapId } from '../core/catalog/keycaps.catalog';
import type { NodeId } from '../core/catalog/network.catalog';
import type { PackId } from '../core/catalog/shop.catalog';
import type { UpgradeId } from '../core/catalog/upgrades.catalog';
import { gameEvents } from './gameEvents';
import type { GameSnapshot, ScreenPoint } from './game.types';
import { createInitialSnapshot } from './initialState';
import { activeLogic, type LogicContext, type LogicResult } from './logic';

interface GameActions {
  tap: (keyId: KeycapId, origin?: ScreenPoint) => void;
  tick: (deltaMs: number) => void;
  buyUpgrade: (id: UpgradeId) => void;
  buyNode: (id: NodeId) => void;
  openPack: (id: PackId) => void;
  equipKey: (keyId: KeycapId) => void;
  activateBoost: () => void;
  applyOfflineProgress: (elapsedSeconds: number) => void;
  /** Reemplaza el estado completo (cargar guardado, semilla de demo, reinicio). */
  loadSnapshot: (snapshot: GameSnapshot) => void;
}

export type GameState = GameSnapshot & GameActions;

/** Tiempo y azar reales solo aquí; la lógica los recibe inyectados. */
const context = (): LogicContext => ({ now: Date.now(), random: Math.random });

export const useGameStore = create<GameState>((set, get) => {
  /** Aplica el resultado de la lógica y después avisa a la capa de efectos. */
  const commit = (result: LogicResult): void => {
    if (Object.keys(result.patch).length) set(result.patch);
    if (result.events.length) gameEvents.emit(result.events);
  };

  return {
    ...createInitialSnapshot(),

    tap: (keyId, origin) => {
      const result = activeLogic.tap(get(), keyId, context());
      result.events = result.events.map((e) => (e.type === 'tap' ? { ...e, origin } : e));
      commit(result);
    },
    tick: (deltaMs) => commit(activeLogic.tick(get(), deltaMs, context())),
    buyUpgrade: (id) => commit(activeLogic.buyUpgrade(get(), id, context())),
    buyNode: (id) => commit(activeLogic.buyNode(get(), id, context())),
    openPack: (id) => commit(activeLogic.openPack(get(), id, context())),
    equipKey: (keyId) => commit(activeLogic.equipKey(get(), keyId)),
    activateBoost: () => commit(activeLogic.activateBoost(get(), context())),
    applyOfflineProgress: (elapsedSeconds) => commit(activeLogic.applyOfflineProgress(get(), elapsedSeconds)),
    loadSnapshot: (snapshot) => set(snapshot),
  };
});

/** Lecturas derivadas para la UI: la fórmula vive en la lógica, no en los componentes. */
export const gameSelectors = {
  income: (s: GameSnapshot) => activeLogic.incomePerSecond(s),
  uptime: (s: GameSnapshot) => activeLogic.uptimeMultiplier(s),
  combo: (s: GameSnapshot) => activeLogic.comboMultiplier(s),
  career: (s: GameSnapshot) => activeLogic.careerLevel(s),
  upgrade: (s: GameSnapshot, id: UpgradeId) => activeLogic.upgradeView(s, id),
  nodeCost: (s: GameSnapshot, id: NodeId) => activeLogic.nodeCost(s, id),
};
