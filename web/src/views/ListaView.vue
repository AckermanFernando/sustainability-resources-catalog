<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { listarRecursos, listarTemas, listarFormatos } from '../api.js';
import RecursoCard from '../components/RecursoCard.vue';

const POR_PAGINA = 12;

const recursos = ref([]);
const meta = ref(null);
const carregando = ref(true);
const erro = ref('');
const temas = ref([]);
const formatos = ref([]);
const selTema = ref(null);
const params = reactive({ tema: '', formato: '', pagina: 1 });

let controlador = null;

async function carregar() {
  controlador?.abort();
  const meu = new AbortController();
  controlador = meu;

  carregando.value = true;
  erro.value = '';
  try {
    const resposta = await listarRecursos(
      { tema: params.tema, formato: params.formato, pagina: params.pagina, por_pagina: POR_PAGINA },
      meu.signal,
    );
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

watch(() => [params.tema, params.formato], () => { params.pagina = 1; });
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

const filtrando = computed(() => Boolean(params.tema || params.formato));

function limparFiltros() {
  params.tema = '';
  params.formato = '';
  selTema.value?.focus();
}

const resumo = computed(() => {
  if (carregando.value || erro.value || !meta.value) return '';
  const n = meta.value.total;
  if (n === 0) return 'Nenhum recurso encontrado.';
  return n === 1 ? '1 recurso encontrado.' : `${n} recursos encontrados.`;
});
</script>

<template>
  <section>
    <h1>Recursos educacionais sobre sustentabilidade</h1>
    <p class="intro">Vídeos, jogos, textos e outros materiais abertos para aprender e ensinar.</p>

    <fieldset class="filtros">
      <legend>Filtrar recursos</legend>
      <div class="filtros-campos">
        <div class="campo">
          <label for="filtro-tema">Tema</label>
          <select id="filtro-tema" ref="selTema" v-model="params.tema">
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
        <button v-if="filtrando" type="button" @click="limparFiltros">Limpar filtros</button>
      </div>
    </fieldset>

    <h2>Recursos</h2>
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

    <p v-else class="vazio">Nenhum recurso encontrado. Tente outros filtros.</p>
  </section>
</template>