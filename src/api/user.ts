import request from '@/utils/request'
import type { ApiResponse, LoginContent, LoginPayload } from '@/types/api'

export function login(data: LoginPayload) {
  return request<ApiResponse<LoginContent>>({
    url: '/api/auth/login',
    method: 'post',
    data
  })
}

export function getInfo() {
  return request<ApiResponse<{ roles: string[]; name?: string; avatar?: string }>>({
    url: '/api/user/info',
    method: 'get'
  })
}

export function logout() {
  return request<ApiResponse<unknown>>({
    url: '/api/user/logout',
    method: 'post'
  })
}
