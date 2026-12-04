import { ICONS, type IconDef, type LineIconName } from './icons/iconPaths';

export type { LineIconName };

interface LineIconProps {
  name: LineIconName;
  className?: string;
  size?: number;
  /** Desactiva la capa duotono (útil sobre fondos de color). */
  solid?: boolean;
}

/** Icono del set propio DevTap: contorno con currentColor + relleno duotono suave. */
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
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icon.fill && !solid && <path d={icon.fill} fill="currentColor" fillOpacity={0.16} stroke="none" />}
      <path d={icon.stroke} />
    </svg>
  );
}
