import type Decimal from 'decimal.js';
import type { KeycapId, Rarity } from '../core/catalog/keycaps.catalog';
import type { NodeId } from '../core/catalog/network.catalog';
import type { ProjectLayerId } from '../core/project/project';
import type { ScreenPoint } from './game.types';

/**
 * Eventos de juego que la lógica emite y la capa de efectos (sonido, háptica, partículas) escucha.
 * Así la lógica no conoce GSAP, three.js ni WebAudio, y la UI no conoce fórmulas.
 */
export type GameEvent =
  | { type: 'tap'; keyId: KeycapId; amount: Decimal; critical: boolean; combo: number; origin?: ScreenPoint }
  | { type: 'comboUp'; multiplier: number }
  | { type: 'levelUp'; level: number; title: string }
  | { type: 'btcDrop'; amount: Decimal }
  | { type: 'purchase'; kind: 'upgrade' | 'node' | 'pack'; id: string; cost: Decimal }
  | { type: 'denied'; kind: 'upgrade' | 'node' | 'pack'; id: string; reason: 'funds' | 'max' | 'locked' }
  | { type: 'nodeOnline'; id: NodeId }
  | { type: 'packOpened'; keyId: KeycapId; rarity: Rarity; isNew: boolean }
  | { type: 'equip'; keyId: KeycapId; slot: 0 | 1 }
  | { type: 'bug'; phase: 'spawn' | 'fixed' | 'failed'; rewardCoins?: Decimal; rewardXp?: Decimal }
  | { type: 'boost'; phase: 'activated' | 'expired' | 'cooldown' | 'active'; remainingMs?: number }
  | { type: 'offlineProgress'; coins: Decimal; minutes: number }
  | { type: 'projectLayerCompleted'; layer: ProjectLayerId };

type Listener = (event: GameEvent) => void;

const listeners = new Set<Listener>();

export const gameEvents = {
  emit(events: readonly GameEvent[]): void {
    events.forEach((event) => listeners.forEach((listener) => listener(event)));
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
