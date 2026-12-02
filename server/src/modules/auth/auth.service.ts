import type { PasswordResetMailer } from '../../infrastructure/mailer';
import { conflict, unauthorized, badRequest, rateLimited } from '../../shared/http-error';
import { hashPassword, randomToken, sha256, verifyPassword } from '../../shared/passwords';
import type { LoginBody, PublicUser, RegisterBody } from './auth.schemas';
import type { AuthRepository, SessionRow, UserRow } from './auth.repository';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SESSION_ROTATE_AFTER_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 30 * 60 * 1000;
const LOGIN_ATTEMPT_LIMIT = 12;
const LOGIN_ATTEMPT_WINDOW_MS = 60 * 1000;
const RESET_ATTEMPT_LIMIT = 5;
const RESET_ATTEMPT_WINDOW_MS = 5 * 60 * 1000;
const MAX_ATTEMPT_KEYS = 10_000;

export interface IssuedSession {
  token: string;
  user: PublicUser;
  expiresAt: Date;
}

export interface ValidatedSession {
  user: PublicUser;
  session: SessionRow;
  rotatedToken: string | null;
  expiresAt: Date;
}

export class AuthService {
  private readonly attempts = new Map<string, number[]>();

  constructor(
    private readonly repository: AuthRepository,
    private readonly mailer: PasswordResetMailer,
    private readonly appBaseUrl: string,
    private readonly now: () => Date = () => new Date(),
    private readonly onMailError: (error: unknown) => void = () => undefined,
  ) {}

  async register(input: RegisterBody): Promise<IssuedSession> {
    if (this.repository.findUserByEmail(input.email)) throw conflict('Ese correo ya tiene cuenta');
    if (this.repository.findUserByUsername(input.username)) throw conflict('Ese usuario ya existe');
    const passwordHash = await hashPassword(input.password);
    const user = this.repository.createUser(input.username, input.email, passwordHash, this.iso());
    return this.issueSession(user);
  }

  async login(input: LoginBody): Promise<IssuedSession> {
    const user = this.repository.findUserByEmail(input.email);
    if (!user || !(await verifyPassword(input.password, user.password_hash))) {
      this.consumeAttempt(`login:${input.email.toLowerCase()}`, LOGIN_ATTEMPT_LIMIT, LOGIN_ATTEMPT_WINDOW_MS);
      throw unauthorized('Correo o contraseña incorrectos');
    }
    const current = this.repository.findUserById(user.id);
    if (!current || current.password_hash !== user.password_hash) throw unauthorized('Correo o contraseña incorrectos');
    return this.issueSession(current);
  }

  validateSession(token: string | undefined): ValidatedSession {
    if (!token) throw unauthorized();
    const now = this.now();
    const session = this.repository.findActiveSession(sha256(token), now.toISOString());
    if (!session) throw unauthorized();
    const row = this.repository.findUserById(session.user_id);
    if (!row) throw unauthorized();

    const lastSeen = Date.parse(session.last_seen_at);
    let rotatedToken: string | null = null;
    let expiresAt = new Date(Date.parse(session.expires_at));
    if (now.getTime() - lastSeen >= SESSION_ROTATE_AFTER_MS) {
      rotatedToken = randomToken();
      const replacement = this.repository.createSession(row.id, sha256(rotatedToken), now.toISOString(), this.iso(SESSION_TTL_MS));
      this.repository.revokeSession(session.id, now.toISOString());
      expiresAt = new Date(Date.parse(replacement.expires_at));
    } else {
      this.repository.touchSession(session.id, now.toISOString());
    }
    return { user: publicUser(row), session, rotatedToken, expiresAt };
  }

  logout(token: string | undefined): void {
    if (!token) return;
    const session = this.repository.findActiveSession(sha256(token), this.iso());
    if (session) this.repository.revokeSession(session.id, this.iso());
  }

  async requestPasswordReset(email: string, ip: string): Promise<void> {
    this.consumeAttempt(`reset:${email.toLowerCase()}:${ip}`, RESET_ATTEMPT_LIMIT, RESET_ATTEMPT_WINDOW_MS);
    const user = this.repository.findUserByEmail(email);
    if (!user) return;
    const token = randomToken();
    this.repository.createPasswordReset(user.id, sha256(token), this.iso(), this.iso(RESET_TTL_MS));
    const resetUrl = `${this.appBaseUrl}/#/restablecer?token=${encodeURIComponent(token)}`;
    try {
      await this.mailer.sendPasswordReset(user.email, resetUrl);
    } catch (error) {
      // La respuesta HTTP debe permanecer genérica para no filtrar si el correo existe.
      this.onMailError(error);
    }
  }

  async resetPassword(token: string, password: string): Promise<void> {
    const reset = this.repository.findActivePasswordReset(sha256(token), this.iso());
    if (!reset) throw badRequest('El enlace venció o ya fue usado');
    const passwordHash = await hashPassword(password);
    if (!this.repository.consumePasswordReset(reset.id, this.iso())) throw badRequest('El enlace venció o ya fue usado');
    this.repository.updatePassword(reset.user_id, passwordHash, this.iso());
    this.repository.revokeUserSessions(reset.user_id, this.iso());
  }

  private consumeAttempt(key: string, limit: number, windowMs: number): void {
    const now = this.now().getTime();
    const recent = (this.attempts.get(key) ?? []).filter((at) => now - at < windowMs);
    if (recent.length >= limit) {
      this.attempts.set(key, recent);
      throw rateLimited();
    }
    recent.push(now);
    if (!this.attempts.has(key) && this.attempts.size >= MAX_ATTEMPT_KEYS) {
      for (const [storedKey, timestamps] of this.attempts) {
        if (timestamps.every((at) => now - at >= Math.max(LOGIN_ATTEMPT_WINDOW_MS, RESET_ATTEMPT_WINDOW_MS))) this.attempts.delete(storedKey);
      }
      if (this.attempts.size >= MAX_ATTEMPT_KEYS) throw rateLimited();
    }
    this.attempts.set(key, recent);
  }

  private async issueSession(user: UserRow): Promise<IssuedSession> {
    const token = randomToken();
    const expiresAt = this.iso(SESSION_TTL_MS);
    this.repository.createSession(user.id, sha256(token), this.iso(), expiresAt);
    return { token, user: publicUser(user), expiresAt: new Date(Date.parse(expiresAt)) };
  }

  private iso(offsetMs = 0): string {
    return new Date(this.now().getTime() + offsetMs).toISOString();
  }
}

function publicUser(user: UserRow): PublicUser {
  return { id: user.id, username: user.username, email: user.email };
}
