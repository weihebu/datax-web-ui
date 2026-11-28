export interface SelectOption<T = string | number> {
  value: T
  label: string
}

export interface JobProject {
  id?: number
  name: string
  description: string
  userName?: string
  createTime?: string
}

export interface ExecutorGroup {
  id?: number
  appName: string
  title: string
  order: number
  addressType: number
  addressList?: string
  registryList?: string[]
}

export interface JdbcDatasource {
  id?: number
  datasourceName: string
  datasource: string
  datasourceGroup: string
  databaseName: string
  jdbcUsername: string
  jdbcPassword: string
  jdbcUrl: string
  jdbcDriverClass: string
  zkAdress: string
  comments: string
  status?: number
}

export interface JobInfo {
  id?: number
  jobGroup: number | ''
  jobCron: string
  jobDesc: string
  executorRouteStrategy: string
  executorBlockStrategy: string
  childJobId?: Array<{ id: number; jobDesc?: string }> | string
  executorFailRetryCount: number
  alarmEmail: string
  executorTimeout: number
  userId?: number
  jobConfigId?: string
  executorHandler?: string
  glueType: string
  glueSource: string
  jobJson: string
  executorParam: string
  replaceParam: string
  replaceParamType: string
  jvmParam: string
  incStartTime?: string | Date
  partitionInfo?: string
  incrementType: number
  incStartId: string
  primaryKey: string
  projectId: number | ''
  projectName?: string
  datasourceId: number | ''
  readerTable: string
  triggerStatus?: number
  lastHandleCode?: number
  userName?: string
}

export interface JobTemplate {
  id?: number
  jobGroup: number | ''
  jobCron: string
  jobDesc: string
  executorRouteStrategy: string
  executorBlockStrategy: string
  childJobId?: Array<{ id: number; jobDesc?: string }> | string
  executorFailRetryCount: number
  alarmEmail: string
  executorTimeout: number
  userId?: number
  jobConfigId?: string
  executorHandler?: string
  glueType: string
  executorParam: string
  replaceParam: string
  jvmParam: string
  projectId: number | ''
  projectName?: string
  userName?: string
}

export interface JobLogItem {
  id: number
  jobId: number
  jobDesc: string
  jobGroup: number
  executorAddress?: string
  triggerTime: string
  triggerCode: number
  triggerMsg?: string
  handleTime?: string
  handleCode: number
  handleMsg?: string
}

export interface JobLogDetail {
  fromLineNum: number
  toLineNum: number
  logContent: string
  isEnd: boolean
}

export interface DataxUser {
  id?: number
  username: string
  password?: string
  role: string
  permission?: string
}

export interface RegistryRecord {
  id: number
  registryKey: string
  registryValue: string
  cpuUsage: number
  memoryUsage: number
  loadAverage: number
  updateTime?: string
}

export interface ChartInfoContent {
  triggerCountSucTotal: number
  triggerCountRunningTotal: number
  triggerCountFailTotal: number
  triggerDayList: string[]
  triggerDayCountSucList: number[]
  triggerDayCountFailList: number[]
  triggerDayCountRunningList: number[]
}
