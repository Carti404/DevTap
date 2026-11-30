/** Zonas del mapa de Red. Posiciones en un lienzo lógico de 350×340 (manual v1.2). */
export type NodeId = 'core' | 'dev' | 'qa' | 'staging' | 'prod';
export type NodeStatus = 'ok' | 'idle' | 'down' | 'locked';

export interface NetworkNodeDefinition {
  id: NodeId;
  label: string;
  /** Prefijo del SVG de servidor; se completa con el estado (`-ok`, `-sleep`, `-down`) cuando existe. */
  icon: string;
  x: number;
  y: number;
  baseCost: number;
  parent: NodeId | null;
}

export const MAP_SIZE = { width: 350, height: 340, room: { width: 136, height: 80 } } as const;

export const NETWORK_NODES: readonly NetworkNodeDefinition[] = [
  { id: 'core', label: 'Core', icon: 'servers/router', x: 107, y: 8, baseCost: 0, parent: null },
  { id: 'dev', label: 'Dev', icon: 'servers/server', x: 8, y: 140, baseCost: 500, parent: 'core' },
  { id: 'qa', label: 'QA', icon: 'servers/database', x: 206, y: 140, baseCost: 1500, parent: 'core' },
  { id: 'staging', label: 'Staging', icon: 'servers/pc', x: 8, y: 260, baseCost: 4000, parent: 'dev' },
  { id: 'prod', label: 'Prod', icon: 'servers/laptop', x: 206, y: 260, baseCost: 12000, parent: 'qa' },
];
