import { listar, buscarPorId } from '../db/recursos.js';

const listaSchema = {
  querystring: {
    type: 'object',
    properties: {
      tema:       { type: 'string', minLength: 1, maxLength: 80 },
      formato:    { type: 'string', minLength: 1, maxLength: 80 },
      pagina:     { type: 'integer', minimum: 1, default: 1 },
      por_pagina: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
    },
  },
};

const detalheSchema = {
  params: {
    type: 'object',
    properties: { id: { type: 'integer', minimum: 1 } },
    required: ['id'],
  },
};

export default async function recursosRoutes(app) {
  app.get('/recursos', { schema: listaSchema }, async (req) => {
    const { tema, formato, pagina, por_pagina } = req.query;
    const { dados, total } = listar({ tema, formato, pagina, porPagina: por_pagina });

    return {
      dados,
      meta: {
        total,
        pagina,
        por_pagina,
        total_paginas: Math.ceil(total / por_pagina),
      },
    };
  });
  
  app.get('/recursos/:id', { schema: detalheSchema }, async (req, reply) => {
    const recurso = buscarPorId(req.params.id);
  
    if (!recurso) {
      return reply.code(404).send({
        erro: 'nao_encontrado',
        mensagem: `Recurso ${req.params.id} não encontrado.`,
      });
    }
  
    return { dados: recurso };
  });
}

