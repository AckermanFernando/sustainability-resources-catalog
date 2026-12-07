<script setup>
import { ref, onMounted } from 'vue';
import { listarRecursos } from './api.js';

const total = ref(null);
const erro = ref('');

onMounted(async () => {
  try {
    const resposta = await listarRecursos({ por_pagina: 1 });
    total.value = resposta.meta.total;
  } catch (e) {
    erro.value = e.message;
  }
});
</script>

<template>
  <main>
    <h1>Catálogo de recursos educacionais</h1>
    <p v-if="erro">{{ erro }}</p>
    <p v-else-if="total !== null">A API respondeu: {{ total }} recursos no acervo.</p>
    <p v-else>Carregando…</p>
  </main>
</template>
