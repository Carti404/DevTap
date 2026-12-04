import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { OtpInput } from '../../../components/ui/OtpInput';
import { TextField } from '../../../components/ui/TextField';
import { useAuthStore } from '../../../store/authStore';
import { useUiStore } from '../../../store/uiStore';
import { authErrorText, hashParam } from '../lib/authMessages';
import { validateEmail } from '../lib/validation';
import { AuthLayout } from './AuthLayout';
import { FormAlert } from './FormAlert';

const RESEND_SECONDS = 45;

/** Verificación de correo con OTP. Acepta el enlace del correo (`#/verificar?email=…&code=…`). */
export function VerifyEmailScreen() {
  const session = useAuthStore((s) => s.session);
  const { verifyEmail, resendVerification, busy, error } = useAuthStore();
  const { goTab, openScreen, showToast } = useUiStore.getState();
  const fromLink = useMemo(() => ({ email: hashParam('email'), code: hashParam('code') }), []);
  const [email, setEmail] = useState(fromLink.email || session?.email || '');
  const [code, setCode] = useState(/^\d{6}$/.test(fromLink.code) ? fromLink.code : '');
  const [cooldown, setCooldown] = useState(0);
  const [fieldError, setFieldError] = useState<string>();
  const autoSent = useRef(false);
  const knownEmail = !!(fromLink.email || session?.email);
  const leave = () => (session ? goTab('home') : openScreen('login'));

  const confirm = async (value: string) => {
    if (!(await verifyEmail(email.trim(), value))) return;
    showToast({ text: 'Correo verificado. ¡Bienvenido a DevTap!', type: 'success' });
    leave();
  };

  useEffect(() => {
    if (autoSent.current || !email || code.length !== 6 || !fromLink.code) return;
    autoSent.current = true;
    void confirm(code);
    // Solo para el enlace del correo, una vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const emailError = validateEmail(email);
    setFieldError(emailError ?? (/^\d{6}$/.test(code) ? undefined : 'Escribe los 6 dígitos'));
    if (emailError || code.length !== 6) return;
    await confirm(code);
  };

  const resend = async () => {
    if (!(await resendVerification())) return;
    setCooldown(RESEND_SECONDS);
    showToast({ text: 'Código reenviado', type: 'success' });
  };

  const message = fieldError ?? authErrorText(error);
  const canResend = session?.kind === 'account';

  return (
    <AuthLayout label="Verificar correo" file="verificar.ts" title="Verifica tu correo" subtitle="Escribe el código de 6 dígitos que te enviamos." badge="PASO FINAL" scene={{ command: 'npm run verify', lines: ['esperando código…', 'un paso más y entras'], bubble: 'Revisa tu correo' }}>
      <form className="auth-form" onSubmit={submit} noValidate>
        {knownEmail ? (
          <FormAlert tone="info">{`Código enviado a ${email}. Vence en 30 minutos.`}</FormAlert>
        ) : (
          <TextField label="Correo" icon="mail" type="email" autoComplete="email" inputMode="email" value={email} maxLength={254}
            placeholder="tu@correo.com" onChange={(event) => setEmail(event.target.value)} />
        )}
        <OtpInput label="Código de verificación" value={code} onChange={setCode} invalid={error === 'invalid-code'} autoFocus={knownEmail} />
        {message && <FormAlert>{message}</FormAlert>}
        <Button type="submit" block loading={busy} data-in>
          Verificar correo
        </Button>
        {canResend && (
          <Button variant="secondary" icon="refresh" block disabled={cooldown > 0 || busy} onClick={() => void resend()} data-in>
            {cooldown > 0 ? `Reenviar en ${cooldown}s` : 'Reenviar código'}
          </Button>
        )}
        <Button variant="ghost" block onClick={leave} data-in>
          Hacerlo después
        </Button>
      </form>
    </AuthLayout>
  );
}
