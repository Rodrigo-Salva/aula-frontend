import { useApiClient } from '~/core/http/useApiClient'
import type { Classroom } from '~/modules/academic/domain/academic.types'
import type { ApiList, ApiValidationError } from '~/shared/api/contracts'
import { downloadBlob } from '~/shared/utils/download'
import type { AdmissionApplication, AdmissionPayload, AdmissionStatus } from '../domain/admission.types'
import { createAdmissionsRepository } from '../infrastructure/admissions.repository'

const emptyForm = (): AdmissionPayload => ({
  document: '', first_name: '', last_name: '', birth_date: '', guardian_name: '', guardian_phone: '',
  guardian_email: '', address: '', academic_year_id: null, level: 'Primaria', grade: 1, status: 'draft', notes: '',
})

export function useAdmissions() {
  const repository = createAdmissionsRepository(useApiClient())
  const applications = ref<AdmissionApplication[]>([])
  const years = ref<AdmissionApplication['academic_year'][]>([])
  const classrooms = ref<Classroom[]>([])
  const meta = ref<ApiList<AdmissionApplication>['meta']>()
  const selected = ref<AdmissionApplication | null>(null)
  const editing = ref<AdmissionApplication | null>(null)
  const loading = ref(true)
  const saving = ref(false)
  const query = ref('')
  const statusFilter = ref('')
  const yearFilter = ref<number | ''>('')
  const page = ref(1)
  const errors = ref<Record<string, string[]>>({})
  const form = reactive<AdmissionPayload>(emptyForm())

  async function load() {
    loading.value = true
    try {
      const response = await repository.list({ q: query.value || undefined, status: statusFilter.value || undefined, academic_year_id: yearFilter.value || undefined, page: page.value, per_page: 15 })
      applications.value = response.data
      meta.value = response.meta
    }
    finally { loading.value = false }
  }

  async function loadCatalog() {
    const [yearResponse, classroomResponse] = await Promise.all([repository.years(), repository.classrooms()])
    years.value = yearResponse.data
    classrooms.value = classroomResponse.data
  }

  async function select(application: AdmissionApplication) {
    selected.value = (await repository.find(application.id)).data
  }

  function prepareCreate() {
    editing.value = null
    Object.assign(form, emptyForm(), { academic_year_id: years.value.find(year => year.is_open)?.id || years.value[0]?.id || null })
    errors.value = {}
  }

  function prepareEdit(application: AdmissionApplication) {
    editing.value = application
    Object.assign(form, {
      document: application.applicant.document, first_name: application.applicant.first_name, last_name: application.applicant.last_name,
      birth_date: application.applicant.birth_date, guardian_name: application.applicant.guardian_name, guardian_phone: application.applicant.guardian_phone,
      guardian_email: application.applicant.guardian_email || '', address: application.applicant.address || '', academic_year_id: application.academic_year.id,
      level: application.level, grade: application.grade, status: application.status === 'submitted' ? 'submitted' : 'draft', notes: application.notes || '',
    })
    errors.value = {}
  }

  async function save() {
    saving.value = true
    errors.value = {}
    try {
      if (editing.value) await repository.update(editing.value.id, form)
      else await repository.create(form)
      await load()
    }
    catch (error) {
      errors.value = (error as ApiValidationError).errors || {}
      throw error
    }
    finally { saving.value = false }
  }

  async function refreshSelected() {
    if (selected.value) selected.value = (await repository.find(selected.value.id)).data
    await load()
  }

  async function changeStatus(status: AdmissionStatus, notes?: string) {
    if (!selected.value) return
    await repository.changeStatus(selected.value.id, status, notes)
    await refreshSelected()
  }

  async function evaluate(payload: { criterion: string, score: number, max_score: number, note?: string }) {
    if (!selected.value) return
    await repository.evaluate(selected.value.id, payload)
    await refreshSelected()
  }

  async function uploadDocument(kind: string, file: File) {
    if (!selected.value) return
    await repository.uploadDocument(selected.value.id, kind, file)
    await refreshSelected()
  }

  async function reviewDocument(id: number, status: 'approved' | 'rejected', note?: string) {
    await repository.reviewDocument(id, status, note)
    await refreshSelected()
  }

  async function downloadDocument(id: number, filename: string) {
    downloadBlob(await repository.downloadDocument(id), filename)
  }

  async function enroll(classroomId: number, enrolledOn?: string) {
    if (!selected.value) return
    await repository.enroll(selected.value.id, classroomId, enrolledOn)
    await refreshSelected()
  }

  return { applications, years, classrooms, meta, selected, editing, loading, saving, query, statusFilter, yearFilter, page, errors, form, load, loadCatalog, select, prepareCreate, prepareEdit, save, changeStatus, evaluate, uploadDocument, reviewDocument, downloadDocument, enroll }
}
