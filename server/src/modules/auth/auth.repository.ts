import { randomUUID } from 'node:crypto';
import type { AppDatabase } from '../../infrastructure/database';

export interface UserRow {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SessionRow {
  id: string;
  user_id: string;
  token_hash: string;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
  revoked_at: string | null;
}

export interface PasswordResetRow {
  id: string;
  user_id: string;
  token_hash: string;
  created_at: string;
  expires_at: string;
  used_at: string | null;
}

export class AuthRepository {
  constructor(private readonly db: AppDatabase) {}

  createUser(username: string, email: string, passwordHash: string, now: string): UserRow {
    const user: UserRow = {
      id: randomUUID(), username, email, password_hash: passwordHash, email_verified_at: null, created_at: now, updated_at: now,
    };
    this.db.prepare('INSERT INTO users (id, username, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(user.id, user.username, user.email, user.password_hash, user.created_at, user.updated_at);
    return user;
  }

  findUserByEmail(email: string): UserRow | null {
    return (this.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined) ?? null;
  }

  findUserByUsername(username: string): UserRow | null {
    return (this.db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined) ?? null;
  }

  findUserById(id: string): UserRow | null {
    return (this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined) ?? null;
  }

  markEmailVerified(userId: string, now: string): void {
    this.db.prepare('UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?), updated_at = ? WHERE id = ?').run(now, now, userId);
  }

  updatePassword(userId: string, passwordHash: string, now: string): void {
    this.db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(passwordHash, now, userId);
  }

  createSession(userId: string, tokenHash: string, now: string, expiresAt: string): SessionRow {
    const session: SessionRow = {
      id: randomUUID(), user_id: userId, token_hash: tokenHash, created_at: now, last_seen_at: now, expires_at: expiresAt, revoked_at: null,
    };
    this.db.prepare('INSERT INTO sessions (id, user_id, token_hash, created_at, last_seen_at, expires_at, revoked_at) VALUES (?, ?, ?, ?, ?, ?, NULL)')
      .run(session.id, session.user_id, session.token_hash, session.created_at, session.last_seen_at, session.expires_at);
    return session;
  }

  findActiveSession(tokenHash: string, nowIso: string): SessionRow | null {
    return (this.db.prepare('SELECT * FROM sessions WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > ?')
      .get(tokenHash, nowIso) as SessionRow | undefined) ?? null;
  }

  touchSession(id: string, now: string): void {
    this.db.prepare('UPDATE sessions SET last_seen_at = ? WHERE id = ?').run(now, id);
  }

  revokeSession(id: string, now: string): void {
    this.db.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ?').run(now, id);
  }

  revokeUserSessions(userId: string, now: string): void {
    this.db.prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL').run(now, userId);
  }

  createPasswordReset(userId: string, tokenHash: string, now: string, expiresAt: string): void {
    this.db.prepare('INSERT INTO password_resets (id, user_id, token_hash, created_at, expires_at, used_at) VALUES (?, ?, ?, ?, ?, NULL)')
      .run(randomUUID(), userId, tokenHash, now, expiresAt);
  }

  findActivePasswordReset(tokenHash: string, nowIso: string): PasswordResetRow | null {
    return (this.db.prepare('SELECT * FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?')
      .get(tokenHash, nowIso) as PasswordResetRow | undefined) ?? null;
  }

  consumePasswordReset(id: string, now: string): boolean {
    return this.db.prepare('UPDATE password_resets SET used_at = ? WHERE id = ? AND used_at IS NULL').run(now, id).changes === 1;
  }
}
