import { describe, expect, it } from 'vitest';
import { PROJECT_LAYER_REQUIRED_WORK, applyProjectWork, createInitialProject, projectProgressPercent, projectWorkForTap } from './project';

describe('project', () => {
  it('avanza frontend y lo completa al llegar al trabajo requerido', () => {
    const initial = createInitialProject();
    const partial = applyProjectWork(initial, 'frontend', 400);
    expect(partial.project.layers.frontend.progress).toBe(400);
    expect(partial.completed).toBe(false);

    const complete = applyProjectWork(partial.project, 'frontend', 700);
    expect(complete.project.layers.frontend.progress).toBe(PROJECT_LAYER_REQUIRED_WORK);
    expect(complete.project.layers.frontend.status).toBe('complete');
    expect(complete.completed).toBe(true);
  });

  it('no avanza capas bloqueadas ni inactivas', () => {
    const initial = createInitialProject();
    const result = applyProjectWork(initial, 'backend', 500);
    expect(result.project).toBe(initial);
  });

  it('calcula trabajo por tap y porcentaje visible', () => {
    expect(projectWorkForTap(1.4, 3)).toBe(4);
    expect(projectWorkForTap(0.2, 1)).toBe(1);
    expect(projectProgressPercent({ progress: 250, status: 'active' })).toBe(25);
  });
});
