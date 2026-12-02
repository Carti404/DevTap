import type { GameSaveDto, SaveResponseDto, SaveWriteResponseDto } from '../../../contracts/dtos/save/game-save.dto';
import { apiRequest } from '../client';

export function getGameSave(): Promise<SaveResponseDto> {
  return apiRequest('/api/save');
}

export function putGameSave(envelope: GameSaveDto): Promise<SaveWriteResponseDto> {
  return apiRequest('/api/save', { method: 'PUT', body: envelope });
}

export function postGameSave(envelope: GameSaveDto): Promise<SaveWriteResponseDto> {
  return apiRequest('/api/save', { method: 'POST', body: envelope });
}
