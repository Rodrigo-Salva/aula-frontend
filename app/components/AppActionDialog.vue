<script setup lang="ts">
import { CircleHelp, TriangleAlert, X } from '@lucide/vue'

const { dialog, finish } = useActionDialog()
const value = ref('')
const error = ref('')
const input = ref<HTMLInputElement | HTMLTextAreaElement | null>(null)
const panel = ref<HTMLFormElement | null>(null)
const confirmButton = ref<HTMLButtonElement | null>(null)
let previousFocus: HTMLElement | null = null

watch(() => dialog.value?.id, async () => {
  if (!dialog.value) {
    await nextTick()
    previousFocus?.focus()
    previousFocus = null
    return
  }
  previousFocus = document.activeElement as HTMLElement | null
  value.value = dialog.value?.input?.initialValue || ''
  error.value = ''
  await nextTick()
  ;(input.value || confirmButton.value)?.focus()
})

function cancel() { finish(dialog.value?.mode === 'confirm' ? false : null) }
function submit() {
  if (!dialog.value) return
  if (dialog.value.mode === 'prompt') {
    if (dialog.value.input?.required && !value.value.trim()) {
      error.value = 'Este dato es obligatorio para continuar.'
      input.value?.focus()
      return
    }
    finish(value.value.trim())
    return
  }
  finish(true)
}
function handleKeys(event: KeyboardEvent) {
  if (event.key === 'Escape') { event.preventDefault(); cancel(); return }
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
      <div v-if="dialog" class="modal-backdrop action-backdrop" @mousedown.self="cancel" @keydown.esc="cancel">
        <form ref="panel" class="action-dialog" role="alertdialog" aria-modal="true" :aria-labelledby="`action-title-${dialog.id}`" @submit.prevent="submit" @keydown="handleKeys">
          <button type="button" class="icon-button action-close" aria-label="Cancelar y cerrar" @click="cancel"><X :size="18" /></button>
          <div class="action-icon" :class="{ 'action-icon--danger': dialog.tone === 'danger' }"><TriangleAlert v-if="dialog.tone === 'danger'" :size="25" /><CircleHelp v-else :size="25" /></div>
          <h2 :id="`action-title-${dialog.id}`">{{ dialog.title }}</h2>
          <p v-if="dialog.text">{{ dialog.text }}</p>
          <div v-if="dialog.mode === 'prompt'" class="field action-field">
            <label :for="`action-input-${dialog.id}`">{{ dialog.input?.label }}</label>
            <textarea v-if="dialog.input?.multiline" :id="`action-input-${dialog.id}`" ref="input" v-model="value" :placeholder="dialog.input?.placeholder" rows="4" />
            <input v-else :id="`action-input-${dialog.id}`" ref="input" v-model="value" :placeholder="dialog.input?.placeholder">
            <span v-if="error" class="field-error" role="alert">{{ error }}</span>
          </div>
          <div class="action-buttons">
            <button type="button" class="button button--secondary" @click="cancel">{{ dialog.cancelLabel || 'Cancelar' }}</button>
            <button ref="confirmButton" class="button" :class="{ 'button--danger': dialog.tone === 'danger' }">{{ dialog.confirmLabel || 'Confirmar' }}</button>
          </div>
        </form>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.action-backdrop{z-index:180}.action-dialog{position:relative;width:min(470px,100%);padding:28px;border-radius:20px;background:#fff;box-shadow:0 28px 80px rgba(8,22,18,.28);text-align:center}.action-close{position:absolute;top:14px;right:14px}.action-icon{display:grid;width:54px;height:54px;margin:0 auto 16px;place-items:center;border-radius:17px;background:var(--primary-soft);color:var(--primary)}.action-icon--danger{background:var(--danger-soft);color:var(--danger)}.action-dialog h2{margin:0 36px 8px;font-size:21px}.action-dialog>p{margin:0 auto;color:var(--muted);line-height:1.55}.action-field{margin-top:21px;text-align:left}.action-buttons{display:flex;justify-content:flex-end;gap:10px;margin-top:24px;padding-top:18px;border-top:1px solid var(--line)}@media(max-width:520px){.action-backdrop{align-items:end;padding:0}.action-dialog{border-radius:20px 20px 0 0}.action-buttons .button{flex:1}}
</style>
