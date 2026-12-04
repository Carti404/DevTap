import type { GameSnapshot } from '../../store/game.types';
import { parseGameSaveWithMetadata, serializeGameSave } from '../api/mappers/game-save.mapper';
import { WebKeyValueStorage, type KeyValueStorage } from './key-value.storage';

const KEY = 'devtap.game-save';

/** Guardado local no sensible, usado principalmente por invitados. */
export class GameSaveRepository {
  constructor(private readonly storage: KeyValueStorage = new WebKeyValueStorage()) {}

  load(): { snapshot: GameSnapshot; savedAt: string } | null {
    const raw = this.storage.read(KEY);
    if (!raw) return null;
    try {
      return parseGameSaveWithMetadata(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  save(snapshot: GameSnapshot): boolean {
    return this.storage.write(KEY, JSON.stringify(serializeGameSave(snapshot)));
  }
}
