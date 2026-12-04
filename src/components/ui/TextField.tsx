import { useId, useState, type InputHTMLAttributes } from 'react';
import { LineIcon, type LineIconName } from './LineIcon';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: LineIconName;
  error?: string;
  hint?: string;
}

/** Campo con etiqueta arriba, relleno suave, icono opcional y botón para mostrar la contraseña. */
export function TextField({ label, icon, error, hint, type = 'text', id, className = '', ...rest }: TextFieldProps) {
  const autoId = useId();
  const fieldId = id ?? `f${autoId.replace(/:/g, '')}`;
  const [reveal, setReveal] = useState(false);
  const isPassword = type === 'password';
  const describedBy = error ? `${fieldId}-err` : hint ? `${fieldId}-hint` : undefined;

  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`.trim()} data-in>
      <label htmlFor={fieldId}>{label}</label>
      <div className="field-control">
        {icon && <LineIcon className="field-icon" name={icon} size={20} />}
        <input id={fieldId} type={isPassword && reveal ? 'text' : type} aria-invalid={!!error} aria-describedby={describedBy} {...rest} />
        {isPassword && (
          <button type="button" className="field-toggle" onClick={() => setReveal((v) => !v)} aria-label={reveal ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={reveal}>
            <LineIcon name={reveal ? 'eyeOff' : 'eye'} size={20} />
          </button>
        )}
      </div>
      {error ? (
        <p id={`${fieldId}-err`} className="field-error" role="alert">{error}</p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="field-hint">{hint}</p>
      ) : null}
    </div>
  );
}
