import request from '@/utils/request'
import type { ApiResponse, JobPageContent } from '@/types/api'
import type { JobLogDetail, JobLogItem } from '@/types/datax'

export function getList(params: Record<string, unknown>) {
  return request<ApiResponse<JobPageContent<JobLogItem>>>({
    url: 'api/log/pageList',
    method: 'get',
    params
  })
}

export function clearLog(jobGroup: number | string, jobId: number | string, type: number | string) {
  return request<ApiResponse<unknown>>({
    url: '/api/log/clearLog',
    method: 'post',
    params: { jobGroup, jobId, type }
  })
}

export function killJob(data: JobLogItem) {
  return request<ApiResponse<unknown>>({
    url: '/api/log/killJob',
    method: 'post',
    data
  })
}

export function viewJobLog(
  executorAddress: string,
  triggerTime: number | string,
  logId: number | string,
  fromLineNum: number | string
) {
  return request<ApiResponse<JobLogDetail>>({
    url: '/api/log/logDetailCat',
    method: 'get',
    params: { executorAddress, triggerTime, logId, fromLineNum }
  })
}
