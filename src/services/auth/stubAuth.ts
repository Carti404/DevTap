import type { AuthPort, AuthResult } from './auth.types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Stub sin red: acepta cualquier credencial con forma válida y NO guarda contraseñas.
 * Sustituir por un adaptador HTTP contra el backend cuando exista (HTTPS, tokens fuera de localStorage).
 */
export class StubAuth implements AuthPort {
  async signIn(email: string): Promise<AuthResult> {
    await delay(450);
    return { ok: true, session: { kind: 'account', displayName: email.split('@')[0] ?? 'dev' } };
  }

  async signUp(input: { username: string }): Promise<AuthResult> {
    await delay(600);
    return { ok: true, session: { kind: 'account', displayName: input.username } };
  }

  async continueAsGuest(): Promise<AuthResult> {
    return { ok: true, session: { kind: 'guest', displayName: 'Invitado' } };
  }

  async signOut(): Promise<void> {
    await delay(150);
  }
}
