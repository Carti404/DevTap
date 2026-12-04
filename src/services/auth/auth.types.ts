/** Puerto de autenticación. Las credenciales de sesión reales viven solo en cookie HttpOnly. */
export interface AuthSession {
  kind: 'guest' | 'account';
  displayName: string;
  userId?: string;
  email?: string;
  emailVerified?: boolean;
}

export type AuthErrorCode = 'invalid-credentials' | 'email-taken' | 'network' | 'unavailable' | 'invalid-reset-token' | 'invalid-code' | 'rate-limited';

export type AuthResult = { ok: true; session: AuthSession } | { ok: false; error: AuthErrorCode };
export type AuthSimpleResult = { ok: true } | { ok: false; error: AuthErrorCode };

export interface SignUpInput {
  username: string;
  email: string;
  password: string;
}

export interface AuthPort {
  signIn(email: string, password: string): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult>;
  continueAsGuest(): Promise<AuthResult>;
  signOut(): Promise<boolean>;
  me(): Promise<AuthSession | null>;
  requestPasswordReset(email: string): Promise<AuthSimpleResult>;
  resetPassword(token: string, password: string): Promise<AuthSimpleResult>;
  resetPasswordWithCode(email: string, code: string, password: string): Promise<AuthSimpleResult>;
  verifyEmail(email: string, code: string): Promise<AuthResult>;
  resendVerification(): Promise<AuthSimpleResult>;
}
