import nodemailer, { type Transporter } from 'nodemailer';
import type { ServerEnv } from '../../config/env';
import type { MailMessage, Mailer } from './mail.types';

type SmtpConfig = NonNullable<ServerEnv['smtp']>;

/** Transporte SMTP (nodemailer). Admite host interno con servername TLS público. */
export class SmtpMailer implements Mailer {
  private readonly transporter: Transporter;

  constructor(private readonly config: SmtpConfig) {
    this.transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.user, pass: config.pass },
      ...(config.tlsServername ? { tls: { servername: config.tlsServername } } : {}),
    });
  }

  async send(message: MailMessage): Promise<void> {
    await this.transporter.sendMail({
      from: `"${this.config.fromName}" <${this.config.fromEmail}>`,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
  }
}

/** Sin SMTP configurado: falla explícitamente y nunca escribe códigos ni enlaces en logs. */
export class MissingMailer implements Mailer {
  async send(): Promise<void> {
    throw new Error('SMTP no configurado');
  }
}
