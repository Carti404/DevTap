import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { SaveController } from './save.controller';

const SAVE_LIMIT = { max: 30, timeWindow: '1 minute' };

/** Guardado nube por usuario autenticado. */
export function registerSaveRoutes(app: FastifyInstance, controller: SaveController, requireAuth: preHandlerHookHandler): void {
  app.get('/api/save', { preHandler: requireAuth, config: { rateLimit: SAVE_LIMIT } }, controller.get);
  app.put('/api/save', { preHandler: requireAuth, config: { rateLimit: SAVE_LIMIT } }, controller.put);
  app.post('/api/save', { preHandler: requireAuth, config: { rateLimit: SAVE_LIMIT } }, controller.put);
}
