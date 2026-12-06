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

INSERT INTO recursos (titulo, descricao, tema_id, formato_id, licenca_id, faixa_etaria_id, link)
VALUES (
  'Título do recurso',
  'Descrição do recurso.',
  (SELECT id FROM temas WHERE slug = 'agua'),
  (SELECT id FROM formatos WHERE slug = 'video'),
  (SELECT id FROM licencas WHERE slug = 'cc-by-4'),
  (SELECT id FROM faixas_etarias WHERE slug = '10-13'),
  'https://exemplo.org/recurso'
);