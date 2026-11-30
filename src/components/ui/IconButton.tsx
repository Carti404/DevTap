import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  shape?: 'square' | 'round';
  tone?: 'plain' | 'dark' | 'soft';
  badge?: number;
  children: ReactNode;
}

/** Botón de icono limpio (flecha atrás, engranaje, acciones redondas laterales). */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, shape = 'square', tone = 'plain', badge, className = '', children, ...rest },
  ref,
) {
  return (
    <button ref={ref} type="button" aria-label={label} className={`icon-btn is-${shape} tone-${tone} ${className}`.trim()} {...rest}>
      {children}
      {badge !== undefined && badge > 0 && <span className="icon-badge">{badge}</span>}
    </button>
  );
});
