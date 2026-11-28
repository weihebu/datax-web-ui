import request from '@/utils/request'
import type { ApiResponse, JobPageContent } from '@/types/api'
import type { DataxUser, ExecutorGroup, JobTemplate } from '@/types/datax'

export function getList(params: Record<string, unknown>) {
  return request<ApiResponse<JobPageContent<JobTemplate>>>({
    url: 'api/jobTemplate/pageList',
    method: 'get',
    params
  })
}

export function getExecutorList() {
  return request<ApiResponse<ExecutorGroup[]>>({
    url: 'api/jobGroup/list',
    method: 'get'
  })
}

export function updateJob(data: Record<string, unknown>) {
  return request<ApiResponse<unknown>>({
    url: '/api/jobTemplate/update',
    method: 'post',
    data
  })
}

export function createJob(data: Record<string, unknown>) {
  return request<ApiResponse<unknown>>({
    url: '/api/jobTemplate/add/',
    method: 'post',
    data
  })
}

export function removeJob(id: number | string) {
  return request<ApiResponse<unknown>>({
    url: `/api/jobTemplate/remove/${encodeURIComponent(String(id))}`,
    method: 'post'
  })
}

export function nextTriggerTime(cron: string) {
  return request<ApiResponse<string[]>>({
    url: '/api/jobTemplate/nextTriggerTime',
    method: 'get',
    params: { cron }
  })
}

export function getUsersList(params?: Record<string, unknown>) {
  return request<ApiResponse<DataxUser[]>>({
    url: 'api/user/list',
    method: 'get',
    params
  })
}
