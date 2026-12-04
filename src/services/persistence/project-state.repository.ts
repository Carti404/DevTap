import { z } from 'zod';
import { PROJECT_LAYER_REQUIRED_WORK, type ProjectState } from '../../core/project/project';
import { WebKeyValueStorage, type KeyValueStorage } from './key-value.storage';

const KEY = 'devtap.project-state';
const layerSchema = z.object({
  progress: z.number().int().min(0).max(PROJECT_LAYER_REQUIRED_WORK),
  status: z.enum(['locked', 'active', 'complete']),
}).strict().refine((layer) => {
  if (layer.status === 'complete') return layer.progress === PROJECT_LAYER_REQUIRED_WORK;
  if (layer.status === 'active') return layer.progress < PROJECT_LAYER_REQUIRED_WORK;
  return layer.progress === 0;
});
const projectSchema = z.object({
  activeLayer: z.enum(['frontend', 'backend', 'database', 'cicd']),
  layers: z.object({
    frontend: layerSchema,
    backend: layerSchema,
    database: layerSchema,
    cicd: layerSchema,
  }).strict(),
}).strict();
const projectStateSchema = z.object({
  version: z.literal(1),
  savedAt: z.string(),
  data: projectSchema,
}).strict();

/** Proyecto local separado: clientes v1 pueden seguir leyendo el guardado base sin rechazarlo. */
export class ProjectStateRepository {
  constructor(private readonly storage: KeyValueStorage = new WebKeyValueStorage()) {}

  load(ownerKey: string): ProjectState | null {
    const raw = this.storage.read(`${KEY}:${ownerKey}`);
    if (!raw) return null;
    try {
      const parsed = projectStateSchema.safeParse(JSON.parse(raw));
      if (!parsed.success) return null;
      return {
        activeLayer: parsed.data.data.activeLayer,
        layers: {
          frontend: { ...parsed.data.data.layers.frontend },
          backend: { ...parsed.data.data.layers.backend },
          database: { ...parsed.data.data.layers.database },
          cicd: { ...parsed.data.data.layers.cicd },
        },
      };
    } catch {
      return null;
    }
  }

  save(ownerKey: string, state: ProjectState): boolean {
    return this.storage.write(`${KEY}:${ownerKey}`, JSON.stringify({ version: 1, savedAt: new Date().toISOString(), data: state }));
  }
}
