import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { OtpInput } from '../../../components/ui/OtpInput';
import { TextField } from '../../../components/ui/TextField';
import { useAuthStore } from '../../../store/authStore';
import { useUiStore } from '../../../store/uiStore';
import { authErrorText } from '../lib/authMessages';
import { validatePasswordReset, type FieldErrors } from '../lib/validation';
import { FormAlert } from './FormAlert';

/** Paso 2 de recuperación: código de 6 dígitos del correo + contraseña nueva. */
export function ResetCodeForm({ email, onChangeEmail }: { email: string; onChangeEmail: () => void }) {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<FieldErrors<'password' | 'confirm' | 'code'>>({});
  const { resetPasswordWithCode, requestPasswordReset, busy, error } = useAuthStore();
  const { openScreen, showToast } = useUiStore.getState();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found: FieldErrors<'password' | 'confirm' | 'code'> = validatePasswordReset(password, confirm);
    if (!/^\d{6}$/.test(code)) found.code = 'Escribe los 6 dígitos';
    setErrors(found);
    if (Object.keys(found).length) return;
    if (await resetPasswordWithCode(email, code, password)) {
      showToast({ text: 'Contraseña actualizada. Ya puedes entrar.', type: 'success' });
      openScreen('login');
    }
  };

  const resend = async () => {
    if (await requestPasswordReset(email)) showToast({ text: 'Te enviamos un código nuevo', type: 'success' });
  };

  const message = errors.code ?? authErrorText(error);

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <FormAlert tone="info">{`Enviamos un código a ${email}. Revisa también la carpeta de spam.`}</FormAlert>
      <OtpInput label="Código de verificación" value={code} onChange={setCode} invalid={!!errors.code || error === 'invalid-code'} autoFocus />
      <TextField label="Contraseña" icon="lock" type="password" autoComplete="new-password" value={password} maxLength={128}
        placeholder="Nueva contraseña" onChange={(event) => setPassword(event.target.value)} error={errors.password} />
      <TextField label="Confirmar" icon="shield" type="password" autoComplete="new-password" value={confirm} maxLength={128}
        placeholder="Repite tu contraseña" onChange={(event) => setConfirm(event.target.value)} error={errors.confirm} />
      {message && <FormAlert>{message}</FormAlert>}
      <Button type="submit" block loading={busy} data-in>
        Cambiar contraseña
      </Button>
      <div className="auth-row" data-in>
        <button type="button" className="text-link" onClick={onChangeEmail}>Usar otro correo</button>
        <button type="button" className="text-link" onClick={() => void resend()} disabled={busy}>Reenviar código</button>
      </div>
    </form>
  );
}
