import Database from 'better-sqlite3';
import { readFileSync } from 'node:fs';

const db = new Database(process.env.DB_PATH ?? 'catalogo.db');
db.pragma('foreign_keys = ON');

export function semAcento(s){
    return s == null ? null : String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

db.function('sem_acento', { deterministic: true }, semAcento)

db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

export default db;