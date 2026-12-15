<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import type { ApiMeta } from '~/shared/api/contracts'

const props = defineProps<{ meta?: ApiMeta }>()
const emit = defineEmits<{ change: [page: number] }>()
const canPrev = computed(() => (props.meta?.current_page || 1) > 1)
const canNext = computed(() => (props.meta?.current_page || 1) < (props.meta?.last_page || 1))
</script>

<template>
  <div v-if="meta && meta.last_page > 1" class="pagination">
    <p>Mostrando {{ meta.from }}–{{ meta.to }} de {{ meta.total }}</p>
    <div>
      <button class="icon-button" :disabled="!canPrev" aria-label="Página anterior" @click="emit('change', meta.current_page - 1)"><ChevronLeft :size="18" /></button>
      <span>{{ meta.current_page }} / {{ meta.last_page }}</span>
      <button class="icon-button" :disabled="!canNext" aria-label="Página siguiente" @click="emit('change', meta.current_page + 1)"><ChevronRight :size="18" /></button>
    </div>
  </div>
</template>
