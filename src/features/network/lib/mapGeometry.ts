import { MAP_SIZE, NETWORK_NODES, type NetworkNodeDefinition, type NodeId } from '../../../core/catalog/network.catalog';

export interface Point {
  x: number;
  y: number;
}

export interface MapEdge {
  from: NodeId;
  to: NodeId;
  start: Point;
  end: Point;
  dots: Point[];
}

const { width: W, height: H } = MAP_SIZE.room;
const SIDE_OFFSET = 24.7;
const GAP = 13;

function edgeFor(parent: NetworkNodeDefinition, child: NetworkNodeDefinition): MapEdge {
  const pcx = parent.x + W / 2;
  const ccx = child.x + W / 2;
  const dir = Math.sign(ccx - pcx);
  const start = { x: pcx + dir * SIDE_OFFSET, y: parent.y + H + GAP };
  const end = { x: ccx - dir * SIDE_OFFSET, y: child.y - GAP };
  const steps = dir === 0 ? 2 : 3;
  const dots = Array.from({ length: steps }, (_, i) => {
    const t = i / (steps - 1);
    return { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t };
  });
  return { from: parent.id, to: child.id, start, end, dots };
}

/** Caminos de puntos entre zonas (mismas posiciones que el mapa del manual v1.2). */
export const MAP_EDGES: readonly MapEdge[] = NETWORK_NODES.flatMap((child) => {
  const parent = NETWORK_NODES.find((n) => n.id === child.parent);
  return parent ? [edgeFor(parent, child)] : [];
});
