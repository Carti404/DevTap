import { useMemo, useState, type FormEvent } from 'react';
import { AngledButton } from '../../../components/ui/AngledButton';
import { SpacedWordmark } from '../../../components/ui/SpacedWordmark';
import { useAuthStore } from '../../../store/authStore';
import { useUiStore } from '../../../store/uiStore';
import { validatePasswordReset, type FieldErrors } from '../lib/validation';
import { DarkField } from './DarkField';
import { DarkScreen } from './DarkScreen';

function tokenFromHash(): string {
  const query = window.location.hash.split('?')[1] ?? '';
  return new URLSearchParams(query).get('token') ?? '';
}

/** Restablecimiento con token de un solo uso enviado por correo. */
export function ResetPasswordScreen() {
  const token = useMemo(tokenFromHash, []);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<FieldErrors<'password' | 'confirm'>>({});
  const [failed, setFailed] = useState(false);
  const { resetPassword, busy } = useAuthStore();
  const { openScreen, showToast } = useUiStore.getState();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validatePasswordReset(password, confirm);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (await resetPassword(token, password)) {
      showToast('Contraseña actualizada');
      openScreen('login');
    } else {
      setFailed(true);
    }
  };

  return (
    <DarkScreen label="Restablecer contraseña">
      <SpacedWordmark text="NUEVA CLAVE" size="md" />
      <form className="dark-form" onSubmit={submit} noValidate>
        {!token && <p className="dark-form-error" data-in>El enlace no contiene un token válido.</p>}
        {failed && <p className="dark-form-error" data-in>El enlace venció o ya fue usado. Solicita uno nuevo.</p>}
        <DarkField label="Contraseña" type="password" autoComplete="new-password" value={password} maxLength={128}
          onChange={(event) => setPassword(event.target.value)} error={errors.password} />
        <DarkField label="Confirmar" type="password" autoComplete="new-password" value={confirm} maxLength={128}
          onChange={(event) => setConfirm(event.target.value)} error={errors.confirm} />
        <div className="angled-stack">
          <AngledButton variant="primary" type="submit" disabled={busy || !token} data-in>
            {busy ? 'Guardando…' : 'Guardar clave'}
          </AngledButton>
          <AngledButton icon="back" onClick={() => openScreen('login')} data-in>
            Volver al login
          </AngledButton>
        </div>
      </form>
    </DarkScreen>
  );
}
