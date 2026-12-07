import { listar } from '../db/recursos.js';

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
}