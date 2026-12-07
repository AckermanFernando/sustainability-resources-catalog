<script setup>
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue';
import { obterRecurso } from '../api.js';

const SITE = 'Catálogo de recursos educacionais';
const props = defineProps({ id: { type: Number, required: true } });

const recurso = ref(null);
const carregando = ref(true);
const erro = ref('');
const naoEncontrado = ref(false);
const titulo = ref(null);

let controlador = null;

async function carregar() {
  controlador?.abort();
  const meu = new AbortController();
  controlador = meu;

  carregando.value = true;
  erro.value = '';
  naoEncontrado.value = false;
  recurso.value = null;
  document.title = `Carregando recurso… — ${SITE}`;

  try {
    const resposta = await obterRecurso(props.id, meu.signal);
    recurso.value = resposta.dados;
  } catch (e) {
    if (e.name === 'AbortError') return;
    if (e.status === 404) naoEncontrado.value = true;
    else erro.value = e.message;
  } finally {
    if (!meu.signal.aborted) carregando.value = false;
  }

  document.title = `${textoTitulo.value} — ${SITE}`;
  await nextTick();
  titulo.value?.focus();
}

watch(() => props.id, carregar, { immediate: true });
onBeforeUnmount(() => controlador?.abort());

const textoTitulo = computed(() => {
  if (recurso.value) return recurso.value.titulo;
  if (naoEncontrado.value) return 'Recurso não encontrado';
  if (erro.value) return 'Não foi possível carregar o recurso';
  return 'Carregando recurso…';
});
</script>

<template>
  <section>
    <p class="voltar"><a href="#">← Voltar à lista</a></p>
    <h1 ref="titulo" tabindex="-1">{{ textoTitulo }}</h1>

    <div v-if="erro" class="erro" role="alert">
      <p>{{ erro }}</p>
      <button type="button" @click="carregar">Tentar de novo</button>
    </div>

    <p v-else-if="naoEncontrado">
      Esse recurso não existe ou foi removido. <a href="#">Volte à lista</a> para ver os disponíveis.
    </p>

    <p v-else-if="carregando" class="carregando">Carregando recurso…</p>

    <template v-else-if="recurso">
      <dl class="detalhe-meta">
        <div><dt>Tema</dt><dd>{{ recurso.tema.nome }}</dd></div>
        <div><dt>Formato</dt><dd>{{ recurso.formato.nome }}</dd></div>
        <div><dt>Faixa etária</dt><dd>{{ recurso.faixa_etaria.nome }}</dd></div>
        <div>
          <dt>Licença</dt>
          <dd>
            <a v-if="recurso.licenca.url" :href="recurso.licenca.url" target="_blank" rel="noopener noreferrer">
              {{ recurso.licenca.nome }}<span class="visually-hidden"> (abre em nova aba)</span>
            </a>
            <template v-else>{{ recurso.licenca.nome }}</template>
          </dd>
        </div>
      </dl>

      <p class="texto-detalhe">{{ recurso.descricao }}</p>

      <p>
        <a class="botao-link" :href="recurso.link" target="_blank" rel="noopener noreferrer">
          Acessar o recurso<span class="visually-hidden"> (abre em nova aba)</span>
        </a>
      </p>
    </template>
  </section>
</template>