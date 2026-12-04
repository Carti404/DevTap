import type { FastifyReply, FastifyRequest } from 'fastify';
import { unauthorized } from '../../shared/http-error';
import type { SaveService } from './save.service';

// schema=2 habilita campos aditivos sin romper clientes estrictos v1.
function capabilities(request: FastifyRequest): { includeProject: boolean } {
  const schema = Number((request.query as { schema?: string }).schema ?? 0);
  return { includeProject: schema >= 2 };
}

export class SaveController {
  constructor(private readonly service: SaveService) {}

  get = async (request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> => {
    const user = request.authUser;
    if (!user) throw unauthorized();
    return reply.send({ ok: true, data: { save: this.service.get(user.id, capabilities(request)) } });
  };

  put = async (request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> => {
    const user = request.authUser;
    if (!user) throw unauthorized();
    const result = this.service.put(user.id, request.body, capabilities(request));
    return reply.send({ ok: true, data: result });
  };
}
