import type { GameSnapshot } from '../../store/game.types';
import { ProjectStateRepository } from './project-state.repository';
import { parseGameSaveWithMetadata, serializeGameSave } from '../api/mappers/game-save.mapper';
import { WebKeyValueStorage, type KeyValueStorage } from './key-value.storage';

const KEY = 'devtap.game-save';

/** Guardado local no sensible, usado principalmente por invitados. */
export class GameSaveRepository {
  constructor(private readonly storage: KeyValueStorage = new WebKeyValueStorage()) {}

  load(ownerKey = 'guest'): { snapshot: GameSnapshot; savedAt: string } | null {
    const raw = this.storage.read(KEY);
    if (!raw) return null;
    try {
      const value = JSON.parse(raw) as { data?: Record<string, unknown> };
      const hasEmbeddedProject = Boolean(value.data && 'project' in value.data);
      const parsed = parseGameSaveWithMetadata(value);
      if (!parsed) return null;
      const projects = new ProjectStateRepository(this.storage);
      if (hasEmbeddedProject) {
        const migrated = { ...value, data: { ...value.data } };
        delete migrated.data.project;
        projects.save(ownerKey, parsed.snapshot.project);
        this.storage.write(KEY, JSON.stringify(migrated));
        return parsed;
      }
      const project = projects.load(ownerKey);
      return project ? { ...parsed, snapshot: { ...parsed.snapshot, project } } : parsed;
    } catch {
      return null;
    }
  }

  save(snapshot: GameSnapshot, ownerKey = 'guest'): boolean {
    const envelope = serializeGameSave(snapshot);
    delete envelope.data.project;
    const saved = this.storage.write(KEY, JSON.stringify(envelope));
    return saved && new ProjectStateRepository(this.storage).save(ownerKey, snapshot.project);
  }
}
