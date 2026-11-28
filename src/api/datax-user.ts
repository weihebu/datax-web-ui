import request from '@/utils/request'
import type { ApiResponse, JobPageContent } from '@/types/api'
import type { DataxUser } from '@/types/datax'

export function getList(params: Record<string, unknown>) {
  return request<ApiResponse<JobPageContent<DataxUser>>>({
    url: '/api/user/pageList',
    method: 'get',
    params
  })
}

export function updateUser(data: DataxUser) {
  return request<ApiResponse<unknown>>({
    url: '/api/user/update',
    method: 'post',
    data
  })
}

export function createUser(data: DataxUser) {
  return request<ApiResponse<unknown>>({
    url: '/api/user/add',
    method: 'post',
    data
  })
}

export function deleteUser(id: number | string) {
  return request<ApiResponse<unknown>>({
    url: '/api/user/remove',
    method: 'post',
    params: { id }
  })
}
