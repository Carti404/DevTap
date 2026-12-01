import { Capacitor } from '@capacitor/core';
const appEnvironments = ['development', 'test', 'staging', 'production'] as const;

export type AppEnvironment = (typeof appEnvironments)[number];

const rawAppEnv = import.meta.env.VITE_APP_ENV ?? 'development';

if (!appEnvironments.includes(rawAppEnv as AppEnvironment)) {
  throw new Error(
    `VITE_APP_ENV inválido: "${rawAppEnv}". Valores permitidos: ${appEnvironments.join(', ')}`,
  );
}

const appEnv = rawAppEnv as AppEnvironment;
const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL;
// En nativo no existe un origen API same-origin; se puede sobrescribir con VITE_API_BASE_URL por entorno.
const apiBaseUrl = configuredApiBaseUrl ?? (Capacitor.isNativePlatform() ? 'https://devtap.tech-service.com.mx' : '');

export const env = Object.freeze({
  appEnv,
  apiBaseUrl,
  isDevelopment: appEnv === 'development',
  isTest: appEnv === 'test',
  isProduction: appEnv === 'production',
});
