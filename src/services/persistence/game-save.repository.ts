import type { GameSnapshot } from '../../store/game.types';
import { parseGameSaveWithMetadata, serializeGameSave } from '../api/mappers/game-save.mapper';
import { WebKeyValueStorage, type KeyValueStorage } from './key-value.storage';

const KEY = 'devtap.game-save';

function storageKey(ownerKey?: string): string {
  return ownerKey ? `${KEY}:${ownerKey}` : KEY;
}

/** Guardado local no sensible: invitados usan la clave base y cuentas una clave por usuario. */
export class GameSaveRepository {
  constructor(private readonly storage: KeyValueStorage = new WebKeyValueStorage()) {}

  load(ownerKey?: string): { snapshot: GameSnapshot; savedAt: string } | null {
    const raw = this.storage.read(storageKey(ownerKey));
    if (!raw) return null;
    try {
      return parseGameSaveWithMetadata(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  save(snapshot: GameSnapshot, ownerKey?: string, savedAt = new Date()): boolean {
    return this.storage.write(storageKey(ownerKey), JSON.stringify(serializeGameSave(snapshot, savedAt)));
  }
}
