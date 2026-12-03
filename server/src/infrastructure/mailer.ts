import nodemailer, { type Transporter } from 'nodemailer';
import type { ServerEnv } from '../config/env';

export interface PasswordResetMailer {
  sendPasswordReset(email: string, resetUrl: string): Promise<void>;
}

export class SmtpPasswordResetMailer implements PasswordResetMailer {
  private readonly transporter: Transporter;

  constructor(private readonly env: NonNullable<ServerEnv['smtp']>) {
    this.transporter = nodemailer.createTransport({
      host: env.host,
      port: env.port,
      secure: env.secure,
      auth: { user: env.user, pass: env.pass },
      ...(env.tlsServername ? { tls: { servername: env.tlsServername } } : {}),
    });
  }

  async sendPasswordReset(email: string, resetUrl: string): Promise<void> {
    await this.transporter.sendMail({
      from: `"${this.env.fromName}" <${this.env.fromEmail}>`,
      to: email,
      subject: 'Recupera tu contraseña de DevTap',
      text: `Usa este enlace para restablecer tu contraseña durante los próximos 30 minutos:\n\n${resetUrl}\n\nSi no lo solicitaste, ignora este correo.`,
      html: `<p>Usa este enlace para restablecer tu contraseña durante los próximos 30 minutos:</p><p><a href="${resetUrl}">Restablecer contraseña</a></p><p>Si no lo solicitaste, ignora este correo.</p>`,
    });
  }
}

/** Implementación segura cuando SMTP no está configurado: no filtra el enlace en logs. */
export class MissingPasswordResetMailer implements PasswordResetMailer {
  async sendPasswordReset(): Promise<void> {
    throw new Error('SMTP no configurado');
  }
}

export function createPasswordResetMailer(env: ServerEnv): PasswordResetMailer {
  return env.smtp ? new SmtpPasswordResetMailer(env.smtp) : new MissingPasswordResetMailer();
}
