/** Sobres y ofertas de la Tienda. Las compras reales deben validarse en servidor/RevenueCat (regla 01 §5). */
export type PackId = 'legendary' | 'basic';
export type Currency = 'coins' | 'btc';

export interface PackDefinition {
  id: PackId;
  name: string;
  blurb: string;
  art: string | null;
  cost: number;
  currency: Currency;
}

export const PACKS: readonly PackDefinition[] = [
  { id: 'legendary', name: 'Legendario', blurb: 'Garantizado: tecla rara en 20 aperturas.', art: 'ui/pack-legend', cost: 35, currency: 'btc' },
  { id: 'basic', name: 'Básico', blurb: 'Una tecla común o rara.', art: 'ui/pack-basic', cost: 5000, currency: 'coins' },
];

export type OfferId = 'auto-script-ad' | 'no-ads';

export interface OfferDefinition {
  id: OfferId;
  name: string;
  detail: string;
  icon: string;
  cta: string;
  kind: 'rewarded-ad' | 'iap';
}

export const OFFERS: readonly OfferDefinition[] = [
  { id: 'auto-script-ad', name: 'Auto-Script', detail: '15 taps/s', icon: 'icons/bot', cta: 'Ver anuncio', kind: 'rewarded-ad' },
  { id: 'no-ads', name: 'Sin anuncios', detail: 'Permanente', icon: 'ui/ads-off', cta: '$4.99', kind: 'iap' },
];
