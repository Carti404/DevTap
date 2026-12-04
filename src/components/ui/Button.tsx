import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { LineIcon, type LineIconName } from './LineIcon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: LineIconName;
  block?: boolean;
  loading?: boolean;
  children: ReactNode;
}

/** Botón en píldora del sistema «Studio»: primario amarillo DevTap, secundario con borde, fantasma. */
export function Button({ variant = 'primary', icon, block = false, loading = false, className = '', children, type = 'button', disabled, ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={`btn is-${variant} ${block ? 'is-block' : ''} ${loading ? 'is-loading' : ''} ${className}`.trim()}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="btn-spinner" aria-hidden="true" /> : icon && <LineIcon name={icon} size={20} />}
      <span>{children}</span>
    </button>
  );
}
