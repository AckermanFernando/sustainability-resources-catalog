import db, { semAcento } from './index.js';

const SELECT_BASE = `
    SELECT r.id, r.titulo, r.descricao, r.link,
         t.nome  AS tema_nome,    t.slug  AS tema_slug,
         f.nome  AS formato_nome, f.slug  AS formato_slug,
         fe.nome AS faixa_nome,   fe.slug AS faixa_slug,
         l.nome  AS licenca_nome, l.slug  AS licenca_slug, l.url AS licenca_url
    FROM recursos r
    JOIN temas t           ON t.id  = r.tema_id
    JOIN formatos f        ON f.id  = r.formato_id
    JOIN faixas_etarias fe ON fe.id = r.faixa_etaria_id
    JOIN licencas l        ON l.id  = r.licenca_id`;

export function formatar(r){
    return{
        id: r.id,
        titulo: r.titulo,
        descricao: r.descricao,
        link: r.link,
        tema: { nome: r.tema_nome, slug: r.tema_slug},
        formato: { nome: r.formato_nome, slug: r.formato_slug },
        faixa_etaria: { nome: r.faixa_nome, slug: r.faixa_slug },
        licenca: { nome: r.licenca_nome, slug: r.licenca_slug, url: r.licenca_url },
    }
}

export function listar({ tema, formato, pagina, porPagina}){
    const where = []
    const params = {}
    if (tema)    { where.push('t.slug = @tema');    params.tema = tema; }
    if (formato) { where.push('f.slug = @formato'); params.formato = formato; }
    const filtro = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const { total } = db.prepare(`
        SELECT COUNT(*) AS total
        FROM recursos r
        JOIN temas t    ON t.id = r.tema_id
        JOIN formatos f ON f.id = r.formato_id
        ${filtro}`).get(params);
    
    const linhas = db.prepare(`
        ${SELECT_BASE}
        ${filtro}
        ORDER BY sem_acento(r.titulo), r.id
        LIMIT @limite OFFSET @deslocamento`).all({
        ...params,
        limite: porPagina,
        deslocamento: (pagina - 1) * porPagina,
    });

  return { dados: linhas.map(formatar), total };
}

export function buscarPorId(id){
    const linha = db.prepare(`${SELECT_BASE} WHERE r.id = ?`).get(id);
    return linha ? formatar(linha) : null;
}

export function buscar({ q, tema, formato, pagina, porPagina }) {
  const palavras = semAcento(q).split(/\s+/).filter(Boolean).slice(0, 5);
  if (!palavras.length) return { dados: [], total: 0 };

  const params = {};
  const where = palavras.map((p, i) => {
    params[`t${i}`] = `%${p.replace(/[\\%_]/g, '\\$&')}%`;
    return `(sem_acento(r.titulo) LIKE @t${i} ESCAPE '\\'
          OR sem_acento(r.descricao) LIKE @t${i} ESCAPE '\\')`;
  });
  if (tema)    { where.push('t.slug = @tema');    params.tema = tema; }
  if (formato) { where.push('f.slug = @formato'); params.formato = formato; }
  const filtro = `WHERE ${where.join(' AND ')}`;

  const { total } = db.prepare(`
    SELECT COUNT(*) AS total
    FROM recursos r
    JOIN temas t    ON t.id = r.tema_id
    JOIN formatos f ON f.id = r.formato_id
    ${filtro}`).get(params);

  const linhas = db.prepare(`
    ${SELECT_BASE}
    ${filtro}
    ORDER BY sem_acento(r.titulo), r.id
    LIMIT @limite OFFSET @deslocamento`).all({
    ...params,
    limite: porPagina,
    deslocamento: (pagina - 1) * porPagina,
  });

  return { dados: linhas.map(formatar), total };
}