import db from './index.js';

const COLUNA = { temas: 'tema_id', formatos: 'formato_id' };

export function listarTaxonomia(tabela) {
  const coluna = COLUNA[tabela];
  if (!coluna) throw new Error(`Taxonomia desconhecida: ${tabela}`);

  return db.prepare(`
    SELECT x.nome, x.slug, COUNT(r.id) AS total
    FROM ${tabela} x
    LEFT JOIN recursos r ON r.${coluna} = x.id
    GROUP BY x.id
    ORDER BY sem_acento(x.nome)
  `).all();
}