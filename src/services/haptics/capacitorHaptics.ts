import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import type { HapticCue, HapticsPort } from './haptics.types';

const WEB_PATTERNS: Record<HapticCue, number | number[]> = {
  tap: 8,
  heavy: [18, 30, 18],
  warning: [12, 40, 12],
  success: [10, 30, 20],
  error: [30, 40, 30],
};

/** Capacitor en nativo; `navigator.vibrate` en web (Android/Chrome). iOS web no vibra. */
export class CapacitorHaptics implements HapticsPort {
  private enabled = true;
  private readonly native = Capacitor.isNativePlatform();

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  cue(cue: HapticCue): void {
    if (!this.enabled) return;
    if (this.native) {
      void this.nativeCue(cue).catch(() => undefined);
      return;
    }
    navigator.vibrate?.(WEB_PATTERNS[cue]);
  }

  private nativeCue(cue: HapticCue): Promise<void> {
    switch (cue) {
      case 'tap': return Haptics.impact({ style: ImpactStyle.Light });
      case 'heavy': return Haptics.impact({ style: ImpactStyle.Heavy });
      case 'warning': return Haptics.notification({ type: NotificationType.Warning });
      case 'success': return Haptics.notification({ type: NotificationType.Success });
      case 'error': return Haptics.notification({ type: NotificationType.Error });
    }
  }
}
