import { useLayoutEffect, useRef } from 'react';
import type { Flip } from 'gsap/Flip';
import { StickerIcon } from '../../../components/ui/StickerIcon';
import type { LineIconName } from '../../../components/ui/LineIcon';
import { captureFlip, playFlip } from '../../../components/motion/motion';
import { useUiStore, type TabId } from '../../../store/uiStore';

const ITEMS: readonly { id: TabId; label: string; icon: LineIconName }[] = [
  { id: 'home', label: 'Inicio', icon: 'home' },
  { id: 'red', label: 'Red', icon: 'network' },
  { id: 'mejoras', label: 'Mejoras', icon: 'upgrades' },
  { id: 'tienda', label: 'Tienda', icon: 'bag' },
];

/** Barra inferior de cuatro pestañas; la pastilla activa viaja con GSAP Flip. */
export function Dock() {
  const tab = useUiStore((s) => s.tab);
  const goTab = useUiStore((s) => s.goTab);
  const flipState = useRef<Flip.FlipState | null>(null);

  useLayoutEffect(() => {
    playFlip(flipState.current);
    flipState.current = null;
  }, [tab]);

  const select = (id: TabId) => {
    if (id !== tab) flipState.current = captureFlip('.dock-pill');
    goTab(id);
  };

  return (
    <nav className="dock" aria-label="Navegación del juego">
      {ITEMS.map((item) => {
        const isOn = item.id === tab;
        return (
          <button
            key={item.id}
            type="button"
            className={`dock-item ${isOn ? 'is-on' : ''}`.trim()}
            aria-current={isOn ? 'page' : undefined}
            onClick={() => select(item.id)}
          >
            {isOn && <span className="dock-pill" data-flip-id="dock-pill" aria-hidden="true" />}
            <StickerIcon name={item.icon} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
