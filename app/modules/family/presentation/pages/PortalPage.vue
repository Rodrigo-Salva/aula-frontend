<script setup lang="ts">
import { useFamilyGateway } from '../../application/useFamilyGateway'
import type { FamilyStudent } from '../../domain/family.types'
import FamilyStudentDetail from '../components/FamilyStudentDetail.vue'

const family = useFamilyGateway()
const { show } = useToast()
const students = ref<FamilyStudent[]>([])
const selectedId = ref<number | null>(null)
const loading = ref(true)

onMounted(async () => {
  try {
    students.value = (await family.students()).data
    selectedId.value = students.value[0]?.id ?? null
  }
  catch (error) { show('No pudimos cargar tu portal', (error as Error).message, 'error') }
  finally { loading.value = false }
})
</script>

<template>
  <div>
    <AppPageHeader title="Mi familia" description="Notas, asistencia, horario, pagos y documentos de los estudiantes vinculados a tu cuenta." />
    <div v-if="loading" class="card skeleton" style="height:260px" />
    <template v-else-if="students.length">
      <div class="students">
        <button v-for="student in students" :key="student.id" class="card" :class="{ active: student.id === selectedId }" :aria-pressed="student.id === selectedId" @click="selectedId = student.id">
          <span class="family-avatar">{{ student.first_name.charAt(0) }}{{ student.last_name.charAt(0) }}</span>
          <span><strong>{{ student.full_name }}</strong><small>Documento {{ student.document }}</small></span>
        </button>
      </div>
      <FamilyStudentDetail v-if="selectedId" :key="selectedId" :student-id="selectedId" />
    </template>
    <section v-else class="card"><AppEmptyState title="No hay estudiantes vinculados" text="Solicita a administración que vincule a tus estudiantes con esta cuenta." /></section>
  </div>
</template>

<style scoped>
.students{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:18px}.students button{display:flex;align-items:center;gap:12px;padding:13px 17px;text-align:left;cursor:pointer}.students button.active{border-color:var(--primary);box-shadow:0 0 0 1px var(--primary)}.students button>span:last-child{display:grid;gap:2px}small{color:var(--muted)}.family-avatar{display:grid;width:44px;height:44px;place-items:center;border-radius:14px;background:var(--primary);color:#fff;font-family:Manrope;font-weight:800}
</style>
