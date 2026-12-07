import { listarTaxonomia } from '../db/taxonomias.js';

export default async function taxonomiasRoutes(app) {
    app.get('/temas', async () => ({ dados: listarTaxonomia('temas') }));
    app.get('/formatos', async () => ({ dados: listarTaxonomia('formatos') }));
}