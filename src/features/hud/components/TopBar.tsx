import { GameIcon } from '../../../components/ui/GameIcon';
import { IconButton } from '../../../components/ui/IconButton';
import { LineIcon } from '../../../components/ui/LineIcon';
import { formatBits, formatDecimal } from '../../../core/shared/format';
import { useGameStore } from '../../../store/gameStore';
import { useUiStore, type OverlayId, type TabId } from '../../../store/uiStore';

const TITLES: Record<TabId | OverlayId, string> = {
  home: 'DevTap',
  red: 'Red',
  mejoras: 'Mejoras',
  tienda: 'Tienda',
  personalizar: 'Personalizar',
  logros: 'Logros',
  acerca: 'Acerca de',
};

/**
 * Barra superior limpia: botón izquierdo (menú de navegación o volver), título centrado
 * con píldora de monedas/BTC y engranaje de ajustes a la derecha.
 */
export function TopBar() {
  const coins = useGameStore((s) => formatDecimal(s.coins, 0));
  const btc = useGameStore((s) => formatBits(s.btc));
  const tab = useUiStore((s) => s.tab);
  const overlay = useUiStore((s) => s.overlay);
  const menuOpen = useUiStore((s) => s.menuOpen);
  const { toggleMenu, closeOverlay, openScreen } = useUiStore.getState();

  return (
    <header className="topbar">
      {overlay ? (
        <IconButton label="Volver" onClick={closeOverlay}>
          <LineIcon name="back" size={22} />
        </IconButton>
      ) : (
        <IconButton
          label="Menú"
          className="menu-btn"
          aria-expanded={menuOpen}
          aria-controls="game-menu"
          onClick={toggleMenu}
        >
          <LineIcon name="menu" size={22} />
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
        <LineIcon name="gear" size={22} />
      </IconButton>
    </header>
  );
}
