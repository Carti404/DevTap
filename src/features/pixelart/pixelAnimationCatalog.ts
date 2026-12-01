import bugBeetleIdleUrl from '../../assets/pixelart/bug-beetle-idle.png';
import bugIdleUrl from '../../assets/pixelart/bug-idle.png';
import bugWormIdleUrl from '../../assets/pixelart/bug-worm-idle.png';
import comboFlameUrl from '../../assets/pixelart/combo-flame.png';
import companionCelebrateUrl from '../../assets/pixelart/companion-celebrate.png';
import companionIdleUrl from '../../assets/pixelart/companion-idle.png';
import companionTypingUrl from '../../assets/pixelart/companion-typing.png';
import critBurstUrl from '../../assets/pixelart/crit-burst.png';
import levelUpUrl from '../../assets/pixelart/level-up.png';
import purchaseBurstUrl from '../../assets/pixelart/purchase-burst.png';
import tapSparkUrl from '../../assets/pixelart/tap-spark.png';

export interface PixelAnimationDefinition {
  src: string;
  frameWidth: number;
  frameHeight: number;
  frames: number;
  fps: number;
  scale: number;
  loop?: boolean;
}

/**
 * Sprites pixel art en tiras horizontales. Estos archivos son la capa local de arranque;
 * al generar el set definitivo con PixelLab se reemplazan conservando este contrato.
 */
export const PIXEL_ANIMATIONS = {
  tapSpark: { src: tapSparkUrl, frameWidth: 32, frameHeight: 32, frames: 8, fps: 14, scale: 2 },
  critBurst: { src: critBurstUrl, frameWidth: 48, frameHeight: 48, frames: 8, fps: 12, scale: 2 },
  comboFlame: { src: comboFlameUrl, frameWidth: 40, frameHeight: 50, frames: 9, fps: 12, scale: 1.2 },
  purchaseBurst: { src: purchaseBurstUrl, frameWidth: 40, frameHeight: 40, frames: 8, fps: 13, scale: 1.75 },
  levelUp: { src: levelUpUrl, frameWidth: 48, frameHeight: 48, frames: 8, fps: 12, scale: 2 },
} as const satisfies Record<string, PixelAnimationDefinition>;

export const COMPANION_ANIMATIONS = {
  idle: { src: companionIdleUrl, frameWidth: 32, frameHeight: 32, frames: 8, fps: 8, scale: 2.5, loop: true },
  typing: { src: companionTypingUrl, frameWidth: 32, frameHeight: 32, frames: 6, fps: 10, scale: 2.5, loop: true },
  celebrate: { src: companionCelebrateUrl, frameWidth: 32, frameHeight: 32, frames: 8, fps: 10, scale: 2.5 },
} as const satisfies Record<string, PixelAnimationDefinition>;

/** Fuego continuo compartido por teclas y píldora cuando el combo llega a ×5. */
export const COMBO_FIRE_ANIMATION = {
  src: comboFlameUrl,
  frameWidth: 40,
  frameHeight: 50,
  frames: 9,
  fps: 12,
  scale: 1.15,
  loop: true,
} as const satisfies PixelAnimationDefinition;

const bugMiteIdle = {
  src: bugIdleUrl,
  frameWidth: 64,
  frameHeight: 64,
  frames: 8,
  fps: 8,
  scale: 1.35,
  loop: true,
} as const satisfies PixelAnimationDefinition;

/** Variantes visuales del evento Bug; la lógica comparte HP/recompensas y solo cambia la presentación. */
export const BUG_IDLE_ANIMATIONS = {
  mite: bugMiteIdle,
  beetle: { ...bugMiteIdle, src: bugBeetleIdleUrl, frames: 4, fps: 6 },
  worm: { ...bugMiteIdle, src: bugWormIdleUrl, frames: 4, fps: 6 },
} as const;

export type CompanionAnimationId = keyof typeof COMPANION_ANIMATIONS;
export type PixelAnimationId = keyof typeof PIXEL_ANIMATIONS;

export function pixelAnimationDuration(id: PixelAnimationId): number {
  const animation = PIXEL_ANIMATIONS[id];
  return (animation.frames / animation.fps) * 1000;
}
