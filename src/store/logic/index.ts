import type { GameLogic } from './gameLogic';
import { starterLogic } from './starterLogic';

/** Cambie esta línea para conectar la lógica definitiva del juego. */
export const activeLogic: GameLogic = starterLogic;
export type { GameLogic, LogicContext, LogicResult, UpgradeView } from './gameLogic';
