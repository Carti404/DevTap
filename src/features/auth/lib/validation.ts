/** Validación de forma en cliente (experiencia de usuario; la seguridad real vive en el servidor). */
export type FieldErrors<T extends string> = Partial<Record<T, string>>;

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const USERNAME = /^[A-Za-z0-9_.-]{3,20}$/;

export function validateLogin(email: string, password: string): FieldErrors<'email' | 'password'> {
  const errors: FieldErrors<'email' | 'password'> = {};
  if (!EMAIL.test(email.trim())) errors.email = 'Correo no válido';
  if (password.length < 8) errors.password = 'Mínimo 8 caracteres';
  return errors;
}

export function validateSignUp(v: { username: string; email: string; password: string; confirm: string }) {
  const errors: FieldErrors<'username' | 'email' | 'password' | 'confirm'> = validateLogin(v.email, v.password);
  if (!USERNAME.test(v.username.trim())) errors.username = '3 a 20 letras, números, punto o guion';
  if (v.password.length > 128) errors.password = 'Máximo 128 caracteres';
  if (v.confirm !== v.password) errors.confirm = 'No coincide';
  return errors;
}
