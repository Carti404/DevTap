import { randomUUID } from 'node:crypto';
import type { AppDatabase } from '../../infrastructure/database';

export type EmailCodePurpose = 'verify' | 'reset';

export interface EmailCodeRow {
  id: string;
  user_id: string;
  purpose: EmailCodePurpose;
  code_hash: string;
  attempts: number;
  created_at: string;
  expires_at: string;
  used_at: string | null;
}

/** Persistencia de códigos OTP de un solo uso (solo se guarda el hash). */
export class EmailCodeRepository {
  constructor(private readonly db: AppDatabase) {}

  /** Invalida los códigos vigentes del mismo propósito y crea uno nuevo en una transacción. */
  replace(userId: string, purpose: EmailCodePurpose, codeHash: string, now: string, expiresAt: string): void {
    const tx = this.db.transaction(() => {
      this.db.prepare('UPDATE email_codes SET used_at = ? WHERE user_id = ? AND purpose = ? AND used_at IS NULL').run(now, userId, purpose);
      this.db.prepare('INSERT INTO email_codes (id, user_id, purpose, code_hash, attempts, created_at, expires_at, used_at) VALUES (?, ?, ?, ?, 0, ?, ?, NULL)')
        .run(randomUUID(), userId, purpose, codeHash, now, expiresAt);
    });
    tx();
  }

  findActive(userId: string, purpose: EmailCodePurpose, nowIso: string): EmailCodeRow | null {
    return (this.db.prepare(
      'SELECT * FROM email_codes WHERE user_id = ? AND purpose = ? AND used_at IS NULL AND expires_at > ? ORDER BY created_at DESC LIMIT 1',
    ).get(userId, purpose, nowIso) as EmailCodeRow | undefined) ?? null;
  }

  registerFailure(id: string): number {
    this.db.prepare('UPDATE email_codes SET attempts = attempts + 1 WHERE id = ?').run(id);
    return (this.db.prepare('SELECT attempts FROM email_codes WHERE id = ?').get(id) as { attempts: number }).attempts;
  }

  consume(id: string, now: string): boolean {
    return this.db.prepare('UPDATE email_codes SET used_at = ? WHERE id = ? AND used_at IS NULL').run(now, id).changes === 1;
  }

  lastIssuedAt(userId: string, purpose: EmailCodePurpose): string | null {
    const row = this.db.prepare('SELECT created_at FROM email_codes WHERE user_id = ? AND purpose = ? ORDER BY created_at DESC LIMIT 1')
      .get(userId, purpose) as { created_at: string } | undefined;
    return row?.created_at ?? null;
  }
}
