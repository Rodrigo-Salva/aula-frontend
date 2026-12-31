<script setup lang="ts">
import { Search } from '@lucide/vue'
import { useStudentSearch } from '../../application/useStudentSearch'
import type { Student } from '../../domain/student.types'

const { query, results, searching, failed } = useStudentSearch()
const open = ref(false)
const input = ref<HTMLInputElement | null>(null)

async function show() {
  query.value = ''
  open.value = true
  // El modal enfoca su panel al abrirse; el cursor debe quedar en la caja de texto.
  await nextTick()
  setTimeout(() => input.value?.focus(), 50)
}
async function visit(student: Student) {
  open.value = false
  await navigateTo({ path: '/students', query: { q: student.document } })
}
</script>

<template>
  <button class="icon-button" aria-label="Buscar" title="Buscar estudiante" @click="show"><Search :size="19" /></button>
  <AppModal :open="open" title="Buscar estudiante" description="Por nombre, apellido o documento." @close="open = false">
    <input ref="input" v-model="query" class="search" type="search" placeholder="Escribe al menos 2 letras" aria-label="Buscar estudiante">
    <p v-if="searching" class="hint">Buscando…</p>
    <p v-else-if="failed" class="hint">No se pudo buscar. Inténtalo otra vez.</p>
    <p v-else-if="query.trim().length >= 2 && !results.length" class="hint">Sin coincidencias.</p>
    <ul>
      <li v-for="student in results" :key="student.id"><button @click="visit(student)"><strong>{{ student.full_name }}</strong><span>{{ student.document }}<template v-if="!student.active"> · Inactivo</template></span></button></li>
    </ul>
  </AppModal>
</template>

<style scoped>
.search{width:100%;min-height:44px;padding:9px 12px;border:1px solid var(--line);border-radius:11px}.hint{margin:14px 0 0;color:var(--muted)}ul{display:grid;gap:4px;margin:12px 0 0;padding:0;list-style:none}li button{display:flex;width:100%;justify-content:space-between;gap:12px;padding:11px;border:0;border-radius:9px;background:none;text-align:left;cursor:pointer}li button:hover{background:var(--primary-soft)}li span{color:var(--muted);font-size:13px}
</style>
