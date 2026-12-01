import type { MonetizationStatus, PurchasesPort, RewardedAdsPort } from './monetization.types';

const unavailable = async (): Promise<MonetizationStatus> => 'unavailable';

/** Implementaciones nulas hasta integrar AdMob y RevenueCat. */
export const rewardedAds: RewardedAdsPort = { show: unavailable };
export const purchases: PurchasesPort = { purchase: unavailable, restore: unavailable };
export type { MonetizationStatus } from './monetization.types';
