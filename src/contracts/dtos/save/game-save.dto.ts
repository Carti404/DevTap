import type { SaveEnvelope } from '../../../services/persistence/save-envelope';

export interface BugEncounterDto {
  hp: number;
  maxHp: number;
  expiresAt: number;
  variant?: 'mite' | 'beetle' | 'worm';
}

export interface ProjectLayerDto {
  progress: number;
  status: 'locked' | 'active' | 'complete';
}

export interface ProjectDto {
  activeLayer: 'frontend' | 'backend' | 'database' | 'cicd';
  layers: Record<'frontend' | 'backend' | 'database' | 'cicd', ProjectLayerDto>;
}

export interface GameSnapshotDto {
  coins: string;
  btc: string;
  xp: string;
  comboCount: number;
  comboExpiresAt: number;
  upgradeLevels: Record<string, number>;
  nodes: Record<string, string>;
  ownedKeys: string[];
  equippedKeys: [string, string];
  stats: {
    taps: number;
    crits: number;
    bugsFixed: number;
    bestCombo: number;
    round: number;
    offlineMinutes: number;
  };
  bug: BugEncounterDto | null;
  nextBugAt: number;
  project?: ProjectDto;
}

export type GameSaveDto = SaveEnvelope<GameSnapshotDto>;

export interface SaveResponseDto {
  save: GameSaveDto | null;
}

export interface SaveWriteResponseDto {
  status: 'saved' | 'conflict';
  envelope: GameSaveDto;
}
