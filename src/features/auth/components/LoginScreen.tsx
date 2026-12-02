import { useState, type FormEvent } from 'react';
import { AngledButton } from '../../../components/ui/AngledButton';
import { SpacedWordmark } from '../../../components/ui/SpacedWordmark';
import { useAuthStore } from '../../../store/authStore';
import { useUiStore } from '../../../store/uiStore';
import { validateLogin, type FieldErrors } from '../lib/validation';
import { DarkField } from './DarkField';
import { DarkScreen } from './DarkScreen';

/** Inicio de sesión. Al entrar va al juego. */
export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors<'email' | 'password'>>({});
  const { signIn, guest, busy, error } = useAuthStore();
  const { openScreen, goTab } = useUiStore.getState();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateLogin(email, password);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (await signIn(email.trim(), password)) goTab('home');
  };

  return (
    <DarkScreen label="Iniciar sesión">
      <SpacedWordmark text="DEVTAP" />
      <form className="dark-form" onSubmit={submit} noValidate>
        <DarkField label="Correo" type="email" autoComplete="email" inputMode="email" value={email} maxLength={254}
          onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <DarkField label="Contraseña" type="password" autoComplete="current-password" value={password} maxLength={128}
          onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        {error === 'invalid-credentials' && <p className="dark-form-error" data-in>Correo o contraseña incorrectos.</p>}
        {error && error !== 'invalid-credentials' && <p className="dark-form-error" data-in>No pudimos iniciar sesión. Intenta de nuevo.</p>}
        <div className="angled-stack">
          <AngledButton variant="primary" type="submit" disabled={busy} data-in>
            {busy ? 'Entrando…' : 'Entrar'}
          </AngledButton>
          <AngledButton icon="lock" onClick={() => openScreen('recuperar')} data-in>
            Recuperar contraseña
          </AngledButton>
          <AngledButton icon="user" onClick={() => openScreen('registro')} data-in>
            Crear cuenta
          </AngledButton>
          <AngledButton icon="gamepad" onClick={() => void guest().then((ok) => ok && goTab('home'))} data-in>
            Jugar como invitado
          </AngledButton>
          <AngledButton icon="gear" onClick={() => openScreen('ajustes')} data-in>
            Ajustes
          </AngledButton>
        </div>
      </form>
    </DarkScreen>
  );
}
