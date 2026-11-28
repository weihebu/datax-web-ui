import request from '@/utils/request'
import type { ApiResponse } from '@/types/api'
import type { ChartInfoContent } from '@/types/datax'

export function chartInfo(data: Record<string, unknown> = {}) {
  return request<ApiResponse<ChartInfoContent>>({
    url: '/api/chartInfo',
    method: 'post',
    data
  })
}
