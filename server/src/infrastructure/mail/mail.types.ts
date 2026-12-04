/** Mensaje de correo ya renderizado (HTML + texto plano). */
export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/** Puerto de envío de correo: SMTP real en producción, dobles en pruebas. */
export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

export interface VerificationMail {
  username: string;
  code: string;
  verifyUrl: string;
}

export interface PasswordResetMail {
  username: string;
  code: string;
  resetUrl: string;
}

/** Correos de autenticación que usa el dominio; no conoce SMTP ni plantillas. */
export interface AuthMailer {
  sendVerification(to: string, mail: VerificationMail): Promise<void>;
  sendPasswordReset(to: string, mail: PasswordResetMail): Promise<void>;
}
