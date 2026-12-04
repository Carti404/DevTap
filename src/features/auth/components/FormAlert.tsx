import { LineIcon } from '../../../components/ui/LineIcon';

/** Aviso dentro de formularios: error (rojo suave) o información (azul suave). */
export function FormAlert({ tone = 'error', children }: { tone?: 'error' | 'info' | 'success'; children: string }) {
  const icon = tone === 'error' ? 'alert' : tone === 'success' ? 'check' : 'mail';
  return (
    <p className={`form-alert is-${tone}`} role={tone === 'error' ? 'alert' : 'status'} data-in>
      <LineIcon name={icon} size={18} />
      <span>{children}</span>
    </p>
  );
}
