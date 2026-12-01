import type { SwitchId, ThemeId } from '../../../services/persistence/settings.repository';

/** Switches: cambian el sonido sintetizado de cada tap (GDD §7). */
export const SWITCH_OPTIONS: readonly { id: SwitchId; label: string; art: string }[] = [
  { id: 'membrane', label: 'Membrana', art: 'keycaps/cloud-idle' },
  { id: 'blue', label: 'Blue', art: 'keycaps/code-idle' },
  { id: 'red', label: 'Red', art: 'keycaps/bug-idle' },
  { id: 'brown', label: 'Brown', art: 'keycaps/coffee-idle' },
];

export const THEME_OPTIONS: readonly { id: ThemeId; label: string; art: string }[] = [
  { id: 'light', label: 'Cielo', art: 'logo/isotype' },
  { id: 'dark', label: 'Navy', art: 'logo/isotype-pressed' },
];
