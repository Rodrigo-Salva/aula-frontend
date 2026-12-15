<script setup lang="ts">
const props = defineProps<{ errors?: Readonly<Record<string, readonly string[]>> }>()
const messages = computed(() => [...new Set(Object.values(props.errors || {}).flat().filter(Boolean))])
</script>

<template>
  <div v-if="messages.length" class="form-error-summary" role="alert">
    <strong>Revisa los datos indicados</strong>
    <ul><li v-for="message in messages" :key="message">{{ message }}</li></ul>
  </div>
</template>

<style scoped>
.form-error-summary{grid-column:1/-1;padding:12px 14px;border:1px solid #efcbc7;border-radius:10px;background:var(--danger-soft);color:var(--danger);font-size:12px}.form-error-summary strong{font-size:13px}.form-error-summary ul{display:grid;gap:3px;margin:7px 0 0;padding-left:18px}
</style>
