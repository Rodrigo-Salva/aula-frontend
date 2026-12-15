import { useApiClient } from '~/core/http/useApiClient'
import type { ApiList, ApiValidationError } from '~/shared/api/contracts'
import type { Student, StudentDocument, StudentPayload } from '../domain/student.types'
import { downloadBlob } from '~/shared/utils/download'
import { createStudentsRepository } from '../infrastructure/students.repository'

const emptyStudent = (): StudentPayload => ({ document: '', first_name: '', last_name: '', birth_date: '', guardian_name: '', guardian_phone: '', guardian_email: '', address: '', active: true })

export function useStudents() {
  const repository = createStudentsRepository(useApiClient())
  const students = ref<Student[]>([])
  const meta = ref<ApiList<Student>['meta']>()
  const loading = ref(true)
  const saving = ref(false)
  const query = ref('')
  const activeFilter = ref('')
  const page = ref(1)
  const editing = ref<Student | null>(null)
  const errors = ref<Record<string, string[]>>({})
  const form = reactive<StudentPayload>(emptyStudent())
  const documents = ref<StudentDocument[]>([])

  async function load() {
    loading.value = true
    try {
      const response = await repository.list({ q: query.value || undefined, active: activeFilter.value || undefined, page: page.value, per_page: 12 })
      students.value = response.data
      meta.value = response.meta
    }
    finally { loading.value = false }
  }

  function prepareCreate() {
    editing.value = null
    Object.assign(form, emptyStudent())
    errors.value = {}
  }

  function prepareEdit(student: Student) {
    editing.value = student
    Object.assign(form, {
      document: student.document, first_name: student.first_name, last_name: student.last_name,
      birth_date: student.birth_date, guardian_name: student.guardian_name, guardian_phone: student.guardian_phone,
      guardian_email: student.guardian_email || '', address: student.address || '', active: student.active,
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

  async function loadDocuments(studentId: number) { documents.value = (await repository.documents(studentId)).data }
  async function uploadDocument(studentId: number, kind: string, file: File) { await repository.uploadDocument(studentId, kind, file); await loadDocuments(studentId) }
  async function reviewDocument(studentId: number, documentId: number, status: 'approved' | 'rejected', note?: string) { await repository.reviewDocument(documentId, status, note); await loadDocuments(studentId) }
  async function downloadDocument(document: StudentDocument) { downloadBlob(await repository.downloadDocument(document.id), document.original_name) }
  async function importTemplate() { downloadBlob(await repository.importTemplate(), 'plantilla-alumnos.csv') }
  async function importCsv(file: File) { await repository.importCsv(file); await load() }

  return { students, documents, meta, loading, saving, query, activeFilter, page, editing, errors, form, load, save, prepareCreate, prepareEdit, loadDocuments, uploadDocument, reviewDocument, downloadDocument, importTemplate, importCsv }
}
