import request from '@/utils/request'

export function buildJobJson(data: Record<string, unknown>) {
  return request<string>({
    url: '/api/dataxJson/buildJson',
    method: 'post',
    data
  })
}
