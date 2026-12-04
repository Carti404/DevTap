import { useMemo, useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { TextField } from '../../../components/ui/TextField';
import { useAuthStore } from '../../../store/authStore';
import { useUiStore } from '../../../store/uiStore';
import { hashParam } from '../lib/authMessages';
import { validatePasswordReset, type FieldErrors } from '../lib/validation';
import { AuthLayout } from './AuthLayout';
import { FormAlert } from './FormAlert';

/** Restablecimiento con el enlace de un solo uso del correo (`#/restablecer?token=…`). */
export function ResetPasswordScreen() {
  const token = useMemo(() => hashParam('token'), []);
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
      showToast({ text: 'Contraseña actualizada', type: 'success' });
      openScreen('login');
    } else {
      setFailed(true);
    }
  };

  return (
    <AuthLayout label="Restablecer contraseña" file="nueva-clave.ts" title="Nueva contraseña" subtitle="Elige una contraseña que no uses en otro sitio." scene={{ command: 'passwd --nueva', lines: ['✓ enlace válido', 'progreso intacto'], bubble: '¡Casi listo!' }}>
      <form className="auth-form" onSubmit={submit} noValidate>
        {!token && <FormAlert>El enlace no contiene un token válido.</FormAlert>}
        {failed && <FormAlert>El enlace venció o ya fue usado. Solicita uno nuevo.</FormAlert>}
        <TextField label="Contraseña" icon="lock" type="password" autoComplete="new-password" value={password} maxLength={128}
          placeholder="Mínimo 8 caracteres" onChange={(event) => setPassword(event.target.value)} error={errors.password} />
        <TextField label="Confirmar" icon="shield" type="password" autoComplete="new-password" value={confirm} maxLength={128}
          placeholder="Repite tu contraseña" onChange={(event) => setConfirm(event.target.value)} error={errors.confirm} />
        <Button type="submit" block loading={busy} disabled={!token} data-in>
          Guardar contraseña
        </Button>
        <Button variant="ghost" icon="back" block onClick={() => openScreen('login')} data-in>
          Volver al login
        </Button>
      </form>
    </AuthLayout>
  );
}
