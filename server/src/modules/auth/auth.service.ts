import type { AuthMailer } from '../../infrastructure/mail/mail.types';
import { AttemptLimiter } from '../../shared/attempt-limiter';
import { conflict, unauthorized, badRequest, rateLimited } from '../../shared/http-error';
import { hashPassword, randomToken, sha256, verifyPassword } from '../../shared/passwords';
import type { EmailCodeService } from './email-code.service';
import type { LoginBody, PublicUser, RegisterBody } from './auth.schemas';
import type { AuthRepository, SessionRow, UserRow } from './auth.repository';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SESSION_ROTATE_AFTER_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 30 * 60 * 1000;
const LOGIN_LIMIT = { max: 12, windowMs: 60 * 1000 };
const RESET_LIMIT = { max: 5, windowMs: 5 * 60 * 1000 };
const CODE_LIMIT = { max: 10, windowMs: 10 * 60 * 1000 };
const INVALID_CODE = 'El código no es válido o ya venció';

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

export interface AuthServiceDeps {
  repository: AuthRepository;
  codes: EmailCodeService;
  mailer: AuthMailer;
  appBaseUrl: string;
  now?: () => Date;
  onMailError?: (error: unknown) => void;
}

export class AuthService {
  private readonly repository: AuthRepository;
  private readonly codes: EmailCodeService;
  private readonly mailer: AuthMailer;
  private readonly appBaseUrl: string;
  private readonly now: () => Date;
  private readonly onMailError: (error: unknown) => void;
  private readonly limiter: AttemptLimiter;

  constructor(deps: AuthServiceDeps) {
    this.repository = deps.repository;
    this.codes = deps.codes;
    this.mailer = deps.mailer;
    this.appBaseUrl = deps.appBaseUrl;
    this.now = deps.now ?? (() => new Date());
    this.onMailError = deps.onMailError ?? (() => undefined);
    this.limiter = new AttemptLimiter(this.now, Math.max(LOGIN_LIMIT.windowMs, RESET_LIMIT.windowMs, CODE_LIMIT.windowMs));
  }

  async register(input: RegisterBody): Promise<IssuedSession> {
    if (this.repository.findUserByEmail(input.email)) throw conflict('Ese correo ya tiene cuenta');
    if (this.repository.findUserByUsername(input.username)) throw conflict('Ese usuario ya existe');
    const passwordHash = await hashPassword(input.password);
    const user = this.repository.createUser(input.username, input.email, passwordHash, this.iso());
    await this.sendVerification(user);
    return this.issueSession(user);
  }

  async login(input: LoginBody): Promise<IssuedSession> {
    const user = this.repository.findUserByEmail(input.email);
    if (!user || !(await verifyPassword(input.password, user.password_hash))) {
      this.limiter.consume(`login:${input.email.toLowerCase()}`, LOGIN_LIMIT.max, LOGIN_LIMIT.windowMs);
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

  /** Confirma el correo con el OTP enviado al registrarse. */
  verifyEmail(email: string, code: string, ip: string): PublicUser {
    this.limiter.consume(`verify:${email.toLowerCase()}:${ip}`, CODE_LIMIT.max, CODE_LIMIT.windowMs);
    const user = this.repository.findUserByEmail(email);
    if (!user) throw badRequest(INVALID_CODE);
    if (user.email_verified_at) return publicUser(user);
    if (!this.codes.verify(user.id, 'verify', code)) throw badRequest(INVALID_CODE);
    this.repository.markEmailVerified(user.id, this.iso());
    return publicUser(this.repository.findUserById(user.id) ?? user);
  }

  /** Reenvía el código de verificación a la cuenta de la sesión actual. */
  async resendVerification(userId: string): Promise<void> {
    const user = this.repository.findUserById(userId);
    if (!user) throw unauthorized();
    if (user.email_verified_at) return;
    if (!this.codes.canResend(user.id, 'verify')) throw rateLimited('Espera unos segundos para pedir otro código');
    await this.sendVerification(user);
  }

  async requestPasswordReset(email: string, ip: string): Promise<void> {
    this.limiter.consume(`reset:${email.toLowerCase()}:${ip}`, RESET_LIMIT.max, RESET_LIMIT.windowMs);
    const user = this.repository.findUserByEmail(email);
    if (!user) return;
    const token = randomToken();
    this.repository.createPasswordReset(user.id, sha256(token), this.iso(), this.iso(RESET_TTL_MS));
    const code = this.codes.issue(user.id, 'reset');
    const resetUrl = `${this.appBaseUrl}/#/restablecer?token=${encodeURIComponent(token)}`;
    try {
      await this.mailer.sendPasswordReset(user.email, { username: user.username, code, resetUrl });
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
    this.applyNewPassword(reset.user_id, passwordHash);
  }

  /** Alternativa al enlace: correo + código OTP de 6 dígitos. */
  async resetPasswordWithCode(email: string, code: string, password: string, ip: string): Promise<void> {
    this.limiter.consume(`reset-code:${email.toLowerCase()}:${ip}`, CODE_LIMIT.max, CODE_LIMIT.windowMs);
    const user = this.repository.findUserByEmail(email);
    if (!user || !this.codes.verify(user.id, 'reset', code)) throw badRequest(INVALID_CODE);
    this.applyNewPassword(user.id, await hashPassword(password));
  }

  private applyNewPassword(userId: string, passwordHash: string): void {
    const now = this.iso();
    this.repository.updatePassword(userId, passwordHash, now);
    // Quien recibe el código demuestra control del correo.
    this.repository.markEmailVerified(userId, now);
    this.repository.revokeUserSessions(userId, now);
  }

  private async sendVerification(user: UserRow): Promise<void> {
    const code = this.codes.issue(user.id, 'verify');
    const verifyUrl = `${this.appBaseUrl}/#/verificar?email=${encodeURIComponent(user.email)}&code=${code}`;
    try {
      await this.mailer.sendVerification(user.email, { username: user.username, code, verifyUrl });
    } catch (error) {
      this.onMailError(error);
    }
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
  return { id: user.id, username: user.username, email: user.email, emailVerified: Boolean(user.email_verified_at) };
}
