import Database from 'better-sqlite3';
import { readFileSync } from 'node:fs';

const db = new Database('catalogo.db');
db.pragma('foreign_keys = ON');
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

export default db;