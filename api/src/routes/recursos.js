import { listar, buscarPorId, buscar } from "../db/recursos.js";
import {
  recursoSchema,
  metaSchema,
  metaBuscaSchema,
  erroSchema,
} from "../schemas.js";

const paginacao = {
  pagina: {
    type: "integer",
    minimum: 1,
    default: 1,
    description: "Número da página, começando em 1.",
  },
  por_pagina: {
    type: "integer",
    minimum: 1,
    maximum: 50,
    default: 10,
    description: "Itens por página (máximo 50).",
  },
};

const filtros = {
  tema: {
    type: "string",
    minLength: 1,
    maxLength: 80,
    description: "Slug do tema, por exemplo `energia`.",
  },
  formato: {
    type: "string",
    minLength: 1,
    maxLength: 80,
    description: "Slug do formato, por exemplo `texto`.",
  },
};

const listaSchema = {
  tags: ["Recursos"],
  summary: "Lista recursos educacionais",
  description:
    "Lista paginada, com filtros opcionais por tema e formato. Os valores válidos de `tema` e `formato` (slugs) estão em `/api/v1/temas` e `/api/v1/formatos`.",
  querystring: {
    type: "object",
    properties: {
      ...filtros,
      ...paginacao,
    },
  },
  response: {
    200: {
      type: "object",
      properties: {
        dados: { type: "array", items: recursoSchema },
        meta: metaSchema,
      },
    },
    400: erroSchema,
  },
};

const detalheSchema = {
  tags: ["Recursos"],
  summary: "Exibe o detalhe de um recurso",
  params: {
    type: "object",
    properties: {
      id: {
        type: "integer",
        minimum: 1,
        description: "Identificador do recurso.",
      },
    },
    required: ["id"],
  },
  response: {
    200: { type: "object", properties: { dados: recursoSchema } },
    400: erroSchema,
    404: erroSchema,
  },
};

const buscaSchema = {
  tags: ["Busca"],
  summary: "Busca recursos por palavra-chave",
  description:
    "Procura no título e na descrição, sem diferenciar maiúsculas nem acentos. Com várias palavras, todas precisam aparecer. Aceita os mesmos filtros de tema e formato da listagem.",
  querystring: {
    type: "object",
    properties: {
      q: {
        type: "string",
        minLength: 1,
        maxLength: 100,
        pattern: "\\S",
        description: "Termo de busca, com até 5 palavras consideradas.",
      },
      ...filtros,
      ...paginacao,
    },
    required: ["q"],
  },
  response: {
    200: {
      type: "object",
      properties: {
        dados: { type: "array", items: recursoSchema },
        meta: metaBuscaSchema,
      },
    },
    400: erroSchema,
  },
};

export default async function recursosRoutes(app) {
  app.get("/recursos", { schema: listaSchema }, async (req) => {
    const { tema, formato, pagina, por_pagina } = req.query;
    const { dados, total } = listar({
      tema,
      formato,
      pagina,
      porPagina: por_pagina,
    });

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

  app.get("/recursos/:id", { schema: detalheSchema }, async (req, reply) => {
    const recurso = buscarPorId(req.params.id);

    if (!recurso) {
      return reply.code(404).send({
        erro: "nao_encontrado",
        mensagem: `Recurso ${req.params.id} não encontrado.`,
      });
    }

    return { dados: recurso };
  });

  app.get("/busca", { schema: buscaSchema }, async (req) => {
    const { tema, formato, pagina, por_pagina } = req.query;
    const q = req.query.q.trim();
    const { dados, total } = buscar({
      q,
      tema,
      formato,
      pagina,
      porPagina: por_pagina,
    });

    return {
      dados,
      meta: {
        q,
        total,
        pagina,
        por_pagina,
        total_paginas: Math.ceil(total / por_pagina),
      },
    };
  });
}
