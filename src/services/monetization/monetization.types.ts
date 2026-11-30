/**
 * Puertos de monetización (AdMob / RevenueCat en el GDD §9). La recompensa o el entitlement
 * solo se otorga cuando el proveedor/servidor lo confirma (regla 01 §8).
 */
export type MonetizationStatus = 'granted' | 'cancelled' | 'pending' | 'failed' | 'unavailable';

export interface RewardedAdsPort {
  show(placement: string): Promise<MonetizationStatus>;
}

export interface PurchasesPort {
  purchase(productId: string): Promise<MonetizationStatus>;
  restore(): Promise<MonetizationStatus>;
}
