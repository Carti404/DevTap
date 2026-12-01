import { LineIcon, type LineIconName } from './LineIcon';

interface StickerIconProps {
  name: LineIconName;
  size?: number;
  className?: string;
}

/** Contenedor ligero para iconos Kenney en controles de juego y pestañas. */
export function StickerIcon({ name, size = 22, className = '' }: StickerIconProps) {
  return (
    <span className={`sticker-icon ${className}`.trim()} aria-hidden="true">
      <LineIcon name={name} size={size} />
    </span>
  );
}
