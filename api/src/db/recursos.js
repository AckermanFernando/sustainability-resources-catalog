import db from './index.js';

export function buscar(q) {
  const norm = q.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const termo = `%${norm.replace(/[\\%_]/g, '\\$&')}%`;
  return db.prepare(`
    SELECT id, titulo, descricao FROM recursos
    WHERE sem_acento(titulo)    LIKE ? ESCAPE '\\'
       OR sem_acento(descricao) LIKE ? ESCAPE '\\'
  `).all(termo, termo);
}