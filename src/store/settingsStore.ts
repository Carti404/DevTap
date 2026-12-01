import { create } from 'zustand';
import { DEFAULT_SETTINGS, SettingsRepository, type PlayerSettings } from '../services/persistence/settings.repository';

interface SettingsState extends PlayerSettings {
  update: (patch: Partial<PlayerSettings>) => void;
}

const repository = new SettingsRepository();

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULT_SETTINGS,
  ...repository.load(),
  update: (patch) => {
    set(patch);
    const { theme, soundOn, hapticsOn, reduceMotion, switchId } = get();
    repository.save({ theme, soundOn, hapticsOn, reduceMotion, switchId });
  },
}));
