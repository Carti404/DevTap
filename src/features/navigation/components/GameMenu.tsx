import { useEffect, useLayoutEffect, useRef } from 'react';
import { ensureGsap, reducedMotion } from '../../../components/motion/motion';
import { CloseButton } from '../../../components/ui/CloseButton';
import { LineIcon, type LineIconName } from '../../../components/ui/LineIcon';
import { useAuthStore } from '../../../store/authStore';
import { gameSelectors, useGameStore } from '../../../store/gameStore';
import { useUiStore, type TabId } from '../../../store/uiStore';

const NAV_ITEMS: readonly { id: TabId; label: string; icon: LineIconName }[] = [
  { id: 'home', label: 'Inicio', icon: 'home' },
  { id: 'red', label: 'Red', icon: 'network' },
  { id: 'mejoras', label: 'Mejoras', icon: 'upgrades' },
  { id: 'tienda', label: 'Tienda', icon: 'bag' },
];

/** Menú lateral de navegación principal: reemplaza al dock inferior y concentra cuenta y Acerca de. */
export function GameMenu() {
  const open = useUiStore((s) => s.menuOpen);
  const tab = useUiStore((s) => s.tab);
  const overlay = useUiStore((s) => s.overlay);
  const { closeMenu, goTab, openOverlay, openScreen, showToast } = useUiStore.getState();
  const level = useGameStore((s) => gameSelectors.career(s).level);
  const title = useGameStore((s) => gameSelectors.career(s).title);
  const session = useAuthStore((s) => s.session);
  const signOut = useAuthStore((s) => s.signOut);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closeMenu]);

  useLayoutEffect(() => {
    if (!open || !panelRef.current || reducedMotion()) return;
    ensureGsap().fromTo(panelRef.current, { xPercent: -100 }, { xPercent: 0, duration: 0.28, ease: 'power3.out' });
  }, [open]);

  if (!open) return null;

  const handleSignOut = () => {
    closeMenu();
    void signOut().then((signedOut) => {
      if (!signedOut) {
        showToast('No se pudo cerrar sesión; revisa tu conexión', 'error');
        return;
      }
      openScreen('login');
      showToast('Sesión cerrada', 'message');
    });
  };

  return (
    <div className="menu-backdrop" onClick={closeMenu}>
      <aside
        id="game-menu"
        ref={panelRef}
        className="menu-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menú principal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="menu-head">
          <div className="menu-profile">
            <span className="menu-level">{`Nivel ${level}`}</span>
            <strong>{title}</strong>
            {session && <span className="menu-user">{session.displayName}</span>}
          </div>
          <CloseButton onClick={closeMenu} label="Cerrar menú" />
        </div>

        <nav className="menu-list" aria-label="Navegación del juego">
          {NAV_ITEMS.map((item) => {
            const isActive = !overlay && tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`menu-item ${isActive ? 'is-on' : ''}`.trim()}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => goTab(item.id)}
              >
                <span className="menu-ico" aria-hidden="true">
                  <LineIcon name={item.icon} size={22} />
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="menu-divider" role="separator" />

        <div className="menu-list">
          <button
            type="button"
            className={`menu-item ${overlay === 'personalizar' ? 'is-on' : ''}`.trim()}
            onClick={() => openOverlay('personalizar')}
          >
            <span className="menu-ico" aria-hidden="true">
              <LineIcon name="palette" size={22} />
            </span>
            <span>Personalizar</span>
          </button>
          <button
            type="button"
            className={`menu-item ${overlay === 'acerca' ? 'is-on' : ''}`.trim()}
            onClick={() => openOverlay('acerca')}
          >
            <span className="menu-ico" aria-hidden="true">
              <LineIcon name="info" size={22} />
            </span>
            <span>Acerca de</span>
          </button>
          {session ? (
            <button type="button" className="menu-item is-danger" onClick={handleSignOut}>
              <span className="menu-ico" aria-hidden="true">
                <LineIcon name="logout" size={22} />
              </span>
              <span>Cerrar sesión</span>
            </button>
          ) : (
            <button type="button" className="menu-item" onClick={() => openScreen('login')}>
              <span className="menu-ico" aria-hidden="true">
                <LineIcon name="user" size={22} />
              </span>
              <span>Iniciar sesión</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
