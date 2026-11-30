import { useEffect, useRef } from 'react';
import { ensureGsap, reducedMotion } from '../../../components/motion/motion';
import { MAP_SIZE, NETWORK_NODES } from '../../../core/catalog/network.catalog';
import { formatDecimal } from '../../../core/shared/format';
import { gameSelectors, useGameStore } from '../../../store/gameStore';
import { useFitScale } from '../hooks/useFitScale';
import { MAP_EDGES } from '../lib/mapGeometry';
import { NetworkGlow } from './NetworkGlow';
import { NetworkRoom } from './NetworkRoom';

/** Mapa por zonas (Core, Dev, QA, Staging, Prod). Comprar una zona conecta su camino. */
export function NetworkMap() {
  const nodes = useGameStore((s) => s.nodes);
  // Firma de «qué zonas alcanzan»: evita re-render por cada moneda.
  const affordable = useGameStore((s) => NETWORK_NODES.map((n) => (s.coins.gte(gameSelectors.nodeCost(s, n.id)) ? '1' : '0')).join(''));
  const buyNode = useGameStore((s) => s.buyNode);
  const state = useGameStore.getState;
  const { frame, scale } = useFitScale(MAP_SIZE.width, MAP_SIZE.height);
  const paths = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!paths.current || reducedMotion()) return;
    const dots = paths.current.querySelectorAll('.is-live circle');
    const tween = ensureGsap().to(dots, {
      scale: 1.35, transformOrigin: '50% 50%', duration: 0.5, ease: 'sine.inOut', stagger: { each: 0.12, repeat: -1, yoyo: true },
    });
    return () => {
      tween.kill();
    };
  }, [nodes]);

  return (
    <div className="map" ref={frame} data-in>
      <div className="map-inner" style={{ transform: `scale(${scale})` }}>
        <svg className="map-paths" viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`} aria-hidden="true">
          <g ref={paths}>
            {MAP_EDGES.map((edge) => (
              <g key={edge.to} className={nodes[edge.from] === 'ok' ? 'is-live' : 'is-dead'}>
                {edge.dots.map((d, i) => (
                  <circle key={i} cx={d.x} cy={d.y} r={5} />
                ))}
              </g>
            ))}
          </g>
        </svg>
        <NetworkGlow nodes={nodes} />
        {NETWORK_NODES.map((node, index) => {
          const cost = gameSelectors.nodeCost(state(), node.id);
          const parentOk = !node.parent || nodes[node.parent] === 'ok';
          return (
            <NetworkRoom
              key={node.id}
              node={node}
              status={nodes[node.id]}
              price={parentOk ? formatDecimal(cost, 0) : null}
              canAfford={affordable[index] === '1'}
              onBuy={() => buyNode(node.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
