import { describe, expect, it } from 'vitest';
import { passwordResetEmail, verificationEmail } from '../src/infrastructure/mail/templates/auth-templates';

describe('plantillas de correo', () => {
  it('incluye código, enlace y escapa el nombre de usuario', () => {
    const mail = verificationEmail({ username: '<b>dev</b>', code: '123456', verifyUrl: 'https://devtap.test/#/verificar?code=123456' }, 'https://devtap.test');
    expect(mail.subject).toContain('123456');
    expect(mail.html).toContain('123456');
    expect(mail.html).toContain('&lt;b&gt;dev&lt;/b&gt;');
    expect(mail.html).not.toContain('<b>dev</b>');
    expect(mail.text).toContain('https://devtap.test/#/verificar?code=123456');
  });

  it('la recuperación avisa que el código es de un solo uso', () => {
    const mail = passwordResetEmail({ username: 'dev', code: '654321', resetUrl: 'https://devtap.test/#/restablecer?token=x' }, 'https://devtap.test');
    expect(mail.html).toContain('654321');
    expect(mail.text).toMatch(/solo sirve una vez/);
  });
});
