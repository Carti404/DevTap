import type { ButtonHTMLAttributes } from 'react';

export type ChunkyVariant = 'primary' | 'play' | 'back' | 'orange' | 'pink' | 'peri' | 'violet' | 'ghost';
export type ChunkySize = 'md' | 'compact' | 'wide' | 'back-sm';

interface ChunkyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ChunkyVariant;
  size?: ChunkySize;
}

/** Botón de juego plano: cara sólida, canto inferior de 5 px y hundimiento al pulsar (manual §2). */
export function ChunkyButton({ variant = 'primary', size = 'md', className = '', type = 'button', ...rest }: ChunkyButtonProps) {
  const sizeClass = size === 'md' ? '' : size === 'back-sm' ? 'compact back-sm' : size;
  return <button type={type} className={`btn-chunky ${variant} ${sizeClass} ${className}`.trim()} {...rest} />;
}
