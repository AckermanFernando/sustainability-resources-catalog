import Fastify from 'fastify';
import cors from '@fastify/cors';

export async function buildApp(opts = {}){
    const app = Fastify({logger: opts.logger ?? false});
    await app.register(cors, {origin: true, methods: ['GET']});
    app.get('/api/v1/saude', async () => ({status: 'ok'}));

    return app
}