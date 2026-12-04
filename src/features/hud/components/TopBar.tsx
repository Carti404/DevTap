import { GameIcon } from '../../../components/ui/GameIcon';
import { IconButton } from '../../../components/ui/IconButton';
import { LineIcon } from '../../../components/ui/LineIcon';
import { formatBits, formatDecimal } from '../../../core/shared/format';
import { useAuthStore } from '../../../store/authStore';
import { gameSelectors, useGameStore } from '../../../store/gameStore';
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

const SUBTITLES: Record<Exclude<TabId | OverlayId, 'home'>, string> = {
  red: 'Tu infraestructura, nodo por nodo',
  mejoras: 'Invierte para escribir más rápido',
  tienda: 'Sobres, teclas y ofertas',
  personalizar: 'Teclas, switches y tema',
  logros: 'Tu historial de hitos',
  acerca: 'Versión, créditos y licencias',
};

/**
 * Barra superior estilo «Studio» (SpyderQ v2): menú/volver · saldo en píldoras · ajustes,
 * y debajo un encabezado grande (saludo en Inicio, título + subtítulo en el resto).
 */
export function TopBar() {
  const coins = useGameStore((s) => formatDecimal(s.coins, 0));
  const btc = useGameStore((s) => formatBits(s.btc));
  const level = useGameStore((s) => gameSelectors.career(s).level);
  const career = useGameStore((s) => gameSelectors.career(s).title);
  const name = useAuthStore((s) => s.session?.displayName ?? 'dev');
  const tab = useUiStore((s) => s.tab);
  const overlay = useUiStore((s) => s.overlay);
  const menuOpen = useUiStore((s) => s.menuOpen);
  const { toggleMenu, closeOverlay, openScreen } = useUiStore.getState();
  const view = overlay ?? tab;
  const isHome = view === 'home';

  return (
    <header className="topbar">
      <div className="topbar-row">
        {overlay ? (
          <IconButton label="Volver" onClick={closeOverlay}>
            <LineIcon name="back" size={22} />
          </IconButton>
        ) : (
          <IconButton label="Menú" className="menu-btn" aria-expanded={menuOpen} aria-controls="game-menu" onClick={toggleMenu}>
            <LineIcon name="menu" size={22} />
          </IconButton>
        )}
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
        <IconButton label="Ajustes" onClick={() => openScreen('ajustes')}>
          <LineIcon name="gear" size={22} />
        </IconButton>
      </div>
      <div className={`topbar-heading ${isHome ? 'is-home' : ''}`.trim()}>
        {isHome ? (
          <>
            <h1 className="topbar-title">{`¡Hola, ${name}!`}</h1>
            <p className="topbar-sub">
              <span className="level-chip">{`Nv. ${level}`}</span>
              {career}
            </p>
          </>
        ) : (
          <>
            <h1 className="topbar-title">{TITLES[view]}</h1>
            <p className="topbar-sub">{SUBTITLES[view]}</p>
          </>
        )}
      </div>
    </header>
  );
}
