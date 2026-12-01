import type { UpgradeId } from '../../../core/catalog/upgrades.catalog';
import { gameSelectors, useGameStore } from '../../../store/gameStore';
import type { UpgradeView } from '../../../store/logic';

/**
 * Vista de una mejora. Zustand compara por referencia, así que se suscribe a una firma
 * en texto y solo re-renderiza cuando cambia algo visible (precio, delta, ETA o si alcanza).
 */
export function useUpgradeView(id: UpgradeId): UpgradeView & { canAfford: boolean } {
  useGameStore((s) => {
    const v = gameSelectors.upgrade(s, id);
    return `${v.cost.toString()}|${v.current}|${v.next}|${v.eta}|${v.isMaxed}|${s.coins.gte(v.cost)}`;
  });
  const state = useGameStore.getState();
  const view = gameSelectors.upgrade(state, id);
  return { ...view, canAfford: !view.isMaxed && state.coins.gte(view.cost) };
}
