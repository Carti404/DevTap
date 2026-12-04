import { useSettingsStore } from '../../store/settingsStore';
import { LineIcon } from './LineIcon';

/** Alterna tema claro/oscuro (sol/luna) como en SpyderQ v2. */
export function ThemeToggle() {
  const theme = useSettingsStore((s) => s.theme);
  const update = useSettingsStore((s) => s.update);
  const dark = theme === 'dark';
  return (
    <button type="button" className="icon-btn theme-toggle" aria-label={dark ? 'Usar tema claro' : 'Usar tema oscuro'} onClick={() => update({ theme: dark ? 'light' : 'dark' })}>
      <LineIcon name={dark ? 'sun' : 'moon'} size={20} />
    </button>
  );
}
