import type { InjectionKey, Ref } from 'vue'

export interface ReaderFormData {
  datasourceId?: number
  tableName: string
  columns: string[]
  where?: string
  querySql?: string
  splitPk?: string
  tableSchema?: string
  path?: string
  defaultFS?: string
  fileType?: string
  fieldDelimiter?: string
  skipHeader?: string
  mode?: string
  maxVersion?: string
  range?: {
    startRowkey: string
    endRowkey: string
    isBinaryRowkey: string
  }
}

export interface WriterFormData {
  datasourceId?: number
  tableName: string
  columns: string[]
  preSql?: string
  postSql?: string
  ifCreateTable?: boolean
  tableSchema?: string
  defaultFS?: string
  fileType?: string
  path?: string
  fileName?: string
  writeMode?: string
  fieldDelimiter?: string
  mode?: string
  rowkeyColumn?: string
  versionColumn?: {
    index: string
    value: string
  }
  nullMode?: string
  upsertInfo?: {
    isUpsert: boolean | ''
    upsertKey: string
  }
}

export interface JsonBuildContext {
  readerDatasourceId: Ref<number | undefined>
  writerDatasourceId: Ref<number | undefined>
  getReaderData: () => ReaderFormData
}

export const jsonBuildContextKey: InjectionKey<JsonBuildContext> = Symbol('jsonBuildContext')
