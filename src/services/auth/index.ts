import type { AuthPort } from './auth.types';
import { HttpAuth } from './httpAuth';

export const auth: AuthPort = new HttpAuth();
export type { AuthErrorCode, AuthResult, AuthSession, AuthSimpleResult, SignUpInput } from './auth.types';
