import { badRequest } from '../../shared/http-error';
import { saveEnvelopeSchema, type SaveEnvelopePayload } from './save.schemas';
import type { SaveRepository } from './save.repository';

export interface SaveCapabilities {
  includeProject: boolean;
}

function stripProject(envelope: SaveEnvelopePayload): SaveEnvelopePayload {
  const data = { ...envelope.data } as SaveEnvelopePayload['data'];
  delete data.project;
  return { ...envelope, data };
}

export type SaveWriteResult =
  | { status: 'saved'; envelope: SaveEnvelopePayload }
  | { status: 'conflict'; envelope: SaveEnvelopePayload };

/** Mantiene un único guardado nube por usuario y resuelve conflictos por savedAt. */
export class SaveService {
  constructor(private readonly repository: SaveRepository, private readonly now: () => Date = () => new Date()) {}

  get(userId: string, capabilities: SaveCapabilities = { includeProject: true }): SaveEnvelopePayload | null {
    const envelope = this.repository.findByUser(userId);
    if (!envelope) return null;
    const parsed = saveEnvelopeSchema.safeParse(envelope);
    if (!parsed.success) throw badRequest('El guardado almacenado no tiene un formato válido');
    if (capabilities.includeProject) return parsed.data;
    return stripProject(parsed.data);
  }

  put(userId: string, input: unknown, capabilities: SaveCapabilities = { includeProject: true }): SaveWriteResult {
    const parsed = saveEnvelopeSchema.safeParse(input);
    if (!parsed.success) throw badRequest('Guardado inválido');
    const incoming = parsed.data;
    if (incoming.ownerId !== userId) throw badRequest('El guardado pertenece a otra cuenta');
    if (Date.parse(incoming.savedAt) > this.now().getTime() + 5 * 60 * 1000) throw badRequest('savedAt no puede estar en el futuro');
    const currentRecord = this.repository.findRecordByUser(userId);
    const current = currentRecord ? this.get(userId) : null;
    if (current && Date.parse(incoming.savedAt) < Date.parse(current.savedAt)) {
      return { status: 'conflict', envelope: capabilities.includeProject ? current : stripProject(current) };
    }
    if (!capabilities.includeProject && current?.data.project && !incoming.data.project) {
      incoming.data.project = current.data.project;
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
    return { status: 'saved', envelope: capabilities.includeProject ? incoming : stripProject(incoming) };
  }
}
