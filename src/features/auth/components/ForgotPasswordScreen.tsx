import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { TextField } from '../../../components/ui/TextField';
import { useAuthStore } from '../../../store/authStore';
import { useUiStore } from '../../../store/uiStore';
import { authErrorText } from '../lib/authMessages';
import { validateEmail } from '../lib/validation';
import { AuthLayout } from './AuthLayout';
import { FormAlert } from './FormAlert';
import { ResetCodeForm } from './ResetCodeForm';

/** Recuperación en dos pasos: correo → código OTP + contraseña nueva. Respuesta genérica (no filtra cuentas). */
export function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string>();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { requestPasswordReset, busy, error } = useAuthStore();
  const { openScreen } = useUiStore.getState();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validateEmail(email);
    setFieldError(found);
    if (found) return;
    if (await requestPasswordReset(email.trim())) setSentTo(email.trim());
  };

  const message = authErrorText(error);

  return (
    <AuthLayout
      label="Recuperar contraseña"
      file="recuperar.ts"
      title={sentTo ? 'Revisa tu correo' : '¿Olvidaste la clave?'}
      subtitle={sentTo ? 'Escribe el código y elige tu nueva contraseña.' : 'Te enviaremos un código de 6 dígitos y un enlace.'}
      scene={{ command: 'git reset --clave', lines: ['¿clave olvidada?', 'pasa hasta en prod'], bubble: 'Yo te ayudo' }}
    >
      {sentTo ? (
        <ResetCodeForm key={sentTo} email={sentTo} onChangeEmail={() => setSentTo(null)} />
      ) : (
        <form className="auth-form" onSubmit={submit} noValidate>
          <TextField label="Correo" icon="mail" type="email" autoComplete="email" inputMode="email" value={email} maxLength={254}
            placeholder="tu@correo.com" onChange={(event) => setEmail(event.target.value)} error={fieldError} />
          {message && <FormAlert>{message}</FormAlert>}
          <Button type="submit" block loading={busy} data-in>
            Enviar código
          </Button>
          <Button variant="ghost" icon="back" block onClick={() => openScreen('login')} data-in>
            Volver al login
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
