/** Puerto de efectos de sonido. La UI y el store solo conocen esta interfaz (DIP). */
export type SfxName =
  | 'key'
  | 'crit'
  | 'combo'
  | 'coin'
  | 'buy'
  | 'denied'
  | 'nav'
  | 'open'
  | 'close'
  | 'unlock'
  | 'reveal'
  | 'levelUp'
  | 'bugAlarm'
  | 'toggle';

export type SwitchProfileId = 'membrane' | 'blue' | 'red' | 'brown';

export interface SfxPort {
  /** Debe llamarse desde un gesto del usuario (política de autoplay del navegador/WebView). */
  unlock(): void;
  setEnabled(enabled: boolean): void;
  setSwitchProfile(profile: SwitchProfileId): void;
  play(name: SfxName, intensity?: number): void;
  dispose(): void;
}
