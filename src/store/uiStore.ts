import { create } from 'zustand';
import { toastStore, type ToastOptions, type ToastType } from '../components/ui/toastStore';

export type TabId = 'home' | 'red' | 'mejoras' | 'tienda';
export type OverlayId = 'personalizar' | 'logros' | 'acerca';
/** Pantallas de estilo «Colorma» (fondo oscuro): no muestran barra superior. */
export type FullScreenId = 'login' | 'registro' | 'recuperar' | 'restablecer' | 'verificar' | 'ajustes';
export type ModalId = 'abrir-sobre';
export type RouteId = TabId | OverlayId | FullScreenId | 'modal';

interface UiState {
  tab: TabId;
  overlay: OverlayId | null;
  screen: FullScreenId | null;
  /** Pantalla completa a la que vuelve «Continuar» (p. ej. Ajustes abierto desde Login). */
  returnTo: FullScreenId | null;
  modal: ModalId | null;
  menuOpen: boolean;
  goTab: (tab: TabId) => void;
  openOverlay: (overlay: OverlayId) => void;
  closeOverlay: () => void;
  openScreen: (screen: FullScreenId) => void;
  closeScreen: () => void;
  openModal: (modal: ModalId) => void;
  closeModal: () => void;
  openMenu: () => void;
  closeMenu: () => void;
  toggleMenu: () => void;
  showToast: (text: string | ToastOptions, type?: ToastType) => void;
  route: () => RouteId;
  applyRoute: (route: RouteId) => void;
}

const TABS: TabId[] = ['home', 'red', 'mejoras', 'tienda'];
const OVERLAYS: OverlayId[] = ['personalizar', 'logros', 'acerca'];
const SCREENS: FullScreenId[] = ['login', 'registro', 'recuperar', 'restablecer', 'verificar', 'ajustes'];

export const useUiStore = create<UiState>((set, get) => ({
  tab: 'home',
  overlay: null,
  screen: null,
  returnTo: null,
  modal: null,
  menuOpen: false,
  goTab: (tab) => set({ tab, overlay: null, modal: null, screen: null, menuOpen: false }),
  openOverlay: (overlay) => set({ overlay, modal: null, screen: null, menuOpen: false }),
  closeOverlay: () => set({ overlay: null }),
  openScreen: (screen) =>
    set((s) => ({ screen, modal: null, menuOpen: false, returnTo: s.screen && s.screen !== screen ? s.screen : null })),
  closeScreen: () => set((s) => ({ screen: s.returnTo, returnTo: null })),
  openModal: (modal) => set({ modal, menuOpen: false }),
  closeModal: () => set({ modal: null }),
  openMenu: () => set({ menuOpen: true }),
  closeMenu: () => set({ menuOpen: false }),
  toggleMenu: () => set((s) => ({ menuOpen: !s.menuOpen })),
  showToast: (input, type) => {
    if (typeof input === 'string') toastStore.add({ text: input, type: type ?? 'message' });
    else toastStore.add(input);
  },
  route: () => {
    const { tab, overlay, modal, screen } = get();
    if (screen) return screen;
    if (modal) return 'modal';
    return overlay ?? tab;
  },
  applyRoute: (route) => {
    if (TABS.includes(route as TabId)) set({ tab: route as TabId, overlay: null, modal: null, screen: null, menuOpen: false });
    else if (OVERLAYS.includes(route as OverlayId)) set({ overlay: route as OverlayId, modal: null, screen: null, menuOpen: false });
    else if (SCREENS.includes(route as FullScreenId)) set({ screen: route as FullScreenId, modal: null, menuOpen: false });
    else if (route === 'modal') set({ tab: 'tienda', overlay: null, modal: 'abrir-sobre', screen: null, menuOpen: false });
  },
}));

export function isRoute(value: string): value is RouteId {
  return [...TABS, ...OVERLAYS, ...SCREENS, 'modal'].includes(value);
}
