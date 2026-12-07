<script setup>
defineProps({ recurso: { type: Object, required: true } });
</script>

<template>
  <article class="card">
    <h3><a :href="`#recurso-${recurso.id}`">{{ recurso.titulo }}</a></h3>
    <dl class="meta">
      <div><dt>Tema</dt><dd>{{ recurso.tema.nome }}</dd></div>
      <div><dt>Formato</dt><dd>{{ recurso.formato.nome }}</dd></div>
      <div><dt>Faixa etária</dt><dd>{{ recurso.faixa_etaria.nome }}</dd></div>
    </dl>
    <p class="descricao">{{ recurso.descricao }}</p>
  </article>
</template>