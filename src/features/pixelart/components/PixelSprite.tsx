import { useEffect, useState, type CSSProperties } from 'react';
import type { PixelAnimationDefinition } from '../pixelAnimationCatalog';

interface PixelSpriteProps {
  animation: PixelAnimationDefinition;
  className?: string;
}

/** Reproduce una tira horizontal de sprites sin interpolar: cada cuadro es pixel art exacto. */
export function PixelSprite({ animation, className = '' }: PixelSpriteProps) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    setFrame(0);
    const timer = window.setInterval(() => {
      setFrame((current) => {
        const next = current + 1;
        if (next < animation.frames) return next;
        return animation.loop ? 0 : current;
      });
    }, 1000 / animation.fps);
    return () => window.clearInterval(timer);
  }, [animation]);

  const scale = animation.scale;
  const style = {
    width: animation.frameWidth * scale,
    height: animation.frameHeight * scale,
    backgroundImage: `url(${animation.src})`,
    backgroundSize: `${animation.frameWidth * animation.frames * scale}px ${animation.frameHeight * scale}px`,
    backgroundPosition: `-${frame * animation.frameWidth * scale}px 0`,
  } satisfies CSSProperties;

  return <span className={`pixel-sprite ${className}`.trim()} style={style} aria-hidden="true" />;
}
