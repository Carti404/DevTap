import type { ButtonHTMLAttributes } from 'react';
import { LineIcon, type LineIconName } from './LineIcon';

interface AngledButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'menu';
  icon?: LineIconName;
  /** Texto a la derecha (valor actual de un ajuste). */
  value?: string;
}

/** Botón en flecha anclado al borde izquierdo (referencia Colorma): primario grande o ítem de menú oscuro. */
export function AngledButton({ variant = 'menu', icon, value, className = '', children, type = 'button', ...rest }: AngledButtonProps) {
  return (
    <button type={type} className={`angled is-${variant} ${className}`.trim()} {...rest}>
      {variant === 'primary' ? <span className="angled-play" aria-hidden="true" /> : icon && <LineIcon className="angled-ico" name={icon} />}
      <span className="angled-label">{children}</span>
      {value && <span className="angled-value">{value}</span>}
    </button>
  );
}
