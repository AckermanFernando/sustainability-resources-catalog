import db from '../src/db/index.js';

const RECURSOS = [
  { titulo: 'Ciclo da água', descricao: 'Explica como a água circula entre oceanos, nuvens e rios.',
    tema: 'agua', formato: 'texto', licenca: 'cc-by-4', link: 'https://exemplo.org/ciclo-da-agua' },
  { titulo: 'Águas subterrâneas', descricao: 'Mostra como a chuva abastece os aquíferos.',
    tema: 'agua', formato: 'video', licenca: 'cc-by-4', link: 'https://exemplo.org/aguas-subterraneas' },
  { titulo: 'Energia solar', descricao: 'Introdução à geração de eletricidade com painéis solares.',
    tema: 'energia', formato: 'texto', licenca: 'cc-by-4', link: 'https://exemplo.org/energia-solar' },
  { titulo: 'Energia eólica', descricao: 'Como o vento move turbinas e gera eletricidade.',
    tema: 'energia', formato: 'video', licenca: 'dominio-publico', link: 'https://exemplo.org/energia-eolica' },
  { titulo: 'Plástico nos oceanos', descricao: 'Dados sobre o lixo plástico que chega ao mar.',
    tema: 'agua', formato: 'texto', licenca: 'cc-by-4', link: 'https://exemplo.org/plastico-oceanos' },
];

export function carregarDados() {
  db.exec(`
    INSERT OR IGNORE INTO temas (nome, slug) VALUES ('Água', 'agua'), ('Energia', 'energia');
    INSERT OR IGNORE INTO formatos (nome, slug) VALUES ('Texto', 'texto'), ('Vídeo', 'video');
    INSERT OR IGNORE INTO faixas_etarias (nome, slug) VALUES ('Livre', 'livre');
    INSERT OR IGNORE INTO licencas (nome, slug, url) VALUES
      ('CC BY 4.0', 'cc-by-4', 'https://creativecommons.org/licenses/by/4.0/'),
      ('Domínio público', 'dominio-publico', NULL);
  `);

  const inserir = db.prepare(`
    INSERT INTO recursos (titulo, descricao, tema_id, formato_id, faixa_etaria_id, licenca_id, link)
    VALUES (@titulo, @descricao,
      (SELECT id FROM temas WHERE slug = @tema),
      (SELECT id FROM formatos WHERE slug = @formato),
      (SELECT id FROM faixas_etarias WHERE slug = 'livre'),
      (SELECT id FROM licencas WHERE slug = @licenca),
      @link)`);
  for (const r of RECURSOS) inserir.run(r);
}