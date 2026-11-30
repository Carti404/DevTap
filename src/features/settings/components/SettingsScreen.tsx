import { useState } from 'react';
import { AngledButton } from '../../../components/ui/AngledButton';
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
  { id: 'general', label: 'General' },
  { id: 'audio', label: 'Audiovisual' },
  { id: 'cuenta', label: 'Cuenta' },
] as const;
const yes = (v: boolean) => (v ? 'Sí' : 'No');

/** Ajustes en estilo Colorma: segmentos y filas en flecha con su valor a la derecha. */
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
      <AngledButton key="t" icon="palette" value={s.theme === 'dark' ? 'Navy' : 'Cielo'} onClick={() => s.update({ theme: s.theme === 'dark' ? 'light' : 'dark' })}>Tema</AngledButton>,
      <AngledButton key="i" icon="globe" value="Español" onClick={() => showToast('Más idiomas pronto')}>Idioma</AngledButton>,
      <AngledButton key="e" icon="bug" onClick={() => showToast('Gracias, abriremos el reporte')}>Informe de errores</AngledButton>,
    ],
    audio: [
      <AngledButton key="s" icon="volume" value={yes(s.soundOn)} onClick={() => s.update({ soundOn: !s.soundOn })}>Sonido</AngledButton>,
      <AngledButton key="h" icon="vibrate" value={yes(s.hapticsOn)} onClick={() => s.update({ hapticsOn: !s.hapticsOn })}>Vibración</AngledButton>,
      <AngledButton key="m" icon="motion" value={s.reduceMotion ? 'Reducido' : 'Normal'} onClick={() => s.update({ reduceMotion: !s.reduceMotion })}>Movimiento</AngledButton>,
      <AngledButton key="w" icon="keyboard" value={currentSwitch} onClick={() => s.update({ switchId: nextSwitch.id })}>Switch</AngledButton>,
    ],
    cuenta: [
      <AngledButton key="l" icon="trophy" onClick={() => openOverlay('logros')}>Logros</AngledButton>,
      <AngledButton key="r" icon="bag" onClick={() => void restorePurchases()}>Restaurar compras</AngledButton>,
      session ? (
        <AngledButton key="o" icon="logout" value={session.displayName} onClick={() => void signOut().then(() => openScreen('login'))}>Cerrar sesión</AngledButton>
      ) : (
        <AngledButton key="o" icon="user" onClick={() => openScreen('login')}>Iniciar sesión</AngledButton>
      ),
    ],
  };

  return (
    <DarkScreen label="Ajustes">
      <SpacedWordmark text="AJUSTES" size="md" />
      <div className="dark-segments" data-in>
        <SegmentedControl segments={TABS} active={tab} onChange={setTab} label="Secciones de ajustes" />
      </div>
      <div className="angled-stack" key={tab}>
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
