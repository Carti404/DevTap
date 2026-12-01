/** Envelope versionado obligatorio para todo guardado (regla 02 §9). */
export interface SaveEnvelope<T> {
  version: number;
  savedAt: string;
  /** Presente solo en guardados de cuenta; el servidor lo compara con la sesión. */
  ownerId?: string;
  data: T;
}

export function wrap<T>(version: number, data: T, now: Date): SaveEnvelope<T> {
  return { version, savedAt: now.toISOString(), data };
}

export function isEnvelope(value: unknown): value is SaveEnvelope<unknown> {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return typeof v.version === 'number' && typeof v.savedAt === 'string' && 'data' in v;
}
