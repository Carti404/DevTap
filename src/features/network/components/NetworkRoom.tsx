import { GameIcon } from '../../../components/ui/GameIcon';
import { LineIcon } from '../../../components/ui/LineIcon';
import { PriceButton } from '../../../components/ui/PriceButton';
import { hasAsset } from '../../../assets/registry';
import type { NetworkNodeDefinition, NodeStatus } from '../../../core/catalog/network.catalog';
import { MAP_SIZE } from '../../../core/catalog/network.catalog';

const SUFFIX: Record<NodeStatus, string> = { ok: '-ok', idle: '-sleep', down: '-down', locked: '-sleep' };

function iconFor(node: NetworkNodeDefinition, status: NodeStatus): string {
  const variant = `${node.icon}${SUFFIX[status]}`;
  return hasAsset(variant) ? variant : node.icon;
}

interface NetworkRoomProps {
  node: NetworkNodeDefinition;
  status: NodeStatus;
  price: string | null;
  canAfford: boolean;
  onBuy: () => void;
}

/** Zona del mapa: servidor en línea o hueco de compra con candado. */
export function NetworkRoom({ node, status, price, canAfford, onBuy }: NetworkRoomProps) {
  const locked = status === 'locked';
  return (
    <div
      className={`room ${locked ? 'is-locked' : `is-on is-${status}`}`}
      data-node={node.id}
      data-in
      style={{ left: node.x, top: node.y, width: MAP_SIZE.room.width }}
    >
      {locked ? <LineIcon className="lock" name="lock" size={32} /> : <GameIcon name={iconFor(node, status)} label={node.label} />}
      <em>{node.label}</em>
      {locked && price && (
        <PriceButton price={price} canAfford={canAfford} aria-label={`Comprar ${node.label} por ${price} monedas`} onClick={onBuy} />
      )}
    </div>
  );
}

