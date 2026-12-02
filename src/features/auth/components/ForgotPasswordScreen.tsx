import { useState, type FormEvent } from 'react';
import { AngledButton } from '../../../components/ui/AngledButton';
import { SpacedWordmark } from '../../../components/ui/SpacedWordmark';
import { useAuthStore } from '../../../store/authStore';
import { useUiStore } from '../../../store/uiStore';
import { validateEmail } from '../lib/validation';
import { DarkField } from './DarkField';
import { DarkScreen } from './DarkScreen';

/** Solicitud de recuperación: la respuesta es genérica para no filtrar si el correo existe. */
export function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);
  const { requestPasswordReset, busy } = useAuthStore();
  const { openScreen } = useUiStore.getState();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validateEmail(email);
    setError(found);
    if (found) return;
    if (await requestPasswordReset(email.trim())) setSent(true);
  };

  return (
    <DarkScreen label="Recuperar contraseña">
      <SpacedWordmark text="RECUPERAR" size="md" />
      <form className="dark-form" onSubmit={submit} noValidate>
        <DarkField label="Correo" type="email" autoComplete="email" inputMode="email" value={email} maxLength={254}
          onChange={(event) => setEmail(event.target.value)} error={error} />
        {sent && <p className="dark-notice" data-in>Si el correo existe, enviamos un enlace para restablecer la contraseña.</p>}
        <div className="angled-stack">
          <AngledButton variant="primary" type="submit" disabled={busy} data-in>
            {busy ? 'Enviando…' : 'Enviar enlace'}
          </AngledButton>
          <AngledButton icon="back" onClick={() => openScreen('login')} data-in>
            Volver al login
          </AngledButton>
        </div>
      </form>
    </DarkScreen>
  );
}
