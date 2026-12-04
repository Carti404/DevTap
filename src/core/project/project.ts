export const PROJECT_LAYER_REQUIRED_WORK = 1000;
export type ProjectLayerId = 'frontend' | 'backend' | 'database' | 'cicd';
export type ProjectLayerStatus = 'locked' | 'active' | 'complete';

export interface ProjectLayerState {
  progress: number;
  status: ProjectLayerStatus;
}

export interface ProjectState {
  activeLayer: ProjectLayerId;
  layers: Record<ProjectLayerId, ProjectLayerState>;
}

export function createInitialProject(): ProjectState {
  return {
    activeLayer: 'frontend',
    layers: {
      frontend: { progress: 0, status: 'active' },
      backend: { progress: 0, status: 'locked' },
      database: { progress: 0, status: 'locked' },
      cicd: { progress: 0, status: 'locked' },
    },
  };
}

export function projectWorkForTap(tapPower: number, comboMultiplier: number): number {
  return Math.max(1, Math.floor(tapPower * Math.max(1, comboMultiplier)));
}

export function projectProgressPercent(layer: ProjectLayerState): number {
  return Math.min(100, Math.floor((layer.progress / PROJECT_LAYER_REQUIRED_WORK) * 100));
}

export function applyProjectWork(project: ProjectState, layerId: ProjectLayerId, work: number): { project: ProjectState; completed: boolean } {
  const layer = project.layers[layerId];
  if (project.activeLayer !== layerId || layer.status !== 'active') return { project, completed: false };
  const progress = Math.min(PROJECT_LAYER_REQUIRED_WORK, layer.progress + Math.max(0, Math.floor(work)));
  const completed = progress >= PROJECT_LAYER_REQUIRED_WORK;
  return {
    project: {
      ...project,
      layers: {
        ...project.layers,
        [layerId]: { progress, status: completed ? 'complete' : 'active' },
      },
    },
    completed,
  };
}
