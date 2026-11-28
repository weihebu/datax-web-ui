import request from '@/utils/request'
import type { PageRecords } from '@/types/api'
import type { JdbcDatasource } from '@/types/datax'

export function list(params: Record<string, unknown>) {
  return request<PageRecords<JdbcDatasource>>({
    url: '/api/jobJdbcDatasource',
    method: 'get',
    params
  })
}

export function fetched(id: number | string) {
  return request<JdbcDatasource>({
    url: `/api/jobJdbcDatasource/${encodeURIComponent(String(id))}`,
    method: 'get'
  })
}

export function updated(data: JdbcDatasource) {
  return request<unknown>({
    url: '/api/jobJdbcDatasource',
    method: 'put',
    data
  })
}

export function created(data: JdbcDatasource) {
  return request<unknown>({
    url: '/api/jobJdbcDatasource',
    method: 'post',
    data
  })
}

export function deleted(params: { idList: number | string }) {
  return request<unknown>({
    url: '/api/jobJdbcDatasource',
    method: 'delete',
    params
  })
}

export function test(data: JdbcDatasource) {
  return request<boolean | { data?: boolean; msg?: string }>({
    url: '/api/jobJdbcDatasource/test',
    method: 'post',
    data
  })
}

export function getDataSourceList(params?: Record<string, unknown>) {
  return request<JdbcDatasource[]>({
    url: '/api/jobJdbcDatasource/all',
    method: 'get',
    params
  })
}
