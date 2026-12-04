import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app';
import { loadEnv } from '../src/config/env';
import { createDatabase } from '../src/infrastructure/database';
import { fakeMailer } from './helpers/fake-mailer';

async function setup() {
  const fake = fakeMailer();
  const env = loadEnv({ NODE_ENV: 'test', DATABASE_PATH: ':memory:', COOKIE_SECURE: 'false', APP_BASE_URL: 'https://devtap.test' } as NodeJS.ProcessEnv);
  const app = await buildApp({ env, db: createDatabase(':memory:'), mailer: fake.mailer });
  const created = await app.inject({
    method: 'POST', url: '/api/auth/register', payload: { username: 'otpuser', email: 'otp@example.com', password: 'password123' },
  });
  const cookie = created.cookies.find((c) => c.name === 'devtap_session')!.value;
  return { app, fake, created, cookie };
}

const wrong = (code: string) => (code === '000000' ? '111111' : '000000');

describe('verificación de correo con OTP', () => {
  it('envía un código de 6 dígitos al registrarse y marca el correo como verificado', async () => {
    const { app, fake, created } = await setup();
    expect(created.json().data.user.emailVerified).toBe(false);
    expect(fake.verifications).toHaveLength(1);
    const { code, verifyUrl } = fake.verifications[0].mail;
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyUrl).toContain('https://devtap.test/#/verificar?email=otp%40example.com');

    const ok = await app.inject({ method: 'POST', url: '/api/auth/verify-email', payload: { email: 'otp@example.com', code } });
    expect(ok.statusCode).toBe(200);
    expect(ok.json().data.user.emailVerified).toBe(true);
    await app.close();
  });

  it('rechaza códigos incorrectos e invalida el código tras 5 fallos', async () => {
    const { app, fake } = await setup();
    const { code } = fake.verifications[0].mail;
    for (let i = 0; i < 5; i += 1) {
      const bad = await app.inject({ method: 'POST', url: '/api/auth/verify-email', payload: { email: 'otp@example.com', code: wrong(code) } });
      expect(bad.statusCode).toBe(400);
    }
    const late = await app.inject({ method: 'POST', url: '/api/auth/verify-email', payload: { email: 'otp@example.com', code } });
    expect(late.statusCode).toBe(400);
    await app.close();
  });

  it('reenvía solo con sesión y respeta la espera entre envíos', async () => {
    const { app, cookie } = await setup();
    const anonymous = await app.inject({ method: 'POST', url: '/api/auth/resend-verification' });
    expect(anonymous.statusCode).toBe(401);
    const tooSoon = await app.inject({ method: 'POST', url: '/api/auth/resend-verification', cookies: { devtap_session: cookie } });
    expect(tooSoon.statusCode).toBe(429);
    await app.close();
  });
});

describe('recuperación de contraseña con OTP', () => {
  it('restablece con correo + código y el código no se puede reutilizar', async () => {
    const { app, fake } = await setup();
    await app.inject({ method: 'POST', url: '/api/auth/forgot-password', payload: { email: 'otp@example.com' } });
    const { code } = fake.resets[0].mail;
    expect(code).toMatch(/^\d{6}$/);
    const payload = { email: 'otp@example.com', code, password: 'nuevaclave123' };
    const reset = await app.inject({ method: 'POST', url: '/api/auth/reset-password', payload });
    expect(reset.statusCode).toBe(200);
    const again = await app.inject({ method: 'POST', url: '/api/auth/reset-password', payload });
    expect(again.statusCode).toBe(400);
    const login = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { email: 'otp@example.com', password: 'nuevaclave123' } });
    expect(login.json().data.user.emailVerified).toBe(true);
    await app.close();
  });

  it('no revela si el correo existe', async () => {
    const { app, fake } = await setup();
    const res = await app.inject({ method: 'POST', url: '/api/auth/forgot-password', payload: { email: 'nadie@example.com' } });
    expect(res.statusCode).toBe(202);
    expect(fake.resets).toHaveLength(0);
    await app.close();
  });
});
