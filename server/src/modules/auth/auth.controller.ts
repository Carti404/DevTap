import type { FastifyReply, FastifyRequest } from 'fastify';
import type { AuthService } from './auth.service';
import {
  forgotPasswordBodySchema,
  loginBodySchema,
  parseBody,
  registerBodySchema,
  resetPasswordBodySchema,
  resetPasswordWithCodeBodySchema,
  verifyEmailBodySchema,
} from './auth.schemas';
import { SESSION_COOKIE, clearSessionCookie, setSessionCookie } from './session-cookie';

export class AuthController {
  constructor(private readonly service: AuthService, private readonly cookieSecure: boolean) {}

  register = async (request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> => {
    const body = parseBody(registerBodySchema, request.body);
    const session = await this.service.register(body);
    setSessionCookie(reply, session.token, session.expiresAt, this.cookieSecure);
    return reply.code(201).send({ ok: true, data: { user: session.user } });
  };

  login = async (request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> => {
    const body = parseBody(loginBodySchema, request.body);
    const session = await this.service.login(body);
    setSessionCookie(reply, session.token, session.expiresAt, this.cookieSecure);
    return reply.send({ ok: true, data: { user: session.user } });
  };

  me = async (request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> => {
    const validated = this.service.validateSession(request.cookies[SESSION_COOKIE]);
    if (validated.rotatedToken) setSessionCookie(reply, validated.rotatedToken, validated.expiresAt, this.cookieSecure);
    return reply.send({ ok: true, data: { user: validated.user } });
  };

  logout = async (request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> => {
    this.service.logout(request.cookies[SESSION_COOKIE]);
    clearSessionCookie(reply, this.cookieSecure);
    return reply.code(204).send();
  };

  forgotPassword = async (request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> => {
    const body = parseBody(forgotPasswordBodySchema, request.body);
    await this.service.requestPasswordReset(body.email, request.ip);
    return reply.code(202).send({ ok: true, data: { accepted: true } });
  };

  resetPassword = async (request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> => {
    const raw = request.body as Record<string, unknown> | null;
    if (raw && typeof raw === 'object' && 'code' in raw) {
      const body = parseBody(resetPasswordWithCodeBodySchema, raw);
      await this.service.resetPasswordWithCode(body.email, body.code, body.password, request.ip);
    } else {
      const body = parseBody(resetPasswordBodySchema, raw);
      await this.service.resetPassword(body.token, body.password);
    }
    return reply.send({ ok: true, data: { reset: true } });
  };

  verifyEmail = async (request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> => {
    const body = parseBody(verifyEmailBodySchema, request.body);
    const user = this.service.verifyEmail(body.email, body.code, request.ip);
    return reply.send({ ok: true, data: { user } });
  };

  resendVerification = async (request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> => {
    const validated = this.service.validateSession(request.cookies[SESSION_COOKIE]);
    await this.service.resendVerification(validated.user.id);
    return reply.code(202).send({ ok: true, data: { accepted: true } });
  };
}
