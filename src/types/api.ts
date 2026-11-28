/**
 * Generic API wrapper returned by datax-web backend.
 * Some endpoints return `{ code: 0, data: T }` (unwrapped directly to `T`),
 * while others return `{ code: 200, content: T, msg?: string }`.
 */
export interface ApiResponse<T = any> {
  code?: number
  msg?: string
  content: T
  data?: T
}

export interface PageRecords<T> {
  records: T[]
  total: number
  size?: number
  current?: number
}

export interface JobPageContent<T> {
  recordsTotal: number
  recordsFiltered?: number
  data: T[]
}

export interface LoginPayload {
  username: string
  password: string
  rememberMe: 0 | 1
}

export interface LoginContent {
  data: string
  roles: string[]
}
