<script setup>
import { ref, reactive, computed, watch, onBeforeUnmount } from 'vue';
import { listarRecursos } from '../api.js';
import RecursoCard from '../components/RecursoCard.vue';

const POR_PAGINA = 2;

const recursos = ref([]);
const meta = ref(null);
const carregando = ref(true);
const erro = ref('');
const params = reactive({ pagina: 1 });

let controlador = null;

async function carregar() {
  controlador?.abort();
  const meu = new AbortController();
  controlador = meu;

  carregando.value = true;
  erro.value = '';
  try {
    const resposta = await listarRecursos(
      { pagina: params.pagina, por_pagina: POR_PAGINA },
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

watch(params, carregar, { immediate: true });
onBeforeUnmount(() => controlador?.abort());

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

    <h2>Recursos</h2>
    <p class="resumo" role="status">{{ resumo }}</p>

    <div v-if="erro" class="erro" role="alert">
      <p>{{ erro }}</p>
      <button type="button" @click="carregar">Tentar de novo</button>
    </div>

    <p v-else-if="carregando" class="carregando">Carregando recursos…</p>

    <ul v-else-if="recursos.length" class="grade" :aria-busy="carregando">
      <li v-for="r in recursos" :key="r.id">
        <RecursoCard :recurso="r" />
      </li>
    </ul>
  </section>
</template>