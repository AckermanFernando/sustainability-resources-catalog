import Fastify from 'fastify';
import cors from '@fastify/cors';
import { registrarErros } from './erros.js';
import recursosRoutes from './routes/recursos.js'
import taxonomiasRoutes from './routes/taxonomias.js'

export async function buildApp(opts = {}){
    const app = Fastify({logger: opts.logger ?? false});
    
    registrarErros(app);    
    await app.register(cors, {origin: true, methods: ['GET']});
    await app.register(recursosRoutes, { prefix: '/api/v1' });
    await app.register(taxonomiasRoutes, { prefix: '/api/v1' });

    app.get('/api/v1/saude', async () => ({status: 'ok'}));

    return app
}
