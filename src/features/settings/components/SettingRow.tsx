import type { LineIconName } from '../../../components/ui/LineIcon';
import { LineIcon } from '../../../components/ui/LineIcon';

type Tone = 'blue' | 'violet' | 'yellow' | 'green' | 'red';

interface RowBase {
  icon: LineIconName;
  tone?: Tone;
  hint?: string;
  children: string;
}

/** Fila de lista agrupada: tile de icono teñido, texto y valor con chevron. */
export function SettingRow({ icon, tone = 'blue', hint, value, onClick, children }: RowBase & { value?: string; onClick: () => void }) {
  return (
    <button type="button" className="setting-row" onClick={onClick}>
      <span className={`setting-icon is-${tone}`} aria-hidden="true"><LineIcon name={icon} size={22} /></span>
      <span className="setting-text">
        <span className="setting-label">{children}</span>
        {hint && <span className="setting-hint">{hint}</span>}
      </span>
      {value && <span className="setting-value">{value}</span>}
      <LineIcon className="setting-chevron" name="chevronRight" size={18} />
    </button>
  );
}

/** Fila con interruptor accesible (role=switch). */
export function SettingSwitch({ icon, tone = 'blue', hint, checked, onChange, children }: RowBase & { checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <button type="button" className="setting-row" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
      <span className={`setting-icon is-${tone}`} aria-hidden="true"><LineIcon name={icon} size={22} /></span>
      <span className="setting-text">
        <span className="setting-label">{children}</span>
        {hint && <span className="setting-hint">{hint}</span>}
      </span>
      <span className={`switch ${checked ? 'is-on' : ''}`.trim()} aria-hidden="true"><i /></span>
    </button>
  );
}
