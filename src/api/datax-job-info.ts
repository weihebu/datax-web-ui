import request from '@/utils/request'
import type { ApiResponse, JobPageContent } from '@/types/api'
import type { DataxUser, ExecutorGroup, JobInfo } from '@/types/datax'

export function getList(params: Record<string, unknown>) {
  return request<ApiResponse<JobPageContent<JobInfo>>>({
    url: 'api/job/pageList',
    method: 'get',
    params
  })
}

export function triggerJob(data: Record<string, unknown>) {
  return request<ApiResponse<unknown>>({
    url: '/api/job/trigger',
    method: 'post',
    data
  })
}

export function startJob(id: number | string) {
  return request<ApiResponse<unknown>>({
    url: '/api/job/start',
    method: 'post',
    params: { id }
  })
}

export function stopJob(id: number | string) {
  return request<ApiResponse<unknown>>({
    url: '/api/job/stop',
    method: 'post',
    params: { id }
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
    url: '/api/job/update',
    method: 'post',
    data
  })
}

export function createJob(data: Record<string, unknown>) {
  return request<ApiResponse<unknown>>({
    url: '/api/job/add/',
    method: 'post',
    data
  })
}

export function removeJob(id: number | string) {
  return request<ApiResponse<unknown>>({
    url: `/api/job/remove/${encodeURIComponent(String(id))}`,
    method: 'post'
  })
}

export function nextTriggerTime(cron: string) {
  return request<ApiResponse<string[]>>({
    url: '/api/job/nextTriggerTime',
    method: 'get',
    params: { cron }
  })
}

export function viewJobLog(id: number | string) {
  return request<ApiResponse<unknown>>({
    url: '/api/log/logDetailCat',
    method: 'get',
    params: { id }
  })
}

export function getUsersList(params?: Record<string, unknown>) {
  return request<ApiResponse<DataxUser[]>>({
    url: 'api/user/list',
    method: 'get',
    params
  })
}

export function getJobIdList(params?: Record<string, unknown>) {
  return request<ApiResponse<Array<{ id: number; jobDesc: string }>>>({
    url: 'api/job/list',
    method: 'get',
    params
  })
}

export function batchAddJob(data: Record<string, unknown>) {
  return request<ApiResponse<unknown>>({
    url: '/api/job/batchAdd',
    method: 'post',
    data
  })
}
