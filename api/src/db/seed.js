import { readFileSync } from 'node:fs'
import db from './index.js'

db.exec(readFileSync(new URL('./seed.sql', import.meta.url), 'utf8'));
console.log('Seed concluído.');