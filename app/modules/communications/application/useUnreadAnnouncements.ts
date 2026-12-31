import { useApiClient } from '~/core/http/useApiClient'
import type { Announcement } from '../domain/communication.types'
import { createCommunicationsRepository } from '../infrastructure/communications.repository'

/** Comunicados sin leer, compartidos entre la campana y la página de comunicados. */
export function useUnreadAnnouncements() {
  const items = useState<Announcement[]>('unread-announcements', () => [])
  const total = useState('unread-announcements-total', () => 0)
  const repository = createCommunicationsRepository(useApiClient())

  async function refresh() {
    try {
      const response = await repository.list({ published_only: 1, unread: 1, per_page: 5 })
      items.value = response.data
      total.value = response.meta?.total ?? response.data.length
    }
    // La campana es secundaria: si falla no interrumpe la pantalla en la que está el usuario.
    catch { items.value = []; total.value = 0 }
  }

  return { items, total, refresh }
}
