import type { InputHTMLAttributes } from 'react';

interface DarkFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

/** Campo minimalista sobre fondo oscuro: etiqueta espaciada y línea inferior. */
export function DarkField({ label, error, id, ...rest }: DarkFieldProps) {
  const fieldId = id ?? `f-${label.toLowerCase().replace(/\W+/g, '-')}`;
  return (
    <label className={`dark-field ${error ? 'has-error' : ''}`.trim()} htmlFor={fieldId} data-in>
      <span>{label}</span>
      <input id={fieldId} aria-invalid={!!error} aria-describedby={error ? `${fieldId}-err` : undefined} {...rest} />
      {error && (
        <em id={`${fieldId}-err`} role="alert">
          {error}
        </em>
      )}
    </label>
  );
}
