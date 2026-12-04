import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app';
import { loadEnv } from '../src/config/env';
import { createDatabase } from '../src/infrastructure/database';
import type { AuthMailer } from '../src/infrastructure/mail/mail.types';
import { fakeMailer } from './helpers/fake-mailer';

const SNAPSHOT = {
  coins: '120', btc: '1', xp: '80', comboCount: 3, comboExpiresAt: 1000,
  upgradeLevels: { 'tap-power': 1, 'passive-income': 0, critical: 0, 'offline-time': 0, 'auto-script': 0 },
  nodes: { core: 'ok', dev: 'locked', qa: 'locked', staging: 'locked', prod: 'locked' },
  ownedKeys: ['code', 'braces', 'prompt'], equippedKeys: ['code', 'braces'],
  stats: { taps: 10, crits: 1, bugsFixed: 0, bestCombo: 3, round: 1, offlineMinutes: 0 },
  bug: null, nextBugAt: 2000,
};

function testEnv() {
  return loadEnv({
    NODE_ENV: 'test',
    DATABASE_PATH: ':memory:',
    COOKIE_SECURE: 'false',
    APP_BASE_URL: 'http://localhost:5173',
    WEB_DIST_DIR: 'server/test/fixtures/public',
  } as NodeJS.ProcessEnv);
}

async function makeApp(mailer: AuthMailer = fakeMailer().mailer) {
  return buildApp({ env: testEnv(), db: createDatabase(':memory:'), mailer });
}

async function register(app: Awaited<ReturnType<typeof makeApp>>, email = 'dev@example.com') {
  return app.inject({
    method: 'POST',
    url: '/api/auth/register',
    payload: { username: 'devuser', email, password: 'password123' },
  });
}

describe('backend auth y guardado', () => {
  it('registra, conserva sesión en cookie HttpOnly y guarda progreso por usuario', async () => {
    const app = await makeApp();
    const created = await register(app);
    expect(created.statusCode).toBe(201);
    const cookie = created.cookies.find((item) => item.name === 'devtap_session');
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.value).toBeTruthy();

    const me = await app.inject({ method: 'GET', url: '/api/auth/me', cookies: { devtap_session: cookie!.value } });
    expect(me.statusCode).toBe(200);
    expect(me.json().data.user.email).toBe('dev@example.com');

    const ownerId = created.json().data.user.id;
    const envelope = { version: 1, savedAt: new Date().toISOString(), ownerId, data: SNAPSHOT };
    const saved = await app.inject({ method: 'PUT', url: '/api/save', cookies: { devtap_session: cookie!.value }, payload: envelope });
    expect(saved.statusCode).toBe(200);
    const loaded = await app.inject({ method: 'GET', url: '/api/save', cookies: { devtap_session: cookie!.value } });
    expect(loaded.json().data.save.data.coins).toBe('120');
    await app.close();
  });

  it('oculta project a clientes v1 y lo conserva cuando sobrescriben el guardado', async () => {
    const app = await makeApp();
    const created = await register(app);
    const cookie = created.cookies.find((item) => item.name === 'devtap_session')!.value;
    const ownerId = created.json().data.user.id;
    const project = {
      activeLayer: 'frontend',
      layers: {
        frontend: { progress: 250, status: 'active' },
        backend: { progress: 0, status: 'locked' },
        database: { progress: 0, status: 'locked' },
        cicd: { progress: 0, status: 'locked' },
      },
    };
    const withProject = { version: 1, savedAt: new Date().toISOString(), ownerId, data: { ...SNAPSHOT, project } };
    await app.inject({ method: 'PUT', url: '/api/save?schema=2', cookies: { devtap_session: cookie }, payload: withProject });

    const legacyRead = await app.inject({ method: 'GET', url: '/api/save', cookies: { devtap_session: cookie } });
    expect(legacyRead.json().data.save.data.project).toBeUndefined();
    const modernRead = await app.inject({ method: 'GET', url: '/api/save?schema=2', cookies: { devtap_session: cookie } });
    expect(modernRead.json().data.save.data.project.layers.frontend.progress).toBe(250);

    const legacyWrite = { version: 1, savedAt: new Date().toISOString(), ownerId, data: { ...SNAPSHOT, coins: '150' } };
    await app.inject({ method: 'PUT', url: '/api/save', cookies: { devtap_session: cookie }, payload: legacyWrite });
    const reread = await app.inject({ method: 'GET', url: '/api/save?schema=2', cookies: { devtap_session: cookie } });
    expect(reread.json().data.save.data.coins).toBe('150');
    expect(reread.json().data.save.data.project.layers.frontend.progress).toBe(250);
    await app.close();
  });

  it('devuelve 400 genérico cuando el registro tiene datos inválidos', async () => {
    const app = await makeApp();
    const result = await app.inject({ method: 'POST', url: '/api/auth/register', payload: {} });
    expect(result.statusCode).toBe(400);
    expect(result.json().error.code).toBe('validation_failed');
    expect(result.body).not.toContain('username');
    await app.close();
  });

  it('rechaza credenciales inválidas y endpoints sin sesión', async () => {
    const app = await makeApp();
    await register(app);
    const login = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { email: 'dev@example.com', password: 'incorrecta' } });
    expect(login.statusCode).toBe(401);
    const save = await app.inject({ method: 'GET', url: '/api/save' });
    expect(save.statusCode).toBe(401);
    await app.close();
  });

  it('rechaza un guardado cuyo propietario no coincide con la sesión', async () => {
    const app = await makeApp();
    const created = await register(app);
    const cookie = created.cookies.find((item) => item.name === 'devtap_session')!.value;
    const envelope = {
      version: 1,
      savedAt: new Date().toISOString(),
      ownerId: '00000000-0000-4000-8000-000000000000',
      data: SNAPSHOT,
    };
    const result = await app.inject({ method: 'PUT', url: '/api/save', cookies: { devtap_session: cookie }, payload: envelope });
    expect(result.statusCode).toBe(400);
    await app.close();
  });

  it('resuelve conflicto de guardado conservando el savedAt más reciente', async () => {
    const app = await makeApp();
    const created = await register(app);
    const cookie = created.cookies.find((item) => item.name === 'devtap_session')!.value;
    const ownerId = created.json().data.user.id;
    const newer = { version: 1, savedAt: '2026-01-02T00:00:00.000Z', ownerId, data: { ...SNAPSHOT, coins: '200' } };
    const older = { version: 1, savedAt: '2026-01-01T00:00:00.000Z', ownerId, data: { ...SNAPSHOT, coins: '50' } };
    await app.inject({ method: 'PUT', url: '/api/save', cookies: { devtap_session: cookie }, payload: newer });
    const result = await app.inject({ method: 'PUT', url: '/api/save', cookies: { devtap_session: cookie }, payload: older });
    expect(result.json().data.status).toBe('conflict');
    expect(result.json().data.envelope.data.coins).toBe('200');
    await app.close();
  });

  it('rechaza una capa completa con progreso insuficiente', async () => {
    const app = await makeApp();
    const created = await register(app);
    const cookie = created.cookies.find((item) => item.name === 'devtap_session')!.value;
    const ownerId = created.json().data.user.id;
    const project = {
      activeLayer: 'frontend',
      layers: {
        frontend: { progress: 999, status: 'complete' },
        backend: { progress: 0, status: 'locked' },
        database: { progress: 0, status: 'locked' },
        cicd: { progress: 0, status: 'locked' },
      },
    };
    const envelope = { version: 1, savedAt: new Date().toISOString(), ownerId, data: { ...SNAPSHOT, project } };

    const result = await app.inject({ method: 'PUT', url: '/api/save?schema=2', cookies: { devtap_session: cookie }, payload: envelope });

    expect(result.statusCode).toBe(400);
    await app.close();
  });

  it('limita saltos de minutos offline imposibles sin descartar el guardado reciente', async () => {
    const app = await makeApp();
    const created = await register(app);
    const cookie = created.cookies.find((item) => item.name === 'devtap_session')!.value;
    const ownerId = created.json().data.user.id;
    const envelope = { version: 1, savedAt: new Date().toISOString(), ownerId, data: SNAPSHOT };
    await app.inject({ method: 'PUT', url: '/api/save', cookies: { devtap_session: cookie }, payload: envelope });

    const manipulated = {
      ...envelope,
      savedAt: new Date().toISOString(),
      data: { ...SNAPSHOT, stats: { ...SNAPSHOT.stats, offlineMinutes: 20 } },
    };
    const result = await app.inject({ method: 'PUT', url: '/api/save', cookies: { devtap_session: cookie }, payload: manipulated });
    expect(result.statusCode).toBe(200);
    expect(result.json().data.envelope.data.stats.offlineMinutes).toBe(0);
    await app.close();
  });

  it('rechaza savedAt demasiado futuro para limitar manipulación de conflictos', async () => {
    const app = await makeApp();
    const created = await register(app);
    const cookie = created.cookies.find((item) => item.name === 'devtap_session')!.value;
    const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const result = await app.inject({
      method: 'PUT',
      url: '/api/save',
      cookies: { devtap_session: cookie },
      payload: { version: 1, savedAt: future, ownerId: created.json().data.user.id, data: SNAPSHOT },
    });
    expect(result.statusCode).toBe(400);
    await app.close();
  });

  it('consume un enlace de recuperación una sola vez bajo solicitudes concurrentes', async () => {
    const fake = fakeMailer();
    const app = await makeApp(fake.mailer);
    await register(app);
    await app.inject({ method: 'POST', url: '/api/auth/forgot-password', payload: { email: 'dev@example.com' } });
    const token = new URL(fake.links()[0]).hash.split('token=')[1];
    const [first, second] = await Promise.all([
      app.inject({ method: 'POST', url: '/api/auth/reset-password', payload: { token, password: 'newpassword123' } }),
      app.inject({ method: 'POST', url: '/api/auth/reset-password', payload: { token, password: 'otherpassword123' } }),
    ]);
    expect([first.statusCode, second.statusCode].sort()).toEqual([200, 400]);
    await app.close();
  });

  it('restablece contraseña con token de un solo uso y revoca sesiones', async () => {
    const fake = fakeMailer();
    const app = await makeApp(fake.mailer);
    const created = await register(app);
    const oldCookie = created.cookies.find((item) => item.name === 'devtap_session')!.value;
    const forgot = await app.inject({ method: 'POST', url: '/api/auth/forgot-password', payload: { email: 'dev@example.com' } });
    expect(forgot.statusCode).toBe(202);
    expect(fake.links()).toHaveLength(1);
    const token = new URL(fake.links()[0]).hash.split('token=')[1];
    expect(token).toBeTruthy();

    const reset = await app.inject({ method: 'POST', url: '/api/auth/reset-password', payload: { token, password: 'newpassword123' } });
    expect(reset.statusCode).toBe(200);
    const reused = await app.inject({ method: 'POST', url: '/api/auth/reset-password', payload: { token, password: 'newpassword123' } });
    expect(reused.statusCode).toBe(400);
    const oldSession = await app.inject({ method: 'GET', url: '/api/auth/me', cookies: { devtap_session: oldCookie } });
    expect(oldSession.statusCode).toBe(401);
    const login = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { email: 'dev@example.com', password: 'newpassword123' } });
    expect(login.statusCode).toBe(200);
    await app.close();
  });
});
