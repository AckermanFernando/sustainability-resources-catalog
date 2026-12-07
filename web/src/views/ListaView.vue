<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { listarRecursos, buscarRecursos, listarTemas, listarFormatos } from '../api.js';
import RecursoCard from '../components/RecursoCard.vue';

const POR_PAGINA = 6;

const titulo = ref(null);
const recursos = ref([]);
const meta = ref(null);
const carregando = ref(true);
const erro = ref('');
const temas = ref([]);
const formatos = ref([]);
const campoBusca = ref(null);
const termo = ref('');
const params = reactive({ q: '', tema: '', formato: '', pagina: 1 });

let controlador = null;

async function carregar() {
  controlador?.abort();
  const meu = new AbortController();
  controlador = meu;

  carregando.value = true;
  erro.value = '';
  try {
    const consulta = {
      tema: params.tema,
      formato: params.formato,
      pagina: params.pagina,
      por_pagina: POR_PAGINA,
    };
    const resposta = params.q
      ? await buscarRecursos({ ...consulta, q: params.q }, meu.signal)
      : await listarRecursos(consulta, meu.signal);
    recursos.value = resposta.dados;
    meta.value = resposta.meta;
  } catch (e) {
    if (e.name === 'AbortError') return;
    erro.value = e.message;
    recursos.value = [];
    meta.value = null;
  } finally {
    if (!meu.signal.aborted) carregando.value = false;
  }
}

watch(() => [params.q, params.tema, params.formato], () => { params.pagina = 1; });
watch(params, carregar, { immediate: true });

onMounted(async () => {
  try {
    const [t, f] = await Promise.all([listarTemas(), listarFormatos()]);
    temas.value = t.dados.filter((x) => x.total > 0);
    formatos.value = f.dados.filter((x) => x.total > 0);
  } catch {
    // Sem as opções, os selects ficam só com "Todos"; a lista já mostra o erro de conexão.
  }
});
onBeforeUnmount(() => controlador?.abort());

function aplicarBusca() {
  const novo = termo.value.trim();
  if (novo === params.q) carregar();   // mesmo termo: refaz e reanuncia o resultado
  else params.q = novo;
}

const filtrando = computed(() => Boolean(params.q || params.tema || params.formato));

function limparTudo() {
  termo.value = '';
  params.q = '';
  params.tema = '';
  params.formato = '';
  campoBusca.value?.focus();
}

const totalPaginas = computed(() => meta.value?.total_paginas ?? 1);

function irParaPagina(n) {
  params.pagina = n;
  titulo.value?.focus();
}

const resumo = computed(() => {
  if (carregando.value || erro.value || !meta.value) return '';
  const n = meta.value.total;
  const sobre = params.q ? ` para “${params.q}”` : '';
  if (n === 0) return `Nenhum recurso encontrado${sobre}.`;
  const achados = n === 1 ? '1 recurso encontrado' : `${n} recursos encontrados`;
  const pagina = totalPaginas.value > 1 ? ` Página ${params.pagina} de ${totalPaginas.value}.` : '';
  return `${achados}${sobre}.${pagina}`;
});
</script>

<template>
  <section>
    <h1 tabindex="-1">Recursos educacionais sobre sustentabilidade</h1>
    <p class="intro">Vídeos, jogos, textos e outros materiais abertos para aprender e ensinar.</p>

    <form class="busca" role="search" @submit.prevent="aplicarBusca">
      <label for="busca">Buscar por palavra-chave</label>
      <div class="busca-linha">
        <input id="busca" ref="campoBusca" v-model="termo" type="search" maxlength="100" />
        <button type="submit">Buscar</button>
      </div>
    </form>

    <fieldset class="filtros">
      <legend>Filtrar recursos</legend>
      <div class="filtros-campos">
        <div class="campo">
          <label for="filtro-tema">Tema</label>
          <select id="filtro-tema" v-model="params.tema">
            <option value="">Todos os temas</option>
            <option v-for="t in temas" :key="t.slug" :value="t.slug">{{ t.nome }}</option>
          </select>
        </div>
        <div class="campo">
          <label for="filtro-formato">Formato</label>
          <select id="filtro-formato" v-model="params.formato">
            <option value="">Todos os formatos</option>
            <option v-for="f in formatos" :key="f.slug" :value="f.slug">{{ f.nome }}</option>
          </select>
        </div>
      </div>
    </fieldset>

    <button v-if="filtrando" type="button" class="limpar" @click="limparTudo">
      Limpar busca e filtros
    </button>

    <h2 ref="titulo" tabindex="-1">Recursos</h2>
    <p class="resumo" role="status">{{ resumo }}</p>

    <div v-if="erro" class="erro" role="alert">
      <p>{{ erro }}</p>
      <button type="button" @click="carregar">Tentar de novo</button>
    </div>

    <p v-else-if="carregando" class="carregando">Carregando recursos…</p>

    <ul v-else-if="recursos.length" class="grade">
      <li v-for="r in recursos" :key="r.id">
        <RecursoCard :recurso="r" />
      </li>
    </ul>

    <p v-else class="vazio">Tente outros termos ou remova algum filtro.</p>

    <nav v-if="totalPaginas > 1 && !erro" class="paginacao" aria-label="Paginação">
        <button type="button" :disabled="params.pagina <= 1" @click="irParaPagina(params.pagina - 1)">
            Página anterior
        </button>
        <p class="pagina-atual">Página {{ params.pagina }} de {{ totalPaginas }}</p>
        <button type="button" :disabled="params.pagina >= totalPaginas" @click="irParaPagina(params.pagina + 1)">
            Próxima página
        </button>
    </nav>
  </section>
</template>