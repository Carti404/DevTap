import { useLayoutEffect, useRef, useState } from 'react';
import { enterStagger } from '../../../components/motion/motion';
import { Button } from '../../../components/ui/Button';
import { LineIcon } from '../../../components/ui/LineIcon';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { ThemeToggle } from '../../../components/ui/ThemeToggle';
import { useAuthStore } from '../../../store/authStore';
import { restorePurchases } from '../../../store/monetizationActions';
import { useSettingsStore } from '../../../store/settingsStore';
import { useUiStore } from '../../../store/uiStore';
import { SWITCH_OPTIONS } from '../../customize/data/customizeOptions';
import { ProfileCard } from './ProfileCard';
import { SettingRow, SettingSwitch } from './SettingRow';

type SettingsTab = 'general' | 'audio' | 'cuenta';
const TABS = [
  { id: 'general', label: 'General', icon: 'gear' },
  { id: 'audio', label: 'Audiovisual', icon: 'volume' },
  { id: 'cuenta', label: 'Cuenta', icon: 'user' },
] as const;

/** Ajustes como listas agrupadas con interruptores (estilo SpyderQ v2). */
export function SettingsScreen() {
  const [tab, setTab] = useState<SettingsTab>('general');
  const s = useSettingsStore();
  const session = useAuthStore((st) => st.session);
  const signOut = useAuthStore((st) => st.signOut);
  const { closeScreen, openScreen, openOverlay, showToast } = useUiStore.getState();
  const list = useRef<HTMLDivElement>(null);
  const nextSwitch = SWITCH_OPTIONS[(SWITCH_OPTIONS.findIndex((o) => o.id === s.switchId) + 1) % SWITCH_OPTIONS.length];
  const currentSwitch = SWITCH_OPTIONS.find((o) => o.id === s.switchId)?.label ?? '';
  const exit = () => void signOut().then((ok) => (ok ? openScreen('login') : showToast('No se pudo cerrar sesión; revisa tu conexión', 'error')));

  useLayoutEffect(() => enterStagger(list.current), [tab]);

  const rows: Record<SettingsTab, JSX.Element[]> = {
    general: [
      <SettingSwitch key="t" icon="moon" tone="violet" hint="Cuida tus ojos en sesiones nocturnas" checked={s.theme === 'dark'} onChange={(on) => s.update({ theme: on ? 'dark' : 'light' })}>Tema oscuro</SettingSwitch>,
      <SettingRow key="i" icon="globe" value="Español" onClick={() => showToast('Más idiomas pronto')}>Idioma</SettingRow>,
      <SettingRow key="e" icon="bug" tone="red" hint="Cuéntanos qué falló" onClick={() => showToast('Gracias, abriremos el reporte')}>Informe de errores</SettingRow>,
    ],
    audio: [
      <SettingSwitch key="s" icon="volume" hint="Clics del teclado y efectos" checked={s.soundOn} onChange={(on) => s.update({ soundOn: on })}>Sonido</SettingSwitch>,
      <SettingSwitch key="h" icon="vibrate" tone="green" hint="Respuesta háptica al teclear" checked={s.hapticsOn} onChange={(on) => s.update({ hapticsOn: on })}>Vibración</SettingSwitch>,
      <SettingSwitch key="m" icon="motion" tone="violet" hint="Menos animaciones y partículas" checked={s.reduceMotion} onChange={(on) => s.update({ reduceMotion: on })}>Reducir movimiento</SettingSwitch>,
      <SettingRow key="w" icon="keyboard" tone="yellow" value={currentSwitch} onClick={() => s.update({ switchId: nextSwitch.id })}>Switch</SettingRow>,
    ],
    cuenta: [
      ...(session?.kind === 'account' && session.emailVerified === false
        ? [<SettingRow key="v" icon="mail" tone="yellow" value="Pendiente" onClick={() => openScreen('verificar')}>Verificar correo</SettingRow>]
        : []),
      <SettingRow key="l" icon="trophy" tone="yellow" onClick={() => openOverlay('logros')}>Logros</SettingRow>,
      <SettingRow key="r" icon="bag" tone="green" onClick={() => void restorePurchases()}>Restaurar compras</SettingRow>,
      session ? (
        <SettingRow key="o" icon="logout" tone="red" value={session.displayName} onClick={exit}>Cerrar sesión</SettingRow>
      ) : (
        <SettingRow key="o" icon="user" onClick={() => openScreen('login')}>Iniciar sesión</SettingRow>
      ),
    ],
  };

  return (
    <section className="settings-screen" aria-label="Ajustes">
      <header className="settings-head">
        <button type="button" className="icon-btn" aria-label="Volver" onClick={closeScreen}>
          <LineIcon name="back" size={22} />
        </button>
        <div className="settings-title">
          <h1>Ajustes</h1>
          <span className="pixel-tag">ajustes.json</span>
        </div>
        <ThemeToggle />
      </header>
      <ProfileCard session={session} onVerify={() => openScreen('verificar')} onSignIn={() => openScreen('login')} />
      <SegmentedControl segments={TABS} active={tab} onChange={setTab} label="Secciones de ajustes" />
      <div className="settings-list" key={tab} ref={list}>
        {rows[tab].map((row) => (
          <div key={row.key} data-in>
            {row}
          </div>
        ))}
      </div>
      <Button block onClick={closeScreen}>
        Continuar
      </Button>
    </section>
  );
}
