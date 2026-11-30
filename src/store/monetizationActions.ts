import type { OfferDefinition } from '../core/catalog/shop.catalog';
import { purchases, rewardedAds, type MonetizationStatus } from '../services/monetization';
import { useUiStore } from './uiStore';

const MESSAGES: Record<MonetizationStatus, string> = {
  granted: '¡Listo!',
  cancelled: 'Cancelado',
  pending: 'Pendiente de confirmar',
  failed: 'No se pudo completar',
  unavailable: 'Disponible pronto',
};

/** PUNTO DE ENGANCHE: aquí se aplica la recompensa cuando el proveedor devuelve `granted`. */
export async function redeemOffer(offer: OfferDefinition): Promise<MonetizationStatus> {
  const status = offer.kind === 'rewarded-ad' ? await rewardedAds.show(offer.id) : await purchases.purchase(offer.id);
  useUiStore.getState().showToast(MESSAGES[status]);
  return status;
}

export async function restorePurchases(): Promise<MonetizationStatus> {
  const status = await purchases.restore();
  useUiStore.getState().showToast(MESSAGES[status]);
  return status;
}
