import { isEnvelope, wrap } from './save-envelope';
import { WebKeyValueStorage, type KeyValueStorage } from './key-value.storage';

export type ThemeId = 'light' | 'dark';
export type SwitchId = 'membrane' | 'blue' | 'red' | 'brown';

export interface PlayerSettings {
  theme: ThemeId;
  soundOn: boolean;
  hapticsOn: boolean;
  reduceMotion: boolean;
  switchId: SwitchId;
}

export const DEFAULT_SETTINGS: PlayerSettings = {
  theme: 'dark',
  soundOn: true,
  hapticsOn: true,
  reduceMotion: false,
  switchId: 'blue',
};

const KEY = 'devtap.settings';
const VERSION = 1;
const SWITCHES: SwitchId[] = ['membrane', 'blue', 'red', 'brown'];

/** Valida campo por campo; cualquier dato corrupto vuelve al valor por defecto. */
function sanitize(raw: unknown): PlayerSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
  return {
    theme: r.theme === 'light' ? 'light' : 'dark',
    soundOn: bool(r.soundOn, DEFAULT_SETTINGS.soundOn),
    hapticsOn: bool(r.hapticsOn, DEFAULT_SETTINGS.hapticsOn),
    reduceMotion: bool(r.reduceMotion, DEFAULT_SETTINGS.reduceMotion),
    switchId: SWITCHES.includes(r.switchId as SwitchId) ? (r.switchId as SwitchId) : DEFAULT_SETTINGS.switchId,
  };
}

export class SettingsRepository {
  constructor(private readonly storage: KeyValueStorage = new WebKeyValueStorage()) {}

  load(): PlayerSettings {
    const text = this.storage.read(KEY);
    if (!text) return { ...DEFAULT_SETTINGS };
    try {
      const parsed: unknown = JSON.parse(text);
      if (!isEnvelope(parsed) || parsed.version !== VERSION) return { ...DEFAULT_SETTINGS };
      return sanitize(parsed.data);
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  save(settings: PlayerSettings): void {
    this.storage.write(KEY, JSON.stringify(wrap(VERSION, settings, new Date())));
  }
}
