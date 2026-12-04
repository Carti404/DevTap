import { rateLimited } from './http-error';

const MAX_KEYS = 10_000;

/** Limitador en memoria por clave (correo/IP) con ventana deslizante y tope de claves. */
export class AttemptLimiter {
  private readonly attempts = new Map<string, number[]>();

  constructor(private readonly now: () => Date, private readonly maxWindowMs: number) {}

  consume(key: string, limit: number, windowMs: number): void {
    const now = this.now().getTime();
    const recent = (this.attempts.get(key) ?? []).filter((at) => now - at < windowMs);
    if (recent.length >= limit) {
      this.attempts.set(key, recent);
      throw rateLimited();
    }
    recent.push(now);
    if (!this.attempts.has(key) && this.attempts.size >= MAX_KEYS) {
      for (const [storedKey, timestamps] of this.attempts) {
        if (timestamps.every((at) => now - at >= this.maxWindowMs)) this.attempts.delete(storedKey);
      }
      if (this.attempts.size >= MAX_KEYS) throw rateLimited();
    }
    this.attempts.set(key, recent);
  }
}
