import type { SwitchProfileId } from './audio.types';

/**
 * Perfiles sintetizados de switch mecánico (GDD §7). Son aproximaciones con WebAudio
 * mientras no existan samples reales; un adaptador con samples puede reemplazar al sintetizador.
 */
export interface SwitchProfile {
  id: SwitchProfileId;
  label: string;
  /** Ruido filtrado del golpe (thock). */
  thockHz: number;
  thockGain: number;
  /** Clic metálico agudo; 0 = sin clic (lineal). */
  clickHz: number;
  clickGain: number;
  /** Duración de la cola en segundos. */
  decay: number;
}

export const SWITCH_PROFILES: Record<SwitchProfileId, SwitchProfile> = {
  membrane: { id: 'membrane', label: 'Membrana', thockHz: 900, thockGain: 0.18, clickHz: 0, clickGain: 0, decay: 0.05 },
  blue: { id: 'blue', label: 'Blue', thockHz: 1500, thockGain: 0.14, clickHz: 4200, clickGain: 0.09, decay: 0.035 },
  red: { id: 'red', label: 'Red', thockHz: 600, thockGain: 0.22, clickHz: 0, clickGain: 0, decay: 0.07 },
  brown: { id: 'brown', label: 'Brown', thockHz: 1100, thockGain: 0.18, clickHz: 2600, clickGain: 0.04, decay: 0.05 },
};
