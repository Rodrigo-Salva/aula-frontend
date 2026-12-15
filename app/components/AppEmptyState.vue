<script setup lang="ts">
import { Inbox } from '@lucide/vue'
defineProps<{ title?: string, text?: string }>()
</script>

<template>
  <div class="empty-state">
    <span><Inbox :size="24" /></span>
    <h3>{{ title || 'Sin resultados' }}</h3>
    <p>{{ text || 'No encontramos información para mostrar.' }}</p>
  </div>
</template>
