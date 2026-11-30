import { useEffect, useRef } from 'react';
import { LineIcon } from '../../../components/ui/LineIcon';
import { GameIcon } from '../../../components/ui/GameIcon';
import { IconButton } from '../../../components/ui/IconButton';
import { pop } from '../../../components/motion/motion';
import { formatBits, formatDecimal } from '../../../core/shared/format';
import { gameSelectors, useGameStore } from '../../../store/gameStore';
import { useUiStore, type OverlayId, type TabId } from '../../../store/uiStore';

const TITLES: Record<TabId | OverlayId, string> = {
  home: 'DevTap',
  red: 'Red',
  mejoras: 'Mejoras',
  tienda: 'Tienda',
  personalizar: 'Personalizar',
  logros: 'Logros',
};

/**
 * Barra superior limpia (referencia sudoku): botón izquierdo (nivel o volver), título centrado
 * con píldora de monedas/BTC y engranaje a la derecha.
 */
export function TopBar() {
  const level = useGameStore((s) => gameSelectors.career(s).level);
  const title = useGameStore((s) => gameSelectors.career(s).title);
  const coins = useGameStore((s) => formatDecimal(s.coins, 0));
  const btc = useGameStore((s) => formatBits(s.btc));
  const tab = useUiStore((s) => s.tab);
  const overlay = useUiStore((s) => s.overlay);
  const { openOverlay, closeOverlay, openScreen } = useUiStore.getState();
  const levelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    pop(levelRef.current, 1.25);
  }, [level]);

  return (
    <header className="topbar">
      {overlay ? (
        <IconButton label="Volver" onClick={closeOverlay}>
          <LineIcon name="back" />
        </IconButton>
      ) : (
        <IconButton
          ref={levelRef}
          label={`Nivel ${level}: ${title}. Personalizar`}
          className="level-btn"
          onClick={() => openOverlay('personalizar')}
        >
          <span className="lv-kicker">NIV.</span>
          <strong>{level}</strong>
        </IconButton>
      )}
      <div className="topbar-center">
        <h1 className="topbar-title">{TITLES[overlay ?? tab]}</h1>
        <div className="wallet" aria-label={`${coins} monedas y ${btc} BTC`}>
          <span className="pill orb-wallet">
            <GameIcon name="icons/coin" />
            <strong data-testid="coins">{coins}</strong>
          </span>
          <span className="pill btc-badge">
            <GameIcon name="icons/btc" />
            {btc}
          </span>
        </div>
      </div>
      <IconButton label="Ajustes" onClick={() => openScreen('ajustes')}>
        <LineIcon name="gear" />
      </IconButton>
    </header>
  );
}
