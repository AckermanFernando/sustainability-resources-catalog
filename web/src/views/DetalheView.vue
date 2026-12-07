<script setup>
defineProps({ id: { type: Number, required: true } });
</script>

<template>
  <section>
    <p><a href="#">← Voltar à lista</a></p>
    <h1>Recurso {{ id }}</h1>
    <p>Detalhe em construção.</p>
  </section>
</template>