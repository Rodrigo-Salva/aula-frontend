<script setup lang="ts">
import { useAcademicGateway } from '../../application/useAcademicGateway'
import type { AcademicYear } from '../../domain/academic.types'

const props = defineProps<{ year: AcademicYear | null }>()
const emit = defineEmits<{ close: [] }>()
const academic = useAcademicGateway()
const { show } = useToast()
const levels = ['Inicial', 'Primaria', 'Secundaria']
const kinds = { dni: 'DNI / documento de identidad', birth: 'Partida de nacimiento', certificate: 'Certificado de estudios', photo: 'Fotografía' }
const selected = reactive<Record<string, string[]>>({})
const loading = ref(true)
const saving = ref(false)
let latest = 0

watch(() => props.year, async (year) => {
  const request = ++latest
  if (!year) return
  loading.value = true
  for (const level of levels) selected[level] = []
  try {
    const detail = (await academic.year(year.id)).data
    if (request !== latest) return
    for (const item of detail.document_requirements ?? []) selected[item.level]?.push(item.kind)
    loading.value = false
  }
  // Se cierra en vez de mostrar casillas vacías: guardarlas borraría los requisitos existentes.
  catch (error) {
    if (request !== latest) return
    show('No pudimos cargar los requisitos', (error as Error).message, 'error')
    emit('close')
  }
})

async function save() {
  if (!props.year || loading.value) return
  saving.value = true
  try {
    await academic.saveRequirements(props.year.id, { ...selected })
    show('Requisitos guardados', 'Las matrículas del año se recalcularon.')
    emit('close')
  }
  catch (error) { show('No se pudieron guardar', (error as Error).message, 'error') }
  finally { saving.value = false }
}
</script>

<template>
  <AppModal :open="Boolean(year)" :title="`Documentos requeridos · ${year?.name ?? ''}`" description="Sin el documento aprobado, la matrícula queda provisional o se bloquea, según Configuración." @close="emit('close')">
    <div v-if="loading" class="skeleton" style="height:240px" />
    <form v-else @submit.prevent="save">
      <fieldset v-for="level in levels" :key="level">
        <legend>{{ level }}</legend>
        <label v-for="(label, key) in kinds" :key="key"><input v-model="selected[level]" type="checkbox" :value="key"> {{ label }}</label>
      </fieldset>
      <div class="form-actions"><button type="button" class="button button--secondary" @click="emit('close')">Cancelar</button><button class="button" :disabled="saving">{{ saving ? 'Guardando…' : 'Guardar requisitos' }}</button></div>
    </form>
  </AppModal>
</template>

<style scoped>
fieldset{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin:0 0 12px;padding:12px;border:1px solid var(--line);border-radius:11px}legend{padding:0 6px;font-weight:700}label{display:flex;align-items:center;gap:8px}input{min-height:auto}
</style>
