import request from '@/utils/request'
import type { PageRecords } from '@/types/api'
import type { RegistryRecord } from '@/types/datax'

export function getList(params: Record<string, unknown>) {
  return request<PageRecords<RegistryRecord>>({
    url: '/api/jobRegistry',
    method: 'get',
    params
  })
}
