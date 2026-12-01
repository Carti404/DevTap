/** Puerto háptico (manual §7): Light por tap, Heavy en crítico, Warning/Success/Error en eventos. */
export type HapticCue = 'tap' | 'heavy' | 'warning' | 'success' | 'error';

export interface HapticsPort {
  setEnabled(enabled: boolean): void;
  cue(cue: HapticCue): void;
}
