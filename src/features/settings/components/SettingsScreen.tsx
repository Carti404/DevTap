import { useState } from 'react';
import { AngledButton } from '../../../components/ui/AngledButton';
import { LineIcon, type LineIconName } from '../../../components/ui/LineIcon';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { SpacedWordmark } from '../../../components/ui/SpacedWordmark';
import { useAuthStore } from '../../../store/authStore';
import { restorePurchases } from '../../../store/monetizationActions';
import { useSettingsStore } from '../../../store/settingsStore';
import { useUiStore } from '../../../store/uiStore';
import { SWITCH_OPTIONS } from '../../customize/data/customizeOptions';
import { DarkScreen } from '../../auth/components/DarkScreen';

type SettingsTab = 'general' | 'audio' | 'cuenta';
const TABS = [
  { id: 'general', label: 'General', icon: 'gear' },
  { id: 'audio', label: 'Audiovisual', icon: 'volume' },
  { id: 'cuenta', label: 'Cuenta', icon: 'user' },
] as const;
const yes = (v: boolean) => (v ? 'Sí' : 'No');

function SettingRow({ icon, value, onClick, children }: { icon: LineIconName; value?: string; onClick: () => void; children: string }) {
  return (
    <button type="button" className="setting-row" onClick={onClick}>
      <span className="setting-icon" aria-hidden="true"><LineIcon name={icon} size={25} /></span>
      <span className="setting-label">{children}</span>
      {value && <span className="setting-value">{value}</span>}
    </button>
  );
}

/** Ajustes con filas grandes, iconos sticker y controles en píldora usando la paleta DevTap. */
export function SettingsScreen() {
  const [tab, setTab] = useState<SettingsTab>('general');
  const s = useSettingsStore();
  const session = useAuthStore((st) => st.session);
  const signOut = useAuthStore((st) => st.signOut);
  const { closeScreen, openScreen, openOverlay, showToast } = useUiStore.getState();
  const nextSwitch = SWITCH_OPTIONS[(SWITCH_OPTIONS.findIndex((o) => o.id === s.switchId) + 1) % SWITCH_OPTIONS.length];
  const currentSwitch = SWITCH_OPTIONS.find((o) => o.id === s.switchId)?.label ?? '';

  const rows: Record<SettingsTab, JSX.Element[]> = {
    general: [
      <SettingRow key="t" icon="palette" value={s.theme === 'dark' ? 'Navy' : 'Cielo'} onClick={() => s.update({ theme: s.theme === 'dark' ? 'light' : 'dark' })}>Tema</SettingRow>,
      <SettingRow key="i" icon="globe" value="Español" onClick={() => showToast('Más idiomas pronto')}>Idioma</SettingRow>,
      <SettingRow key="e" icon="bug" onClick={() => showToast('Gracias, abriremos el reporte')}>Informe de errores</SettingRow>,
    ],
    audio: [
      <SettingRow key="s" icon="volume" value={yes(s.soundOn)} onClick={() => s.update({ soundOn: !s.soundOn })}>Sonido</SettingRow>,
      <SettingRow key="h" icon="vibrate" value={yes(s.hapticsOn)} onClick={() => s.update({ hapticsOn: !s.hapticsOn })}>Vibración</SettingRow>,
      <SettingRow key="m" icon="motion" value={s.reduceMotion ? 'Reducido' : 'Normal'} onClick={() => s.update({ reduceMotion: !s.reduceMotion })}>Movimiento</SettingRow>,
      <SettingRow key="w" icon="keyboard" value={currentSwitch} onClick={() => s.update({ switchId: nextSwitch.id })}>Switch</SettingRow>,
    ],
    cuenta: [
      <SettingRow key="l" icon="trophy" onClick={() => openOverlay('logros')}>Logros</SettingRow>,
      <SettingRow key="r" icon="bag" onClick={() => void restorePurchases()}>Restaurar compras</SettingRow>,
      session ? (
        <SettingRow key="o" icon="logout" value={session.displayName} onClick={() => void signOut().then((signedOut) => signedOut ? openScreen('login') : showToast('No se pudo cerrar sesión; revisa tu conexión', 'error'))}>Cerrar sesión</SettingRow>
      ) : (
        <SettingRow key="o" icon="user" onClick={() => openScreen('login')}>Iniciar sesión</SettingRow>
      ),
    ],
  };

  return (
    <DarkScreen label="Ajustes" className="is-settings">
      <SpacedWordmark text="AJUSTES" size="md" />
      <div className="dark-segments" data-in>
        <SegmentedControl segments={TABS} active={tab} onChange={setTab} label="Secciones de ajustes" />
      </div>
      <div className="settings-stack" key={tab}>
        <AngledButton variant="primary" onClick={closeScreen} data-in>
          Continuar
        </AngledButton>
        {rows[tab].map((row) => (
          <div key={row.key} data-in>
            {row}
          </div>
        ))}
      </div>
    </DarkScreen>
  );
}
