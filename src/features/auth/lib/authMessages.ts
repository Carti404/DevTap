import type { AuthErrorCode } from '../../../services/auth';

const MESSAGES: Record<AuthErrorCode, string> = {
  'invalid-credentials': 'Correo o contraseña incorrectos.',
  'email-taken': 'Ese correo o usuario ya está registrado.',
  network: 'Sin conexión. Revisa tu internet e intenta de nuevo.',
  unavailable: 'El servicio no respondió. Intenta de nuevo en un momento.',
  'invalid-reset-token': 'El enlace venció o ya fue usado. Solicita uno nuevo.',
  'invalid-code': 'El código no es válido o ya venció.',
  'rate-limited': 'Demasiados intentos. Espera un momento.',
};

export function authErrorText(code: AuthErrorCode | null): string | null {
  return code ? MESSAGES[code] : null;
}

/** Lee parámetros de la ruta hash (`#/verificar?email=…&code=…`). */
export function hashParam(name: string): string {
  const query = window.location.hash.split('?')[1] ?? '';
  return new URLSearchParams(query).get(name) ?? '';
}
