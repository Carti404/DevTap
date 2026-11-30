import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../../../components/motion/motion';
import { gameEvents, type GameEvent } from '../../../store/gameEvents';
import { useSettingsStore } from '../../../store/settingsStore';
import { COMPANION_ANIMATIONS, type CompanionAnimationId } from '../pixelAnimationCatalog';
import { PixelSprite } from './PixelSprite';

const TYPING_MS = 700;
const CELEBRATE_MS = 950;

/** Bit, el compilador pixelado: vive en la terminal y reacciona al ritmo del jugador. */
export function PixelCompanion() {
  const reduce = useSettingsStore((s) => s.reduceMotion);
  const [animation, setAnimation] = useState<CompanionAnimationId>('idle');
  const resetTimer = useRef<number | null>(null);

  useEffect(() => {
    const play = (next: CompanionAnimationId, duration: number) => {
      setAnimation(next);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setAnimation('idle'), duration);
    };
    const react = (event: GameEvent) => {
      switch (event.type) {
        case 'tap':
          return play(event.critical ? 'celebrate' : 'typing', event.critical ? CELEBRATE_MS : TYPING_MS);
        case 'levelUp':
        case 'purchase':
        case 'packOpened':
          return play('celebrate', CELEBRATE_MS);
      }
    };
    const unsubscribe = gameEvents.subscribe(react);
    return () => {
      unsubscribe();
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, []);

  if (reduce || reducedMotion()) return null;
  return (
    <span className="pixel-companion" aria-hidden="true">
      <PixelSprite animation={COMPANION_ANIMATIONS[animation]} />
    </span>
  );
}
