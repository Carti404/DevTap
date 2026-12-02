import { env } from '../../config/env';
import type { ApiErrorCode } from '../../contracts/errors/error-codes';

export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ApiErrorCode | 'network',
    message: string,
  ) {
    super(message);
  }
}

interface ApiSuccess<T> {
  ok: true;
  data: T;
}

interface ApiFailure {
  ok: false;
  error?: { code?: ApiErrorCode; message?: string };
}

/** Cliente HTTP mínimo: cookies HttpOnly, JSON validado por endpoints y sin tokens en localStorage. */
export async function apiRequest<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const base = env.apiBaseUrl.replace(/\/$/, '');
  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      method: init.method ?? 'GET',
      credentials: 'include',
      headers: init.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new ApiRequestError(0, 'network', 'Sin conexión');
  }

  if (response.status === 204) return null as T;
  const payload = await response.json().catch(() => null) as ApiSuccess<T> | ApiFailure | null;
  if (!response.ok || !payload || payload.ok !== true) {
    const failure = payload && 'error' in payload ? payload.error : undefined;
    throw new ApiRequestError(response.status, failure?.code ?? 'internal_error', failure?.message ?? 'Error de servidor');
  }
  return payload.data;
}
