export interface ValidationIssueDetail {
  path: string;
  code: string;
}

export type ServerErrorCode = 'unauthenticated' | 'validation_failed' | 'conflict' | 'not_found' | 'rate_limited' | 'internal_error';

export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: ServerErrorCode,
    message: string,
    public readonly details?: ValidationIssueDetail[],
  ) {
    super(message);
  }
}

export function badRequest(message: string, details?: ValidationIssueDetail[]): HttpError {
  return new HttpError(400, 'validation_failed', message, details);
}

export function unauthorized(message = 'Sesión no válida'): HttpError {
  return new HttpError(401, 'unauthenticated', message);
}

export function conflict(message: string): HttpError {
  return new HttpError(409, 'conflict', message);
}

export function rateLimited(message = 'Demasiados intentos'): HttpError {
  return new HttpError(429, 'rate_limited', message);
}
