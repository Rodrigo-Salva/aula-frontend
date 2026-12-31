import { useApiClient } from '~/core/http/useApiClient'
import type { Student } from '../domain/student.types'
import { createStudentsRepository } from '../infrastructure/students.repository'

/** Búsqueda rápida de alumnos; solo vale la respuesta del último texto escrito. */
export function useStudentSearch() {
  const repository = createStudentsRepository(useApiClient())
  const query = ref('')
  const results = ref<Student[]>([])
  const searching = ref(false)
  const failed = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let latest = 0

  watch(query, (value) => {
    clearTimeout(timer)
    const request = ++latest
    failed.value = false
    results.value = []
    searching.value = value.trim().length >= 2
    if (!searching.value) return
    timer = setTimeout(async () => {
      try {
        const response = await repository.list({ q: value.trim(), per_page: 8 })
        if (request === latest) results.value = response.data
      }
      catch { if (request === latest) failed.value = true }
      finally { if (request === latest) searching.value = false }
    }, 250)
  })

  return { query, results, searching, failed }
}
