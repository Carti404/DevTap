import path from 'node:path';

export interface ServerEnv {
  host: string;
  port: number;
  nodeEnv: string;
  databasePath: string;
  webDistDir: string;
  appBaseUrl: string;
  cookieSecure: boolean;
  corsOrigins: string[];
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    tlsServername: string;
    user: string;
    pass: string;
    fromName: string;
    fromEmail: string;
  } | null;
}

function bool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
}

function int(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/** Configuración privada del servidor. Los secretos llegan solo por variables de entorno. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): ServerEnv {
  const nodeEnv = source.NODE_ENV ?? 'development';
  const smtpHost = source.SMTP_HOST ?? '';
  const smtpUser = source.SMTP_USER ?? '';
  const smtpPass = source.SMTP_PASS ?? '';
  const smtpFromEmail = source.SMTP_FROM_EMAIL ?? smtpUser;
  const cors = (source.CORS_ORIGINS ?? '').split(',').map((origin) => origin.trim()).filter(Boolean);

  return {
    host: source.HOST ?? '0.0.0.0',
    port: int(source.PORT, 3001),
    nodeEnv,
    databasePath: source.DATABASE_PATH ?? path.resolve('server/data/devtap.sqlite'),
    webDistDir: source.WEB_DIST_DIR ?? path.resolve('dist'),
    appBaseUrl: (source.APP_BASE_URL ?? 'http://localhost:5173').replace(/\/$/, ''),
    cookieSecure: bool(source.COOKIE_SECURE, nodeEnv === 'production'),
    corsOrigins: cors,
    smtp: smtpHost && smtpUser && smtpPass && smtpFromEmail
      ? {
          host: smtpHost,
          port: int(source.SMTP_PORT, 465),
          secure: bool(source.SMTP_SECURE, true),
          tlsServername: source.SMTP_TLS_SERVERNAME ?? smtpHost,
          user: smtpUser,
          pass: smtpPass,
          fromName: source.SMTP_FROM_NAME ?? 'DevTap',
          fromEmail: smtpFromEmail,
        }
      : null,
  };
}
