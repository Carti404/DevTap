import type { AuthPort } from './auth.types';
import { StubAuth } from './stubAuth';

export const auth: AuthPort = new StubAuth();
export type { AuthErrorCode, AuthResult, AuthSession, SignUpInput } from './auth.types';
