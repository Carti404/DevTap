import type { ToastType } from '../components/ui/toastStore';
import type { OfferDefinition } from '../core/catalog/shop.catalog';
import { purchases, rewardedAds, type MonetizationStatus } from '../services/monetization';
import { useUiStore } from './uiStore';

const MESSAGES: Record<MonetizationStatus, { text: string; type: ToastType }> = {
  granted: { text: '¡Listo!', type: 'success' },
  cancelled: { text: 'Cancelado', type: 'message' },
  pending: { text: 'Pendiente de confirmar', type: 'warning' },
  failed: { text: 'No se pudo completar', type: 'error' },
  unavailable: { text: 'Disponible pronto', type: 'message' },
};

/** PUNTO DE ENGANCHE: aquí se aplica la recompensa cuando el proveedor devuelve `granted`. */
export async function redeemOffer(offer: OfferDefinition): Promise<MonetizationStatus> {
  const status = offer.kind === 'rewarded-ad' ? await rewardedAds.show(offer.id) : await purchases.purchase(offer.id);
  const { text, type } = MESSAGES[status];
  useUiStore.getState().showToast(text, type);
  return status;
}

export async function restorePurchases(): Promise<MonetizationStatus> {
  const status = await purchases.restore();
  const { text, type } = MESSAGES[status];
  useUiStore.getState().showToast(text, type);
  return status;
}
