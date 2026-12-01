import { LineIcon, type LineIconName } from './LineIcon';

interface StickerIconProps {
  name: LineIconName;
  size?: number;
  className?: string;
}

/** Icono de interfaz en círculo blanco con contorno grueso, siguiendo la dirección sticker de Ajustes. */
export function StickerIcon({ name, size = 22, className = '' }: StickerIconProps) {
  return (
    <span className={`sticker-icon ${className}`.trim()} aria-hidden="true">
      <LineIcon name={name} size={size} />
    </span>
  );
}
