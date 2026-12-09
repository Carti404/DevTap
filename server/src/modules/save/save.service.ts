import { badRequest } from '../../shared/http-error';
import { saveEnvelopeSchema, type SaveEnvelopePayload } from './save.schemas';
import type { SaveRepository } from './save.repository';

export type SaveWriteResult =
  | { status: 'saved'; envelope: SaveEnvelopePayload }
  | { status: 'conflict'; envelope: SaveEnvelopePayload };

/** Mantiene un único guardado nube por usuario y resuelve conflictos por savedAt. */
export class SaveService {
  constructor(private readonly repository: SaveRepository, private readonly now: () => Date = () => new Date()) {}

  get(userId: string): SaveEnvelopePayload | null {
    const envelope = this.repository.findByUser(userId);
    if (!envelope) return null;
    const parsed = saveEnvelopeSchema.safeParse(envelope);
    if (!parsed.success) throw badRequest('El guardado almacenado no tiene un formato válido');
    return parsed.data;
  }

  put(userId: string, input: unknown): SaveWriteResult {
    const parsed = saveEnvelopeSchema.safeParse(input);
    if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({ path: issue.path.join('.'), code: issue.code }));
    throw badRequest('Guardado inválido', details);
  }
    const incoming = parsed.data;
    if (incoming.ownerId !== userId) throw badRequest('El guardado pertenece a otra cuenta');
    if (Date.parse(incoming.savedAt) > this.now().getTime() + 5 * 60 * 1000) throw badRequest('savedAt no puede estar en el futuro');
    const currentRecord = this.repository.findRecordByUser(userId);
    const current = currentRecord ? this.get(userId) : null;
    if (current && Date.parse(incoming.savedAt) < Date.parse(current.savedAt)) {
      return { status: 'conflict', envelope: current };
    }
    if (current && currentRecord) {
      const previousMinutes = current.data.stats.offlineMinutes;
      const nextMinutes = incoming.data.stats.offlineMinutes;
      const elapsedSeconds = Math.max(0, (this.now().getTime() - Date.parse(currentRecord.serverUpdatedAt)) / 1000);
      if (nextMinutes > previousMinutes) {
        const maxMinutes = previousMinutes + Math.floor((elapsedSeconds + 5) / 60);
        incoming.data.stats.offlineMinutes = Math.min(nextMinutes, maxMinutes);
      }
    }
    this.repository.upsert(userId, incoming, this.now().toISOString());
    return { status: 'saved', envelope: incoming };
  }
}
