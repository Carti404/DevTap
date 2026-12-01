import { CapacitorHaptics } from './capacitorHaptics';
import type { HapticsPort } from './haptics.types';

export const haptics: HapticsPort = new CapacitorHaptics();
export type { HapticCue, HapticsPort } from './haptics.types';
