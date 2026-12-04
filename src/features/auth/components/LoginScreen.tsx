import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { TextField } from '../../../components/ui/TextField';
import { useAuthStore } from '../../../store/authStore';
import { useUiStore } from '../../../store/uiStore';
import { authErrorText } from '../lib/authMessages';
import { validateLogin, type FieldErrors } from '../lib/validation';
import { AuthLayout } from './AuthLayout';
import { FormAlert } from './FormAlert';

/** Inicio de sesión. Si el correo no está verificado, ofrece verificarlo antes de jugar. */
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
    if (!(await signIn(email.trim(), password))) return;
    if (useAuthStore.getState().session?.emailVerified === false) openScreen('verificar');
    else goTab('home');
  };

  const message = authErrorText(error);

  return (
    <AuthLayout label="Iniciar sesión" file="login.tsx" title="Continuar partida" subtitle="Entra para guardar tu progreso en la nube.">
      <form className="auth-form" onSubmit={submit} noValidate>
        <TextField label="Correo" icon="mail" type="email" autoComplete="email" inputMode="email" value={email} maxLength={254}
          placeholder="tu@correo.com" onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <TextField label="Contraseña" icon="lock" type="password" autoComplete="current-password" value={password} maxLength={128}
          placeholder="••••••••" onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        <button type="button" className="text-link is-end" onClick={() => openScreen('recuperar')} data-in>
          ¿Olvidaste tu contraseña?
        </button>
        {message && <FormAlert>{message}</FormAlert>}
        <Button type="submit" block loading={busy} data-in>
          Entrar
        </Button>
        <div className="auth-divider" data-in><span>o</span></div>
        <Button variant="secondary" icon="user" block onClick={() => openScreen('registro')} data-in>
          Crear cuenta
        </Button>
        <Button variant="ghost" icon="gamepad" block onClick={() => void guest().then((ok) => ok && goTab('home'))} data-in>
          Jugar como invitado
        </Button>
      </form>
      <button type="button" className="text-link is-center auth-foot" onClick={() => openScreen('ajustes')} data-in>
        Ajustes
      </button>
    </AuthLayout>
  );
}
