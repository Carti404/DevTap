import type { AppDatabase } from '../../infrastructure/database';
import type { SaveEnvelopePayload } from './save.schemas';

interface SaveRow {
  user_id: string;
  version: number;
  saved_at: string;
  payload: string;
  updated_at: string;
}

export interface StoredSaveRecord {
  envelope: SaveEnvelopePayload;
  serverUpdatedAt: string;
}

export class SaveRepository {
  constructor(private readonly db: AppDatabase) {}

  findByUser(userId: string): SaveEnvelopePayload | null {
    return this.findRecordByUser(userId)?.envelope ?? null;
  }

  findRecordByUser(userId: string): StoredSaveRecord | null {
    const row = this.db.prepare('SELECT * FROM game_saves WHERE user_id = ?').get(userId) as SaveRow | undefined;
    if (!row) return null;
    return {
      envelope: { version: row.version as 1, savedAt: row.saved_at, ownerId: userId, data: JSON.parse(row.payload) as SaveEnvelopePayload['data'] },
      serverUpdatedAt: row.updated_at,
    };
  }

  upsert(userId: string, envelope: SaveEnvelopePayload, now: string): void {
    this.db.prepare(`
      INSERT INTO game_saves (user_id, version, saved_at, payload, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        version = excluded.version,
        saved_at = excluded.saved_at,
        payload = excluded.payload,
        updated_at = excluded.updated_at
    `).run(userId, envelope.version, envelope.savedAt, JSON.stringify(envelope.data), now);
  }
}
