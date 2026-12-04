import { randomInt, timingSafeEqual } from 'node:crypto';
import { sha256 } from '../../shared/passwords';
import type { EmailCodePurpose, EmailCodeRepository } from './email-code.repository';

export const CODE_TTL_MS = 30 * 60 * 1000;
export const MAX_CODE_ATTEMPTS = 5;
export const RESEND_COOLDOWN_MS = 45 * 1000;

function hashCode(userId: string, purpose: EmailCodePurpose, code: string): string {
  return sha256(`${purpose}:${userId}:${code}`);
}

/** Emite y valida códigos OTP de 6 dígitos con vencimiento, intentos limitados y uso único. */
export class EmailCodeService {
  constructor(private readonly repository: EmailCodeRepository, private readonly now: () => Date) {}

  issue(userId: string, purpose: EmailCodePurpose): string {
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const now = this.now();
    this.repository.replace(userId, purpose, hashCode(userId, purpose, code), now.toISOString(), new Date(now.getTime() + CODE_TTL_MS).toISOString());
    return code;
  }

  /** Devuelve true y consume el código si es correcto; cada fallo cuenta y al quinto se invalida. */
  verify(userId: string, purpose: EmailCodePurpose, code: string): boolean {
    const nowIso = this.now().toISOString();
    const row = this.repository.findActive(userId, purpose, nowIso);
    if (!row) return false;
    const expected = Buffer.from(row.code_hash, 'hex');
    const received = Buffer.from(hashCode(userId, purpose, code), 'hex');
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
      if (this.repository.registerFailure(row.id) >= MAX_CODE_ATTEMPTS) this.repository.consume(row.id, nowIso);
      return false;
    }
    return this.repository.consume(row.id, nowIso);
  }

  /** Evita reenvíos en ráfaga del mismo código. */
  canResend(userId: string, purpose: EmailCodePurpose): boolean {
    const last = this.repository.lastIssuedAt(userId, purpose);
    return !last || this.now().getTime() - Date.parse(last) >= RESEND_COOLDOWN_MS;
  }
}
