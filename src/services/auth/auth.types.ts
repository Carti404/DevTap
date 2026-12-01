/** Puerto de autenticación. Hoy es un stub local; mañana un cliente del backend (ver docs). */
export interface AuthSession {
  kind: 'guest' | 'account';
  displayName: string;
}

export type AuthErrorCode = 'invalid-credentials' | 'email-taken' | 'network' | 'unavailable';

export type AuthResult = { ok: true; session: AuthSession } | { ok: false; error: AuthErrorCode };

export interface SignUpInput {
  username: string;
  email: string;
  password: string;
}

export interface AuthPort {
  signIn(email: string, password: string): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult>;
  continueAsGuest(): Promise<AuthResult>;
  signOut(): Promise<void>;
}
