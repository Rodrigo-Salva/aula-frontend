<script setup lang="ts">
import { CheckCircle2, CircleAlert, Info, X } from '@lucide/vue'

const { messages, remove } = useToast()
const icons = { success: CheckCircle2, error: CircleAlert, info: Info }
</script>

<template>
  <div class="toast-host" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <article v-for="message in messages" :key="message.id" class="toast" :class="`toast--${message.tone}`" :role="message.tone === 'error' ? 'alert' : 'status'">
        <component :is="icons[message.tone]" :size="20" />
        <div><strong>{{ message.title }}</strong><p v-if="message.text">{{ message.text }}</p></div>
        <button aria-label="Cerrar" @click="remove(message.id)"><X :size="16" /></button>
      </article>
    </TransitionGroup>
  </div>
</template>
