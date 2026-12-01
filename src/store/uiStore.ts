import { create } from 'zustand';

export type TabId = 'home' | 'red' | 'mejoras' | 'tienda';
export type OverlayId = 'personalizar' | 'logros';
/** Pantallas de estilo «Colorma» (fondo oscuro): no muestran barra superior ni dock. */
export type FullScreenId = 'login' | 'registro' | 'recuperar' | 'restablecer' | 'ajustes';
export type ModalId = 'abrir-sobre';
export type RouteId = TabId | OverlayId | FullScreenId | 'modal';

interface UiState {
  tab: TabId;
  overlay: OverlayId | null;
  screen: FullScreenId | null;
  /** Pantalla completa a la que vuelve «Continuar» (p. ej. Ajustes abierto desde Login). */
  returnTo: FullScreenId | null;
  modal: ModalId | null;
  toast: { id: number; text: string } | null;
  goTab: (tab: TabId) => void;
  openOverlay: (overlay: OverlayId) => void;
  closeOverlay: () => void;
  openScreen: (screen: FullScreenId) => void;
  closeScreen: () => void;
  openModal: (modal: ModalId) => void;
  closeModal: () => void;
  showToast: (text: string) => void;
  route: () => RouteId;
  applyRoute: (route: RouteId) => void;
}

const TABS: TabId[] = ['home', 'red', 'mejoras', 'tienda'];
const OVERLAYS: OverlayId[] = ['personalizar', 'logros'];
const SCREENS: FullScreenId[] = ['login', 'registro', 'recuperar', 'restablecer', 'ajustes'];
let toastId = 0;

export const useUiStore = create<UiState>((set, get) => ({
  tab: 'home',
  overlay: null,
  screen: null,
  returnTo: null,
  modal: null,
  toast: null,
  goTab: (tab) => set({ tab, overlay: null, modal: null, screen: null }),
  openOverlay: (overlay) => set({ overlay, modal: null, screen: null }),
  closeOverlay: () => set({ overlay: null }),
  openScreen: (screen) => set((s) => ({ screen, modal: null, returnTo: s.screen && s.screen !== screen ? s.screen : null })),
  closeScreen: () => set((s) => ({ screen: s.returnTo, returnTo: null })),
  openModal: (modal) => set({ modal }),
  closeModal: () => set({ modal: null }),
  showToast: (text) => set({ toast: { id: ++toastId, text } }),
  route: () => {
    const { tab, overlay, modal, screen } = get();
    if (screen) return screen;
    if (modal) return 'modal';
    return overlay ?? tab;
  },
  applyRoute: (route) => {
    if (TABS.includes(route as TabId)) set({ tab: route as TabId, overlay: null, modal: null, screen: null });
    else if (OVERLAYS.includes(route as OverlayId)) set({ overlay: route as OverlayId, modal: null, screen: null });
    else if (SCREENS.includes(route as FullScreenId)) set({ screen: route as FullScreenId, modal: null });
    else if (route === 'modal') set({ tab: 'tienda', overlay: null, modal: 'abrir-sobre', screen: null });
  },
}));

export function isRoute(value: string): value is RouteId {
  return [...TABS, ...OVERLAYS, ...SCREENS, 'modal'].includes(value);
}
