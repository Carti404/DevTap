import { useState, type FormEvent } from 'react';
import { AngledButton } from '../../../components/ui/AngledButton';
import { SpacedWordmark } from '../../../components/ui/SpacedWordmark';
import { useAuthStore } from '../../../store/authStore';
import { useUiStore } from '../../../store/uiStore';
import { validateSignUp, type FieldErrors } from '../lib/validation';
import { DarkField } from './DarkField';
import { DarkScreen } from './DarkScreen';

type Field = 'username' | 'email' | 'password' | 'confirm';

/** Registro. No guarda la contraseña en ningún lado. */
export function RegisterScreen() {
  const [form, setForm] = useState<Record<Field, string>>({ username: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const { signUp, busy, error } = useAuthStore();
  const { openScreen, goTab } = useUiStore.getState();
  const bind = (field: Field) => ({ value: form[field], onChange: (e: { target: { value: string } }) => setForm({ ...form, [field]: e.target.value }), error: errors[field] });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateSignUp(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (await signUp({ username: form.username.trim(), email: form.email.trim(), password: form.password })) goTab('home');
  };

  return (
    <DarkScreen label="Crear cuenta">
      <SpacedWordmark text="REGISTRO" size="md" />
      <form className="dark-form" onSubmit={submit} noValidate>
        <DarkField label="Usuario" autoComplete="username" maxLength={20} {...bind('username')} />
        <DarkField label="Correo" type="email" autoComplete="email" inputMode="email" maxLength={254} {...bind('email')} />
        <DarkField label="Contraseña" type="password" autoComplete="new-password" maxLength={128} {...bind('password')} />
        <DarkField label="Confirmar" type="password" autoComplete="new-password" maxLength={128} {...bind('confirm')} />
        {error === 'email-taken' && <p className="dark-form-error" data-in>Ese correo o usuario ya está registrado.</p>}
        {error && error !== 'email-taken' && <p className="dark-form-error" data-in>No pudimos crear la cuenta. Intenta de nuevo.</p>}
        <div className="angled-stack">
          <AngledButton variant="primary" type="submit" disabled={busy} data-in>
            {busy ? 'Creando…' : 'Crear cuenta'}
          </AngledButton>
          <AngledButton icon="back" onClick={() => openScreen('login')} data-in>
            Ya tengo cuenta
          </AngledButton>
        </div>
      </form>
    </DarkScreen>
  );
}
