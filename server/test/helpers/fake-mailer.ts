import type { AuthMailer, PasswordResetMail, VerificationMail } from '../../src/infrastructure/mail/mail.types';

/** Doble de AuthMailer que guarda los correos «enviados» para inspeccionarlos. */
export function fakeMailer() {
  const verifications: { to: string; mail: VerificationMail }[] = [];
  const resets: { to: string; mail: PasswordResetMail }[] = [];
  const mailer: AuthMailer = {
    async sendVerification(to, mail) { verifications.push({ to, mail }); },
    async sendPasswordReset(to, mail) { resets.push({ to, mail }); },
  };
  return { mailer, verifications, resets, links: () => resets.map((r) => r.mail.resetUrl) };
}
