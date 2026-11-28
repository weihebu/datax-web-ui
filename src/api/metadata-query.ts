import request from '@/utils/request'

export function getTables(params: Record<string, unknown>) {
  return request<string[]>({
    url: '/api/metadata/getTables',
    method: 'get',
    params
  })
}

export function getTableSchema(params: Record<string, unknown>) {
  return request<string[]>({
    url: '/api/metadata/getDBSchema',
    method: 'get',
    params
  })
}

export function getColumns(params: Record<string, unknown>) {
  return request<string[]>({
    url: '/api/metadata/getColumns',
    method: 'get',
    params
  })
}

export function getColumnsByQuerySql(params: Record<string, unknown>) {
  return request<string[]>({
    url: '/api/metadata/getColumnsByQuerySql',
    method: 'get',
    params
  })
}

export function createTable(params: Record<string, unknown>) {
  return request<unknown>({
    url: '/api/metadata/createTable',
    method: 'post',
    params
  })
}

export function updateColumnsValue(query: Record<string, unknown>) {
  return request<unknown>({
    url: '/api/metadata/updateColumnsValue',
    method: 'post',
    data: query
  })
}
