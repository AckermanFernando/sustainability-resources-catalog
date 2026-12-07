INSERT OR IGNORE INTO temas (nome, slug) VALUES
  ('Água', 'agua'),
  ('Energia', 'energia'),
  ('Resíduos e reciclagem', 'residuos-reciclagem'),
  ('Biodiversidade', 'biodiversidade'),
  ('Mudanças climáticas', 'mudancas-climaticas'),
  ('Consumo consciente', 'consumo-consciente');

INSERT OR IGNORE INTO formatos (nome, slug) VALUES 
  ('Vídeo', 'video'),
  ('Jogo', 'jogo'),
  ('Texto', 'texto'),
  ('Áudio', 'audio'),
  ('Infográfico', 'infografico'),
  ('Atividade prática', 'atividade-pratica');   

INSERT OR IGNORE INTO licencas (nome, slug, url) VALUES
  ('CC BY 4.0', 'cc-by-4', 'https://creativecommons.org/licenses/by/4.0/deed.pt-br'),
  ('CC BY-SA 4.0', 'cc-by-sa-4', 'https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br'),
  ('CC BY-NC 4.0', 'cc-by-nc-4', 'https://creativecommons.org/licenses/by-nc/4.0/deed.pt-br'),
  ('Domínio público', 'dominio-publico', NULL);

INSERT OR IGNORE INTO faixas_etarias (nome, slug) VALUES
  ('6 a 9 anos', '6-9'),
  ('10 a 13 anos', '10-13'),
  ('14 a 17 anos', '14-17'),
  ('Livre', 'livre');

INSERT OR IGNORE INTO temas (nome, slug) VALUES
  ('Cidades sustentáveis', 'cidades-sustentaveis');

INSERT OR IGNORE INTO licencas (nome, slug, url) VALUES
  ('CC BY-SA 3.0 IGO', 'cc-by-sa-3-igo', 'https://creativecommons.org/licenses/by-sa/3.0/igo/');

INSERT OR IGNORE INTO recursos (titulo, descricao, tema_id, formato_id, faixa_etaria_id, licenca_id, link) VALUES
('Plastic Pollution (Our World in Data)',
 'Página temática com dados e artigos sobre produção de plástico, descarte e poluição dos oceanos, com gráficos interativos.',
 (SELECT id FROM temas WHERE slug='residuos-reciclagem'),
 (SELECT id FROM formatos WHERE slug='texto'),
 (SELECT id FROM faixas_etarias WHERE slug='14-17'),
 (SELECT id FROM licencas WHERE slug='cc-by-4'),
 'https://ourworldindata.org/plastic-pollution'),

('Why cheap waste management is key to stopping plastic pollution',
 'Artigo que mostra por que a gestão de resíduos nos países de renda baixa e média pesa mais do que a quantidade de plástico produzida.',
 (SELECT id FROM temas WHERE slug='residuos-reciclagem'),
 (SELECT id FROM formatos WHERE slug='texto'),
 (SELECT id FROM faixas_etarias WHERE slug='14-17'),
 (SELECT id FROM licencas WHERE slug='cc-by-4'),
 'https://ourworldindata.org/why-cheap-waste-management-is-key-to-stopping-plastic-pollution'),

('How much plastic waste ends up in the ocean?',
 'Artigo que estima que parcela do lixo plástico chega ao mar e explica de onde vem esse número.',
 (SELECT id FROM temas WHERE slug='agua'),
 (SELECT id FROM formatos WHERE slug='texto'),
 (SELECT id FROM faixas_etarias WHERE slug='14-17'),
 (SELECT id FROM licencas WHERE slug='cc-by-4'),
 'https://ourworldindata.org/how-much-plastic-waste-ends-up-in-the-ocean'),

('Tracking global data on electric vehicles',
 'Artigo com dados sobre a venda de carros elétricos no mundo e o que isso significa para a transição energética.',
 (SELECT id FROM temas WHERE slug='energia'),
 (SELECT id FROM formatos WHERE slug='texto'),
 (SELECT id FROM faixas_etarias WHERE slug='14-17'),
 (SELECT id FROM licencas WHERE slug='cc-by-4'),
 'https://ourworldindata.org/electric-car-sales'),

('Show Your Stripes (listras do aquecimento global)',
 'Gráficos de listras coloridas que mostram, ano a ano, como a temperatura média mudou em países, estados e cidades.',
 (SELECT id FROM temas WHERE slug='mudancas-climaticas'),
 (SELECT id FROM formatos WHERE slug='infografico'),
 (SELECT id FROM faixas_etarias WHERE slug='livre'),
 (SELECT id FROM licencas WHERE slug='cc-by-4'),
 'https://showyourstripes.info/'),

('Educação para o desenvolvimento sustentável na escola: ODS 12',
 'Caderno da UNESCO no Brasil para educadores sobre consumo e produção responsáveis, com objetivos de aprendizagem e sugestões de atividades.',
 (SELECT id FROM temas WHERE slug='consumo-consciente'),
 (SELECT id FROM formatos WHERE slug='texto'),
 (SELECT id FROM faixas_etarias WHERE slug='livre'),
 (SELECT id FROM licencas WHERE slug='cc-by-sa-3-igo'),
 'https://unesdoc.unesco.org/ark:/48223/pf0000375082'),

('Educação para o desenvolvimento sustentável na escola: ODS 11',
 'Caderno da UNESCO no Brasil para educadores sobre cidades e comunidades sustentáveis.',
 (SELECT id FROM temas WHERE slug='cidades-sustentaveis'),
 (SELECT id FROM formatos WHERE slug='texto'),
 (SELECT id FROM faixas_etarias WHERE slug='livre'),
 (SELECT id FROM licencas WHERE slug='cc-by-sa-3-igo'),
 'https://unesdoc.unesco.org/ark:/48223/pf0000375081'),

('Biodiversidade (Wikipédia)',
 'Verbete enciclopédico em português sobre o conceito de biodiversidade, seus níveis e sua importância.',
 (SELECT id FROM temas WHERE slug='biodiversidade'),
 (SELECT id FROM formatos WHERE slug='texto'),
 (SELECT id FROM faixas_etarias WHERE slug='14-17'),
 (SELECT id FROM licencas WHERE slug='cc-by-sa-4'),
 'https://pt.wikipedia.org/wiki/Biodiversidade'),

('Energia renovável (Wikipédia)',
 'Verbete enciclopédico em português sobre as fontes de energia renovável e seu papel na matriz energética.',
 (SELECT id FROM temas WHERE slug='energia'),
 (SELECT id FROM formatos WHERE slug='texto'),
 (SELECT id FROM faixas_etarias WHERE slug='14-17'),
 (SELECT id FROM licencas WHERE slug='cc-by-sa-4'),
 'https://pt.wikipedia.org/wiki/Energia_renov%C3%A1vel'),

('Aquecimento global (Wikipédia)',
 'Verbete enciclopédico em português sobre causas e consequências do aquecimento global.',
 (SELECT id FROM temas WHERE slug='mudancas-climaticas'),
 (SELECT id FROM formatos WHERE slug='texto'),
 (SELECT id FROM faixas_etarias WHERE slug='14-17'),
 (SELECT id FROM licencas WHERE slug='cc-by-sa-4'),
 'https://pt.wikipedia.org/wiki/Aquecimento_global');