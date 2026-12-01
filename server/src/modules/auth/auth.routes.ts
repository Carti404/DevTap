import type { FastifyInstance } from 'fastify';
import type { AuthController } from './auth.controller';

const AUTH_LIMIT = { max: 12, timeWindow: '1 minute' };
const RESET_LIMIT = { max: 5, timeWindow: '5 minutes' };

/** Endpoints de autenticación. Las sesiones viven solo en cookie HttpOnly. */
export function registerAuthRoutes(app: FastifyInstance, controller: AuthController): void {
  app.post('/api/auth/register', { config: { rateLimit: AUTH_LIMIT } }, controller.register);
  app.post('/api/auth/login', { config: { rateLimit: AUTH_LIMIT } }, controller.login);
  app.get('/api/auth/me', { config: { rateLimit: { max: 60, timeWindow: '1 minute' } } }, controller.me);
  app.post('/api/auth/logout', controller.logout);
  app.post('/api/auth/forgot-password', { config: { rateLimit: RESET_LIMIT } }, controller.forgotPassword);
  app.post('/api/auth/reset-password', { config: { rateLimit: RESET_LIMIT } }, controller.resetPassword);
}
