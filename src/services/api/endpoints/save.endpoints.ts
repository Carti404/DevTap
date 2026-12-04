import type { GameSaveDto, SaveResponseDto, SaveWriteResponseDto } from '../../../contracts/dtos/save/game-save.dto';
import { apiRequest } from '../client';

export const SAVE_SCHEMA_VERSION = 2;

export function getGameSave(): Promise<SaveResponseDto> {
  return apiRequest(`/api/save?schema=${SAVE_SCHEMA_VERSION}`);
}

export function putGameSave(envelope: GameSaveDto): Promise<SaveWriteResponseDto> {
  return apiRequest(`/api/save?schema=${SAVE_SCHEMA_VERSION}`, { method: 'PUT', body: envelope });
}

export function postGameSave(envelope: GameSaveDto): Promise<SaveWriteResponseDto> {
  return apiRequest(`/api/save?schema=${SAVE_SCHEMA_VERSION}`, { method: 'POST', body: envelope });
}
