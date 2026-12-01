import { buildApp } from './app';
import { loadEnv } from './config/env';
import { createDatabase } from './infrastructure/database';
import { createPasswordResetMailer } from './infrastructure/mailer';

const env = loadEnv();
const db = createDatabase(env.databasePath);
const app = await buildApp({ env, db, mailer: createPasswordResetMailer(env) });

try {
  await app.listen({ host: env.host, port: env.port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    void app.close().then(() => {
      db.close();
      process.exit(0);
    });
  });
}
