import { KENNEY_ICON_PATHS, type LineIconName } from './kenneyIconPaths';

export type { LineIconName };

interface LineIconProps {
  name: LineIconName;
  className?: string;
  size?: number;
}

/** Icono Kenney Game Icons (CC0): relleno blanco sólido con contorno negro nítido. */
export function LineIcon({ name, className = '', size = 24 }: LineIconProps) {
  return (
    <svg
      className={`line-icon kenney-icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="-4 -4 40 40"
      fill="#FFFFFF"
      stroke="#000000"
      strokeWidth={5.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={KENNEY_ICON_PATHS[name]} fillRule="evenodd" clipRule="evenodd" paintOrder="stroke fill" />
    </svg>
  );
}
