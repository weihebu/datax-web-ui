import request from '@/utils/request'
import type { ApiResponse } from '@/types/api'
import type { ExecutorGroup } from '@/types/datax'

export function getList() {
  return request<ApiResponse<ExecutorGroup[]>>({
    url: '/api/jobGroup/list',
    method: 'get'
  })
}

export function updated(data: ExecutorGroup) {
  return request<ApiResponse<unknown>>({
    url: '/api/jobGroup/update',
    method: 'post',
    data
  })
}

export function created(data: ExecutorGroup) {
  return request<ApiResponse<unknown>>({
    url: '/api/jobGroup/save',
    method: 'post',
    data
  })
}

export function loadById(id: number | string) {
  return request<ApiResponse<ExecutorGroup>>({
    url: '/api/jobGroup/loadById',
    method: 'post',
    params: { id }
  })
}

export function deleted(id: number | string) {
  return request<ApiResponse<unknown>>({
    url: '/api/jobGroup/remove',
    method: 'post',
    params: { id }
  })
}
