import { assetUrl } from '../../assets/registry';

interface GameIconProps {
  name: string;
  className?: string;
  /** Texto alternativo; vacío = decorativo. */
  label?: string;
}

export function GameIcon({ name, className, label = '' }: GameIconProps) {
  return <img className={className} src={assetUrl(name)} alt={label} draggable={false} />;
}
