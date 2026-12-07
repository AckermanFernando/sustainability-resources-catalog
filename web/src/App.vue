<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue';
import ListaView from './views/ListaView.vue';
import DetalheView from './views/DetalheView.vue';

const TITULO_LISTA = 'Recursos educacionais sobre sustentabilidade — Catálogo de recursos educacionais';
const recursoId = ref(null);
const conteudo = ref(null);

function pularParaConteudo() {
  conteudo.value?.focus();
}

async function lerHash() {
  const anterior = recursoId.value;
  const m = location.hash.match(/^#recurso-(\d+)$/);
  recursoId.value = m ? Number(m[1]) : null;

  if (recursoId.value !== null) return;

  document.title = TITULO_LISTA;
  if (anterior === null) return;

  await nextTick();
  const cartao = document.querySelector(`a[href="#recurso-${anterior}"]`);
  (cartao ?? document.querySelector('main h1'))?.focus();
}

onMounted(() => {
  lerHash();
  addEventListener('hashchange', lerHash);
});
onBeforeUnmount(() => removeEventListener('hashchange', lerHash));
</script>

<template>
  <a class="pular" href="#conteudo" @click.prevent="pularParaConteudo">Pular para o conteúdo</a>
  <header class="topo">
    <p class="marca">Catálogo de recursos educacionais</p>
  </header>
  <main id="conteudo" ref="conteudo" tabindex="-1">
    <ListaView v-show="recursoId === null" />
    <DetalheView v-if="recursoId !== null" :id="recursoId" />
  </main>
</template>