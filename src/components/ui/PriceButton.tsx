import type { ButtonHTMLAttributes } from 'react';
import { GameIcon } from './GameIcon';

interface PriceButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  price: string;
  currency?: 'coins' | 'btc';
  canAfford?: boolean;
}

export function PriceButton({ price, currency = 'coins', canAfford = true, className = '', ...rest }: PriceButtonProps) {
  return (
    <button type="button" className={`price-btn ${canAfford ? '' : 'is-short'} ${className}`.trim()} {...rest}>
      <GameIcon name={currency === 'btc' ? 'icons/btc' : 'icons/coin'} />
      {price}
    </button>
  );
}
