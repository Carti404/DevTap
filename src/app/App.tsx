import { ForgotPasswordScreen } from '../features/auth/components/ForgotPasswordScreen';
import { LoginScreen } from '../features/auth/components/LoginScreen';
import { RegisterScreen } from '../features/auth/components/RegisterScreen';
import { VerifyEmailScreen } from '../features/auth/components/VerifyEmailScreen';
import { ResetPasswordScreen } from '../features/auth/components/ResetPasswordScreen';
import { FxCanvas } from '../features/fx/components/FxCanvas';
import { Toast } from '../features/fx/components/Toast';
import { useGameFx } from '../features/fx/hooks/useGameFx';
import { TopBar } from '../features/hud/components/TopBar';
import { GameMenu } from '../features/navigation/components/GameMenu';
import { useHashRoute } from '../features/navigation/hooks/useHashRoute';
import { useApplySettings } from '../features/settings/hooks/useApplySettings';
import { SettingsScreen } from '../features/settings/components/SettingsScreen';
import { PackModal } from '../features/shop/components/PackModal';
import { PixelFxLayer } from '../features/pixelart/components/PixelFxLayer';
import { useGameStore } from '../store/gameStore';
import { useUiStore } from '../store/uiStore';
import { useBootRoute } from './hooks/useBootRoute';
import { useGameLoop } from './hooks/useGameLoop';
import { useProgressPersistence } from './hooks/useProgressPersistence';
import { ScreenOutlet } from './ScreenOutlet';

const FULL_SCREENS = {
  login: LoginScreen,
  registro: RegisterScreen,
  recuperar: ForgotPasswordScreen,
  restablecer: ResetPasswordScreen,
  verificar: VerifyEmailScreen,
  ajustes: SettingsScreen,
} as const;

/** Composition root: elige entre pantalla completa, modal o juego (barra + vista + menú). */
export default function App() {
  useBootRoute();
  useHashRoute();
  useApplySettings();
  useGameLoop();
  useProgressPersistence();
  useGameFx();
  const screen = useUiStore((s) => s.screen);
  const modal = useUiStore((s) => s.modal);
  const bugActive = useGameStore((s) => Boolean(s.bug));
  const FullScreen = screen ? FULL_SCREENS[screen] : null;

  return (
    <div className="app-stage">
      <div className={`app ${FullScreen ? 'is-full' : ''} ${modal ? 'has-modal' : ''}`.trim()}>
        {FullScreen ? (
          <FullScreen />
        ) : (
          <>
            <TopBar />
            <main className="shell">
              <ScreenOutlet />
            </main>
            <GameMenu />
            {modal && <PackModal />}
          </>
        )}
        {bugActive && <div className="bug-alert-overlay" aria-hidden="true" />}
        <FxCanvas />
        <PixelFxLayer />
        <Toast />
      </div>
    </div>
  );
}
