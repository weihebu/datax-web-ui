import request from '@/utils/request'
import type { PageRecords } from '@/types/api'
import type { JobProject } from '@/types/datax'

export function list(params: Record<string, unknown>) {
  return request<PageRecords<JobProject>>({
    url: '/api/jobProject',
    method: 'get',
    params
  })
}

export function updated(data: JobProject) {
  return request<unknown>({
    url: '/api/jobProject',
    method: 'put',
    data
  })
}

export function created(data: JobProject) {
  return request<unknown>({
    url: '/api/jobProject',
    method: 'post',
    data
  })
}

export function deleted(params: { idList: number | string }) {
  return request<unknown>({
    url: '/api/jobProject',
    method: 'delete',
    params
  })
}

export function getJobProjectList(params?: Record<string, unknown>) {
  return request<JobProject[]>({
    url: 'api/jobProject/list',
    method: 'get',
    params
  })
}
