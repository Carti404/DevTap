const appEnvironments = ['development', 'test', 'staging', 'production'] as const;

export type AppEnvironment = (typeof appEnvironments)[number];

const rawAppEnv = import.meta.env.VITE_APP_ENV ?? 'development';

if (!appEnvironments.includes(rawAppEnv as AppEnvironment)) {
  throw new Error(
    `VITE_APP_ENV inválido: "${rawAppEnv}". Valores permitidos: ${appEnvironments.join(', ')}`,
  );
}

const appEnv = rawAppEnv as AppEnvironment;

export const env = Object.freeze({
  appEnv,
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  isDevelopment: appEnv === 'development',
  isTest: appEnv === 'test',
  isProduction: appEnv === 'production',
});
