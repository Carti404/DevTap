import type { AuthUserDto } from '../../contracts/dtos/auth/auth-user.dto';
import { ApiRequestError } from '../api/client';
import * as endpoints from '../api/endpoints/auth.endpoints';
import type { AuthPort, AuthResult, AuthSession, AuthSimpleResult, SignUpInput } from './auth.types';

function toSession(user: AuthUserDto): AuthSession {
  return { kind: 'account', displayName: user.username, userId: user.id, email: user.email };
}

function authFailure(error: unknown, fallback: AuthResult): AuthResult {
  if (!(error instanceof ApiRequestError)) return fallback;
  if (error.status === 401) return { ok: false, error: 'invalid-credentials' };
  if (error.status === 409) return { ok: false, error: 'email-taken' };
  if (error.code === 'network') return { ok: false, error: 'network' };
  return { ok: false, error: 'unavailable' };
}

function simpleFailure(error: unknown): AuthSimpleResult {
  if (error instanceof ApiRequestError) {
    if (error.code === 'network') return { ok: false, error: 'network' };
    if (error.status === 400 || error.status === 401) return { ok: false, error: 'invalid-reset-token' };
  }
  return { ok: false, error: 'unavailable' };
}

/** Adaptador HTTP real del backend DevTap. */
export class HttpAuth implements AuthPort {
  async signIn(email: string, password: string): Promise<AuthResult> {
    try {
      const response = await endpoints.login({ email, password });
      return { ok: true, session: toSession(response.user) };
    } catch (error) {
      return authFailure(error, { ok: false, error: 'unavailable' });
    }
  }

  async signUp(input: SignUpInput): Promise<AuthResult> {
    try {
      const response = await endpoints.register(input);
      return { ok: true, session: toSession(response.user) };
    } catch (error) {
      return authFailure(error, { ok: false, error: 'unavailable' });
    }
  }

  async continueAsGuest(): Promise<AuthResult> {
    return { ok: true, session: { kind: 'guest', displayName: 'Invitado' } };
  }

  async signOut(): Promise<boolean> {
    try {
      await endpoints.logout();
      return true;
    } catch {
      return false;
    }
  }

  async me(): Promise<AuthSession | null> {
    try {
      const response = await endpoints.me();
      return toSession(response.user);
    } catch {
      return null;
    }
  }

  async requestPasswordReset(email: string): Promise<AuthSimpleResult> {
    try {
      await endpoints.forgotPassword({ email });
      return { ok: true };
    } catch (error) {
      return simpleFailure(error);
    }
  }

  async resetPassword(token: string, password: string): Promise<AuthSimpleResult> {
    try {
      await endpoints.resetPassword({ token, password });
      return { ok: true };
    } catch (error) {
      return simpleFailure(error);
    }
  }
}
