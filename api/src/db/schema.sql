CREATE TABLE IF NOT EXISTS temas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS formatos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE, 
    slug TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS licencas (
    id  INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    url TEXT
);

CREATE TABLE IF NOT EXISTS faixas_etarias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS recursos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    descricao TEXT NOT NULL,
    tema_id INTEGER NOT NULL REFERENCES temas(id),
    formato_id  INTEGER NOT NULL REFERENCES formatos(id),
    faixa_etaria_id INTERGER NOT NULL REFERENCES faixas_etarias(id),
    licenca_id  INTEGER NOT NULL REFERENCES licencas(id),
    link TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_recursos_tema ON recursos(tema_id);
CREATE INDEX IF NOT EXISTS idx_recursos_formato ON recursos(formato_id);
CREATE INDEX IF NOT EXISTS idx_recursos_faixa ON recursos(faixa_etaria_id);