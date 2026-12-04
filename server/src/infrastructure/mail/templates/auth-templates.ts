import type { PasswordResetMail, VerificationMail } from '../mail.types';
import { button, codeBlock, divider, escapeHtml, paragraph, renderLayout } from './email-layout';

export interface RenderedMail {
  subject: string;
  html: string;
  text: string;
}

export const VERIFY_TTL_MINUTES = 30;
export const RESET_TTL_MINUTES = 30;

export function verificationEmail(mail: VerificationMail, appBaseUrl: string): RenderedMail {
  const name = escapeHtml(mail.username);
  const bodyHtml = [
    paragraph(`Hola, <strong>${name}</strong>. Tu cuenta de DevTap está casi lista.`),
    paragraph('Escribe este código en el juego para confirmar tu correo y guardar tu progreso en la nube:'),
    codeBlock(mail.code, 'Código de verificación'),
    button('Verificar mi correo', mail.verifyUrl),
    divider(),
    paragraph(`El código vence en ${VERIFY_TTL_MINUTES} minutos. Si no creaste esta cuenta, ignora este correo.`, true),
  ].join('\n');
  return {
    subject: `${mail.code} es tu código de DevTap`,
    html: renderLayout({ title: 'Confirma tu correo', preheader: `Tu código es ${mail.code}`, bodyHtml, appBaseUrl }),
    text: [
      `Hola, ${mail.username}.`,
      '',
      `Tu código de verificación de DevTap es: ${mail.code}`,
      `También puedes abrir este enlace: ${mail.verifyUrl}`,
      '',
      `El código vence en ${VERIFY_TTL_MINUTES} minutos. Si no creaste esta cuenta, ignora este correo.`,
    ].join('\n'),
  };
}

export function passwordResetEmail(mail: PasswordResetMail, appBaseUrl: string): RenderedMail {
  const name = escapeHtml(mail.username);
  const bodyHtml = [
    paragraph(`Hola, <strong>${name}</strong>. Recibimos una solicitud para cambiar tu contraseña.`),
    paragraph('Usa este código en la pantalla de recuperación o abre el botón para elegir una nueva:'),
    codeBlock(mail.code, 'Código de recuperación'),
    button('Elegir nueva contraseña', mail.resetUrl),
    divider(),
    paragraph(`El código y el enlace vencen en ${RESET_TTL_MINUTES} minutos y solo sirven una vez. Si no lo pediste, ignora este correo; tu contraseña no cambia.`, true),
  ].join('\n');
  return {
    subject: 'Recupera tu contraseña de DevTap',
    html: renderLayout({ title: 'Recupera tu contraseña', preheader: `Código de recuperación: ${mail.code}`, bodyHtml, appBaseUrl }),
    text: [
      `Hola, ${mail.username}.`,
      '',
      `Tu código de recuperación de DevTap es: ${mail.code}`,
      `O abre este enlace: ${mail.resetUrl}`,
      '',
      `Vence en ${RESET_TTL_MINUTES} minutos y solo sirve una vez. Si no lo pediste, ignora este correo.`,
    ].join('\n'),
  };
}
