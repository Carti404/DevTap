import { useEffect, useRef } from 'react';
import { reducedMotion } from '../../../components/motion/motion';
import { MAP_SIZE, type NodeId, type NodeStatus } from '../../../core/catalog/network.catalog';
import { MAP_EDGES } from '../lib/mapGeometry';

const PACKET_LIFE = 0.9;
const EVERY_MS = 700;

/**
 * Paquetes de datos (three.js) que viajan por los caminos entre zonas en línea.
 * Pausa con la pestaña oculta; desactivado con movimiento reducido.
 */
export function NetworkGlow({ nodes }: { nodes: Record<NodeId, NodeStatus> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = MAP_EDGES.filter((e) => nodes[e.from] === 'ok' && nodes[e.to] === 'ok');
  const key = live.map((e) => e.to).join(',');

  useEffect(() => {
    const el = canvas.current;
    if (!el || reducedMotion() || !live.length) return;
    let stopped = false;
    let timer = 0;
    let dispose = () => {};
    void import('../../fx/three/particleField').then(({ ParticleField }) => {
      if (stopped) return;
      const field = new ParticleField(el);
      field.resize(MAP_SIZE.width, MAP_SIZE.height, window.devicePixelRatio || 1);
      const emit = () => {
        if (document.hidden) return;
        live.forEach((edge) => {
          const dx = edge.end.x - edge.start.x;
          const dy = edge.end.y - edge.start.y;
          field.burst(edge.start.x, edge.start.y, {
            count: 1, colors: ['#6ED6AA'], speed: Math.hypot(dx, dy) / PACKET_LIFE, size: 11, gravity: 0,
            life: PACKET_LIFE, angle: Math.atan2(dy, dx), exact: true,
          });
        });
      };
      emit();
      timer = window.setInterval(emit, EVERY_MS);
      dispose = () => field.dispose();
    });
    return () => {
      stopped = true;
      window.clearInterval(timer);
      dispose();
    };
    // `key` resume qué caminos están activos; `live` se recalcula con él.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return <canvas ref={canvas} className="map-glow" width={MAP_SIZE.width} height={MAP_SIZE.height} aria-hidden="true" />;
}
