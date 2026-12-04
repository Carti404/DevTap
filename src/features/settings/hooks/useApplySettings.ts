import { useEffect } from 'react';
import { haptics } from '../../../services/haptics';
import { sfx } from '../../../services/audio';
import { useSettingsStore } from '../../../store/settingsStore';

/** Aplica ajustes a documento y servicios: tema, movimiento, sonido, háptica y perfil de switch. */
export function useApplySettings(): void {
  const { theme, reduceMotion, soundOn, hapticsOn, switchId } = useSettingsStore();

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const apply = () => {
      root.dataset.theme = theme;
      root.dataset.motion = reduceMotion || media?.matches ? 'reduced' : 'full';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0F1115' : '#F3F4F7');
    };
    apply();
    media?.addEventListener('change', apply);
    return () => media?.removeEventListener('change', apply);
  }, [theme, reduceMotion]);

  useEffect(() => {
    sfx.setEnabled(soundOn);
    haptics.setEnabled(hapticsOn);
    sfx.setSwitchProfile(switchId);
  }, [soundOn, hapticsOn, switchId]);

  useEffect(() => {
    const unlock = () => sfx.unlock();
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);
}
