<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import ListaView from './views/ListaView.vue';
import DetalheView from './views/DetalheView.vue';

const recursoId = ref(null);

function lerHash() {
  const m = location.hash.match(/^#recurso-(\d+)$/);
  recursoId.value = m ? Number(m[1]) : null;
}

onMounted(() => {
  lerHash();
  addEventListener('hashchange', lerHash);
});
onBeforeUnmount(() => removeEventListener('hashchange', lerHash));
</script>

<template>
  <header class="topo">
    <p class="marca">Catálogo de recursos educacionais</p>
  </header>
  <main id="conteudo">
    <ListaView v-show="recursoId === null" />
    <DetalheView v-if="recursoId !== null" :id="recursoId" />
  </main>
</template>