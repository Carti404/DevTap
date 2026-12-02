import type { FastifyReply, FastifyRequest } from 'fastify';
import { unauthorized } from '../../shared/http-error';
import type { SaveService } from './save.service';

export class SaveController {
  constructor(private readonly service: SaveService) {}

  get = async (request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> => {
    const user = request.authUser;
    if (!user) throw unauthorized();
    return reply.send({ ok: true, data: { save: this.service.get(user.id) } });
  };

  put = async (request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> => {
    const user = request.authUser;
    if (!user) throw unauthorized();
    const result = this.service.put(user.id, request.body);
    return reply.send({ ok: true, data: result });
  };
}
