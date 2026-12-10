import fs from 'node:fs';
import path from 'node:path';
import fastifyCookie from '@fastify/cookie';
import fastifyCors from '@fastify/cors';
import fastifyRateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import Fastify, { type FastifyInstance } from 'fastify';
import { ZodError } from 'zod';
import type { ServerEnv } from './config/env';
import type { AppDatabase } from './infrastructure/database';
import type { AuthMailer } from './infrastructure/mail/mail.types';
import { AuthController } from './modules/auth/auth.controller';
import { AuthRepository } from './modules/auth/auth.repository';
import { registerAuthRoutes } from './modules/auth/auth.routes';
import { AuthService } from './modules/auth/auth.service';
import { EmailCodeRepository } from './modules/auth/email-code.repository';
import { EmailCodeService } from './modules/auth/email-code.service';
import { SaveController } from './modules/save/save.controller';
import { SaveRepository } from './modules/save/save.repository';
import { registerSaveRoutes } from './modules/save/save.routes';
import { SaveService } from './modules/save/save.service';
import { HttpError } from './shared/http-error';
import { requireSession } from './shared/require-session';

export interface AppDependencies {
  env: ServerEnv;
  db: AppDatabase;
  mailer: AuthMailer;
}

export async function buildApp({ env, db, mailer }: AppDependencies): Promise<FastifyInstance> {
  const app = Fastify({ logger: env.nodeEnv !== 'test', bodyLimit: 64 * 1024, trustProxy: true });
  await app.register(fastifyCookie);
  await app.register(fastifyRateLimit, {
    global: true,
    max: 120,
    timeWindow: '1 minute',
    allowList: (request) => !request.url.startsWith('/api/'),
  });
  await app.register(fastifyCors, {
    credentials: true,
    origin: env.corsOrigins.length ? env.corsOrigins : false,
  });

  const authRepository = new AuthRepository(db);
  const now = () => new Date();
  const authService = new AuthService({
    repository: authRepository,
    codes: new EmailCodeService(new EmailCodeRepository(db), now),
    mailer,
    appBaseUrl: env.appBaseUrl,
    now,
    // Nunca se registra el código ni el enlace: solo el error de transporte.
    onMailError: (error) => app.log.error({ err: error }, 'No se pudo enviar un correo de autenticación'),
  });
  const authController = new AuthController(authService, env.cookieSecure);
  const saveController = new SaveController(new SaveService(new SaveRepository(db)));

  app.setErrorHandler((error, request, reply) => {
    const requestId = request.id;
    if (error instanceof HttpError) {
      if (error.code === 'validation_failed' && error.details) {
        request.log.warn({ requestId, validation: error.details }, 'Solicitud rechazada por validación');
      }
      return reply.code(error.statusCode).send({ ok: false, error: { code: error.code, message: error.message, requestId } });
    }
    if (error instanceof ZodError) {
      return reply.code(400).send({ ok: false, error: { code: 'validation_failed', message: 'Datos inválidos', requestId } });
    }
    if ((error as { statusCode?: number }).statusCode === 429) {
      return reply.code(429).send({ ok: false, error: { code: 'rate_limited', message: 'Demasiados intentos', requestId } });
    }
    app.log.error({ err: error, requestId }, 'Error interno');
    return reply.code(500).send({ ok: false, error: { code: 'internal_error', message: 'Error interno', requestId } });
  });

  app.get('/api/health', async () => ({ ok: true, data: { status: 'up' } }));
  registerAuthRoutes(app, authController);
  registerSaveRoutes(app, saveController, requireSession(authService, env.cookieSecure));

  if (fs.existsSync(path.join(env.webDistDir, 'index.html'))) {
    await app.register(fastifyStatic, { root: path.resolve(env.webDistDir), prefix: '/', wildcard: false });
  }

  return app;
}
