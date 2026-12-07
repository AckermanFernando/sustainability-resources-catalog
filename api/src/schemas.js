const nomeSlug = {
  type: 'object',
  properties: { nome: { type: 'string' }, slug: { type: 'string' } },
};

export const recursoSchema = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    titulo: { type: 'string' },
    descricao: { type: 'string' },
    link: { type: 'string' },
    tema: nomeSlug,
    formato: nomeSlug,
    faixa_etaria: nomeSlug,
    licenca: {
      type: 'object',
      properties: {
        nome: { type: 'string' },
        slug: { type: 'string' },
        url: { type: 'string', nullable: true },
      },
    },
  },
};

export const metaSchema = {
  type: 'object',
  properties: {
    total: { type: 'integer' },
    pagina: { type: 'integer' },
    por_pagina: { type: 'integer' },
    total_paginas: { type: 'integer' },
  },
};

export const metaBuscaSchema = {
  type: 'object',
  properties: { q: { type: 'string' }, ...metaSchema.properties },
};

export const taxonomiaSchema = {
  type: 'object',
  properties: {
    nome: { type: 'string' },
    slug: { type: 'string' },
    total: { type: 'integer' },
  },
};

export const erroSchema = {
  type: 'object',
  properties: {
    erro: { type: 'string' },
    mensagem: { type: 'string' },
    detalhes: {
      type: 'array',
      items: {
        type: 'object',
        properties: { campo: { type: 'string' }, mensagem: { type: 'string' } },
      },
    },
  },
};