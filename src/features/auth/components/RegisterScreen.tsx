import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { TextField } from '../../../components/ui/TextField';
import { useAuthStore } from '../../../store/authStore';
import { useUiStore } from '../../../store/uiStore';
import { authErrorText } from '../lib/authMessages';
import { validateSignUp, type FieldErrors } from '../lib/validation';
import { AuthLayout } from './AuthLayout';
import { FormAlert } from './FormAlert';

type Field = 'username' | 'email' | 'password' | 'confirm';

/** Registro: al crear la cuenta el backend envía un código de verificación por correo. */
export function RegisterScreen() {
  const [form, setForm] = useState<Record<Field, string>>({ username: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const { signUp, busy, error } = useAuthStore();
  const { openScreen } = useUiStore.getState();
  const bind = (field: Field) => ({
    value: form[field],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [field]: e.target.value }),
    error: errors[field],
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateSignUp(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (await signUp({ username: form.username.trim(), email: form.email.trim(), password: form.password })) openScreen('verificar');
  };

  const message = authErrorText(error);

  return (
    <AuthLayout label="Crear cuenta" file="registro.tsx" title="Nuevo jugador" subtitle="Te enviaremos un código para confirmar tu correo." scene={{ command: 'git init mi-carrera', lines: ['✓ repo creado', 'tu primer commit…'], bubble: '¡Bienvenido!' }}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <TextField label="Usuario" icon="user" autoComplete="username" maxLength={20} placeholder="devjunior" hint="3 a 20 letras, números, punto o guion" {...bind('username')} />
        <TextField label="Correo" icon="mail" type="email" autoComplete="email" inputMode="email" maxLength={254} placeholder="tu@correo.com" {...bind('email')} />
        <TextField label="Contraseña" icon="lock" type="password" autoComplete="new-password" maxLength={128} placeholder="Mínimo 8 caracteres" {...bind('password')} />
        <TextField label="Confirmar" icon="shield" type="password" autoComplete="new-password" maxLength={128} placeholder="Repite tu contraseña" {...bind('confirm')} />
        {message && <FormAlert>{message}</FormAlert>}
        <Button type="submit" block loading={busy} data-in>
          Crear cuenta
        </Button>
        <Button variant="ghost" icon="back" block onClick={() => openScreen('login')} data-in>
          Ya tengo cuenta
        </Button>
      </form>
    </AuthLayout>
  );
}
