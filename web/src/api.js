const BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(status, corpo) {
    super(corpo?.mensagem ?? 'Não foi possível concluir a requisição.');
    this.status = status;
    this.codigo = corpo?.erro;
    this.detalhes = corpo?.detalhes ?? [];
  }
}

async function requisitar(caminho, params = {}, signal) {
  const url = new URL(`${BASE}${caminho}`, window.location.origin);
  for (const [chave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== null && valor !== '') {
      url.searchParams.set(chave, valor);
    }
  }

  let resposta;
  try {
    resposta = await fetch(url, { signal });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ApiError(0, {
      mensagem: 'Não foi possível conectar à API. Verifique sua conexão e tente de novo.',
    });
  }

  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) throw new ApiError(resposta.status, corpo);
  return corpo;
}


export const listarRecursos = (params, signal) => requisitar('/recursos', params, signal);
export const buscarRecursos = (params, signal) => requisitar('/busca', params, signal);
export const obterRecurso = (id, signal) => requisitar(`/recursos/${id}`, {}, signal);
export const listarTemas = (signal) => requisitar('/temas', {}, signal);
export const listarFormatos = (signal) => requisitar('/formatos', {}, signal);