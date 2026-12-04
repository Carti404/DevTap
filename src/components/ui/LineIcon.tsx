import { ICONS, type IconDef, type LineIconName } from './icons/iconPaths';

export type { LineIconName };

interface LineIconProps {
  name: LineIconName;
  className?: string;
  size?: number;
  /** Desactiva la capa duotono (útil sobre fondos de color). */
  solid?: boolean;
}

/**
 * Icono del set propio DevTap v3 («sticker»): contorno grueso con currentColor y relleno de color
 * controlado por `--icon-fill` / `--icon-fill-opacity` (tiles de tecla lo ponen opaco).
 */
export function LineIcon({ name, className = '', size = 24, solid = false }: LineIconProps) {
  const icon: IconDef = ICONS[name];
  return (
    <svg
      className={`line-icon dt-icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icon.fill && !solid && <path className="dt-icon-fill" d={icon.fill} stroke="none" />}
      <path d={icon.stroke} />
    </svg>
  );
}
