import type { ServerEnv } from '../../config/env';
import type { AuthMailer, Mailer, PasswordResetMail, VerificationMail } from './mail.types';
import { MissingMailer, SmtpMailer } from './smtp-mailer';
import { passwordResetEmail, verificationEmail } from './templates/auth-templates';

/** Compone las plantillas de marca y las entrega al transporte. */
export class TemplatedAuthMailer implements AuthMailer {
  constructor(private readonly mailer: Mailer, private readonly appBaseUrl: string) {}

  sendVerification(to: string, mail: VerificationMail): Promise<void> {
    return this.mailer.send({ to, ...verificationEmail(mail, this.appBaseUrl) });
  }

  sendPasswordReset(to: string, mail: PasswordResetMail): Promise<void> {
    return this.mailer.send({ to, ...passwordResetEmail(mail, this.appBaseUrl) });
  }
}

export function createAuthMailer(env: ServerEnv): AuthMailer {
  const transport = env.smtp ? new SmtpMailer(env.smtp) : new MissingMailer();
  return new TemplatedAuthMailer(transport, env.appBaseUrl);
}
