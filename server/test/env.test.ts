import { describe, expect, it } from 'vitest';
import { loadEnv } from '../src/config/env';

function smtpEnv(extra: Record<string, string> = {}) {
  return loadEnv({
    SMTP_HOST: 'stalwart-mail',
    SMTP_USER: 'no-reply@example.com',
    SMTP_PASS: 'secret-placeholder',
    SMTP_FROM_EMAIL: 'no-reply@example.com',
    ...extra,
  } as NodeJS.ProcessEnv);
}

describe('configuración SMTP', () => {
  it('conserva el servername TLS automático de nodemailer por defecto', () => {
    expect(smtpEnv().smtp?.tlsServername).toBeUndefined();
  });

  it('permite separar host interno y servername TLS público', () => {
    const env = smtpEnv({ SMTP_TLS_SERVERNAME: 'mail.example.com' });
    expect(env.smtp?.host).toBe('stalwart-mail');
    expect(env.smtp?.tlsServername).toBe('mail.example.com');
  });
});
