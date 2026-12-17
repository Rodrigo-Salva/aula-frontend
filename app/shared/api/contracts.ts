export interface ApiMeta {
  current_page: number
  from: number | null
  last_page: number
  per_page: number
  to: number | null
  total: number
}

export interface ApiList<T> {
  data: T[]
  meta?: ApiMeta
  links?: Record<string, string | null>
}

export interface ApiItem<T> {
  data: T
  message?: string
}

export interface ApiValidationError {
  message: string
  errors?: Record<string, string[]>
  statusCode?: number
  requestId?: string
}

export type QueryValue = string | number | boolean | null | undefined
export type ApiQuery = Record<string, QueryValue>
