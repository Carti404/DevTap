import type { FastifyReply, FastifyRequest } from 'fastify';
import type { PublicUser } from '../modules/auth/auth.schemas';
import type { AuthService } from '../modules/auth/auth.service';
import { SESSION_COOKIE, setSessionCookie } from '../modules/auth/session-cookie';

declare module 'fastify' {
  interface FastifyRequest {
    authUser?: PublicUser;
  }
}

/** Autenticación obligatoria para endpoints de cuenta; también rota la cookie cuando corresponde. */
export function requireSession(authService: AuthService, cookieSecure: boolean) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const validated = authService.validateSession(request.cookies[SESSION_COOKIE]);
    if (validated.rotatedToken) setSessionCookie(reply, validated.rotatedToken, validated.expiresAt, cookieSecure);
    request.authUser = validated.user;
  };
}
