<script setup lang="ts">
import { X } from '@lucide/vue'
const props = defineProps<{ open: boolean, title: string, description?: string }>()
const emit = defineEmits<{ close: [] }>()
const validation = useValidationFeedback()
const panel = ref<HTMLElement | null>(null)
let previousFocus: HTMLElement | null = null
watch(() => props.open, async (open) => {
  if (open) {
    validation.clear()
    previousFocus = document.activeElement as HTMLElement | null
    await nextTick(); panel.value?.focus()
  }
  else {
    await nextTick(); previousFocus?.focus(); previousFocus = null
  }
})
function close() { emit('close') }
function handleKeys(event: KeyboardEvent) {
  if (event.key === 'Escape') { event.preventDefault(); close(); return }
  if (event.key !== 'Tab' || !panel.value) return
  const items = [...panel.value.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')]
  if (!items.length) return
  const first = items[0]; const last = items.at(-1)
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal-backdrop" @mousedown.self="close">
        <section ref="panel" class="modal-panel" role="dialog" aria-modal="true" :aria-labelledby="`modal-title-${title.replace(/\s+/g, '-')}`" tabindex="-1" @keydown="handleKeys">
          <header class="modal-header">
            <div><h2 :id="`modal-title-${title.replace(/\s+/g, '-')}`">{{ title }}</h2><p v-if="description">{{ description }}</p></div>
            <button class="icon-button" aria-label="Cerrar" @click="close"><X :size="20" /></button>
          </header>
          <div class="modal-body"><AppFormErrors :errors="validation.errors.value" /><slot /></div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>
