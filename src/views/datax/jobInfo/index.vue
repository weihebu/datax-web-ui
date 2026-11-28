<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.jobDesc"
        clearable
        placeholder="任务名称"
        style="width: 200px"
        class="filter-item"
        @keyup.enter="handleFilter"
      />
      <el-select v-model="projectIds" multiple collapse-tags placeholder="所属项目" style="width: 220px" class="filter-item">
        <el-option v-for="item in jobProjectList" :key="item.id" :label="item.name" :value="item.id ?? 0" />
      </el-select>
      <el-select
        v-model="listQuery.glueType"
        clearable
        :value-on-clear="''"
        placeholder="任务类型"
        style="width: 180px"
        class="filter-item"
      >
        <el-option v-for="item in glueTypes" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-button v-waves class="filter-item" type="primary" :icon="Search" @click="handleFilter">
        搜索
      </el-button>
      <el-button class="filter-item" type="primary" :icon="Edit" @click="handleCreate">
        添加
      </el-button>
    </div>

    <el-table
      v-loading="listLoading"
      :data="list"
      element-loading-text="Loading"
      border
      fit
      highlight-current-row
      style="width: 100%"
    >
      <el-table-column align="center" label="ID" width="80">
        <template #default="{ row }">{{ row.id }}</template>
      </el-table-column>
      <el-table-column label="任务名称" align="center" show-overflow-tooltip>
        <template #default="{ row }">{{ row.jobDesc }}</template>
      </el-table-column>
      <el-table-column label="所属项目" align="center" width="120">
        <template #default="{ row }">{{ row.projectName }}</template>
      </el-table-column>
      <el-table-column label="Cron" align="center" width="140">
        <template #default="{ row }">{{ row.jobCron }}</template>
      </el-table-column>
      <el-table-column label="路由策略" align="center" width="130">
        <template #default="{ row }">{{ getRouteStrategyLabel(row.executorRouteStrategy) }}</template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="150">
        <template #default="{ row }">
          <el-switch
            v-model="row.triggerStatus"
            style="--el-switch-on-color: #00a854; --el-switch-off-color: #f04134"
            active-text="启动"
            :active-value="1"
            inactive-text="停止"
            :inactive-value="0"
            @change="changeSwitch(row as JobInfo)"
          />
        </template>
      </el-table-column>
      <el-table-column label="注册节点" align="center" width="100">
        <template #default="{ row }">
          <el-popover placement="bottom" :width="500" trigger="click" @show="loadById(row as JobInfo)">
            <el-table :data="registerNode" size="small">
              <el-table-column width="150" prop="title" label="执行器名称" />
              <el-table-column width="150" prop="appName" label="appName" />
              <el-table-column width="170" label="机器地址">
                <template #default="{ row: nodeRow }">
                  {{ Array.isArray(nodeRow.registryList) ? nodeRow.registryList.join(', ') : nodeRow.registryList || '-' }}
                </template>
              </el-table-column>
            </el-table>
            <template #reference>
              <el-button size="small">查看</el-button>
            </template>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="下次触发时间" align="center" width="120">
        <template #default="{ row }">
          <el-popover placement="bottom" :width="260" trigger="click" @show="fetchNextTriggerTime(row as JobInfo)">
            <div class="trigger-time-list">
              <div v-for="(item, idx) in triggerNextTimes" :key="idx">{{ item }}</div>
              <span v-if="triggerNextTimes.length === 0">-</span>
            </div>
            <template #reference>
              <el-button size="small">查看</el-button>
            </template>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="执行状态" align="center" width="90">
        <template #default="{ row }">{{ getStatusLabel(row.lastHandleCode) }}</template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="110" fixed="right">
        <template #default="{ row }">
          <el-dropdown trigger="click">
            <span class="el-dropdown-link">
              操作<el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handlerExecute(row as JobInfo)">执行一次</el-dropdown-item>
                <el-dropdown-item @click="handlerViewLog(row as JobInfo)">查询日志</el-dropdown-item>
                <el-dropdown-item divided @click="handlerUpdate(row as JobInfo)">编辑</el-dropdown-item>
                <el-dropdown-item @click="handlerDelete(row as JobInfo)">删除</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
      </el-table-column>
    </el-table>

    <Pagination
      v-show="total > 0"
      :total="total"
      v-model:page="listQuery.current"
      v-model:limit="listQuery.size"
      @pagination="fetchData"
    />

    <el-dialog
      :title="textMap[dialogStatus]"
      v-model="dialogFormVisible"
      width="1000px"
      :before-close="handleClose"
    >
      <el-form ref="dataFormRef" :rules="rules" :model="temp" label-position="left" label-width="115px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="执行器" prop="jobGroup">
              <el-select v-model="temp.jobGroup" placeholder="请选择执行器" style="width: 100%">
                <el-option v-for="item in executorList" :key="item.id" :label="item.title" :value="item.id ?? 0" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="任务名称" prop="jobDesc">
              <el-input v-model="temp.jobDesc" placeholder="请输入任务描述" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="路由策略" prop="executorRouteStrategy">
              <el-select v-model="temp.executorRouteStrategy" placeholder="请选择路由策略" style="width: 100%">
                <el-option v-for="item in routeStrategies" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Cron" prop="jobCron">
              <el-input v-model="temp.jobCron" autocomplete="off" placeholder="请输入Cron表达式">
                <template #append>
                  <el-button
                    :icon="showCronBox ? Open : TurnOff"
                    :title="showCronBox ? '关闭图形配置' : '打开图形配置'"
                    @click="showCronBox = !showCronBox"
                  />
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="阻塞处理" prop="executorBlockStrategy">
              <el-select v-model="temp.executorBlockStrategy" placeholder="请选择阻塞处理策略" style="width: 100%">
                <el-option v-for="item in blockStrategies" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报警邮件">
              <el-input v-model="temp.alarmEmail" placeholder="请输入报警邮件，多个用逗号分隔" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="任务类型" prop="glueType">
              <el-select v-model="temp.glueType" placeholder="任务脚本类型" style="width: 100%">
                <el-option v-for="item in glueTypes" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="失败重试次数">
              <el-input-number v-model="temp.executorFailRetryCount" :min="0" :max="20" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属项目" prop="projectId">
              <el-select v-model="temp.projectId" placeholder="所属项目" style="width: 100%">
                <el-option v-for="item in jobProjectList" :key="item.id" :label="item.name" :value="item.id ?? 0" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="超时时间(分钟)">
              <el-input-number v-model="temp.executorTimeout" :min="0" :max="120" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="子任务">
              <el-select v-model="selectedChildJobs" multiple placeholder="子任务" value-key="id" style="width: 100%">
                <el-option v-for="item in availableChildJobs" :key="item.id" :label="item.jobDesc" :value="item" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="temp.glueType === 'BEAN'" :gutter="20">
          <el-col :span="12">
            <el-form-item label="辅助参数" prop="incrementType">
              <el-select v-model="temp.incrementType" placeholder="请选择参数类型" style="width: 100%">
                <el-option v-for="item in incrementTypes" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="temp.glueType === 'BEAN' && temp.incrementType === 1" :gutter="20">
          <el-col :span="12">
            <el-form-item label="增量主键开始ID" prop="incStartId">
              <el-input v-model="temp.incStartId" placeholder="首次增量使用" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="ID增量参数" prop="replaceParam">
              <el-input v-model="temp.replaceParam" placeholder="-DstartId='%s' -DendId='%s'" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="reader数据源" prop="datasourceId">
              <el-select v-model="temp.datasourceId" placeholder="reader数据源" style="width: 100%">
                <el-option v-for="item in dataSourceList" :key="item.id" :label="item.datasourceName" :value="item.id ?? 0" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="reader表" prop="readerTable">
              <el-input v-model="temp.readerTable" placeholder="读表的表名" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="主键" label-width="50px" prop="primaryKey">
              <el-input v-model="temp.primaryKey" placeholder="主键字段名" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="temp.glueType === 'BEAN' && temp.incrementType === 2" :gutter="20">
          <el-col :span="12">
            <el-form-item label="增量开始时间" prop="incStartTime">
              <el-date-picker
                v-model="temp.incStartTime"
                type="datetime"
                placeholder="首次增量使用"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="增量时间字段" prop="replaceParam">
              <el-input v-model="temp.replaceParam" placeholder="-DlastTime='%s' -DcurrentTime='%s'" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="增量时间格式" prop="replaceParamType">
              <el-select v-model="temp.replaceParamType" placeholder="增量时间格式" style="width: 100%">
                <el-option v-for="item in replaceFormatTypes" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="temp.glueType === 'BEAN' && temp.incrementType === 3" :gutter="20">
          <el-col :span="12">
            <el-form-item label="分区字段" prop="partitionField">
              <el-input v-model="partitionField" placeholder="请输入分区字段" />
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="分区时间">
              <el-select v-model="timeFormatType" placeholder="分区时间格式" style="width: 100%">
                <el-option v-for="item in timeFormatTypes" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-input-number v-model="timeOffset" :min="-20" :max="0" style="width: 100%" />
          </el-col>
        </el-row>

        <el-row v-if="temp.glueType === 'BEAN'" :gutter="20">
          <el-col :span="24">
            <el-form-item label="JVM启动参数">
              <el-input v-model="temp.jvmParam" placeholder="-Xms1024m -Xmx1024m -XX:+HeapDumpOnOutOfMemoryError" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <JsonEditor v-if="temp.glueType === 'BEAN'" v-model="jobJson" />
      <ShellEditor v-if="temp.glueType === 'GLUE_SHELL'" v-model="glueSource" />
      <PythonEditor v-if="temp.glueType === 'GLUE_PYTHON'" v-model="glueSource" />
      <PowershellEditor v-if="temp.glueType === 'GLUE_POWERSHELL'" v-model="glueSource" />

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog title="Cron 表达式配置" v-model="showCronBox" width="60%" append-to-body destroy-on-close>
      <Cron v-model="temp.jobCron" />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showCronBox = false">关闭</el-button>
          <el-button type="primary" @click="showCronBox = false">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox, ElNotification, type FormInstance, type FormRules } from 'element-plus'
import { ArrowDown, Edit, Open, Search, TurnOff } from '@element-plus/icons-vue'
import * as executorApi from '@/api/datax-executor'
import * as jobApi from '@/api/datax-job-info'
import * as datasourceApi from '@/api/datax-jdbcDatasource'
import * as jobProjectApi from '@/api/datax-job-project'
import Cron from '@/components/Cron/index.vue'
import Pagination from '@/components/Pagination/index.vue'
import JsonEditor from '@/components/JsonEditor/index.vue'
import ShellEditor from '@/components/ShellEditor/index.vue'
import PythonEditor from '@/components/PythonEditor/index.vue'
import PowershellEditor from '@/components/PowershellEditor/index.vue'
import { isJSON } from '@/utils/validate'
import type { ExecutorGroup, JdbcDatasource, JobInfo, JobProject, SelectOption } from '@/types/datax'

defineOptions({ name: 'JobInfo' })

const router = useRouter()
const dataFormRef = ref<FormInstance | null>(null)

const projectIds = ref<number[]>([])
const list = ref<JobInfo[]>([])
const listLoading = ref(true)
const total = ref(0)

const listQuery = reactive({
  current: 1,
  size: 10,
  jobGroup: 0,
  projectIds: '',
  triggerStatus: -1,
  jobDesc: '',
  glueType: ''
})

const showCronBox = ref(false)
const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<'create' | 'update', string> = {
  update: '编辑任务',
  create: '创建任务'
}

const executorList = ref<ExecutorGroup[]>([])
const jobIdList = ref<Array<{ id: number; jobDesc: string }>>([])
const jobProjectList = ref<JobProject[]>([])
const dataSourceList = ref<JdbcDatasource[]>([])
const selectedChildJobs = ref<Array<{ id: number; jobDesc: string }>>([])
const triggerNextTimes = ref<string[]>([])
const registerNode = ref<ExecutorGroup[]>([])

const jobJson = ref('')
const glueSource = ref('')
const timeOffset = ref(0)
const timeFormatType = ref('yyyy-MM-dd')
const partitionField = ref('')

const blockStrategies: SelectOption<string>[] = [
  { value: 'SERIAL_EXECUTION', label: '单机串行' },
  { value: 'DISCARD_LATER', label: '丢弃后续调度' },
  { value: 'COVER_EARLY', label: '覆盖之前调度' }
]

const routeStrategies: SelectOption<string>[] = [
  { value: 'FIRST', label: '第一个' },
  { value: 'LAST', label: '最后一个' },
  { value: 'ROUND', label: '轮询' },
  { value: 'RANDOM', label: '随机' },
  { value: 'CONSISTENT_HASH', label: '一致性HASH' },
  { value: 'LEAST_FREQUENTLY_USED', label: '最不经常使用' },
  { value: 'LEAST_RECENTLY_USED', label: '最近最久未使用' },
  { value: 'FAILOVER', label: '故障转移' },
  { value: 'BUSYOVER', label: '忙碌转移' },
  { value: 'SHARDING_BROADCAST', label: '分片广播' }
]

const glueTypes: SelectOption<string>[] = [
  { value: 'BEAN', label: 'DataX任务' },
  { value: 'GLUE_SHELL', label: 'Shell任务' },
  { value: 'GLUE_PYTHON', label: 'Python任务' },
  { value: 'GLUE_POWERSHELL', label: 'PowerShell任务' }
]

const incrementTypes: SelectOption<number>[] = [
  { value: 0, label: '无' },
  { value: 1, label: '主键自增' },
  { value: 2, label: '时间自增' },
  { value: 3, label: 'HIVE分区' }
]

const timeFormatTypes: SelectOption<string>[] = [
  { value: 'yyyy-MM-dd', label: 'yyyy-MM-dd' },
  { value: 'yyyyMMdd', label: 'yyyyMMdd' },
  { value: 'yyyy/MM/dd', label: 'yyyy/MM/dd' }
]

const replaceFormatTypes: SelectOption<string>[] = [
  { value: 'yyyy/MM/dd', label: 'yyyy/MM/dd' },
  { value: 'yyyy-MM-dd', label: 'yyyy-MM-dd' },
  { value: 'HH:mm:ss', label: 'HH:mm:ss' },
  { value: 'yyyy/MM/dd HH:mm:ss', label: 'yyyy/MM/dd HH:mm:ss' },
  { value: 'yyyy-MM-dd HH:mm:ss', label: 'yyyy-MM-dd HH:mm:ss' },
  { value: 'Timestamp', label: '时间戳' }
]

const statusList: SelectOption<number>[] = [
  { value: 500, label: '失败' },
  { value: 502, label: '失败(超时)' },
  { value: 200, label: '成功' },
  { value: 0, label: '无' }
]

function createEmptyTemp(): JobInfo {
  return {
    id: undefined,
    jobGroup: '',
    jobCron: '',
    jobDesc: '',
    executorRouteStrategy: '',
    executorBlockStrategy: '',
    childJobId: '',
    executorFailRetryCount: 0,
    alarmEmail: '',
    executorTimeout: 0,
    userId: 0,
    jobConfigId: '',
    executorHandler: '',
    glueType: 'BEAN',
    glueSource: '',
    jobJson: '',
    executorParam: '',
    replaceParam: '',
    replaceParamType: 'Timestamp',
    jvmParam: '',
    incStartTime: '',
    partitionInfo: '',
    incrementType: 0,
    incStartId: '',
    primaryKey: '',
    projectId: '',
    datasourceId: '',
    readerTable: ''
  }
}

const temp = reactive<JobInfo>(createEmptyTemp())

const availableChildJobs = computed(() =>
  jobIdList.value.filter((item) => item.id !== temp.id)
)

const validateIncParam = (_rule: unknown, value: unknown, callback: (error?: Error) => void) => {
  if (value === undefined || value === null || value === '') {
    callback(new Error('请填写增量参数'))
    return
  }
  callback()
}

const validatePartitionParam = (_rule: unknown, _value: unknown, callback: (error?: Error) => void) => {
  if (!partitionField.value) {
    callback(new Error('请填写分区字段'))
    return
  }
  callback()
}

const rules: FormRules = {
  jobGroup: [{ required: true, message: '请选择执行器', trigger: 'change' }],
  executorRouteStrategy: [{ required: true, message: '请选择路由策略', trigger: 'change' }],
  executorBlockStrategy: [{ required: true, message: '请选择阻塞处理策略', trigger: 'change' }],
  glueType: [{ required: true, message: '请选择任务类型', trigger: 'change' }],
  projectId: [{ required: true, message: '请选择所属项目', trigger: 'change' }],
  jobDesc: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  jobCron: [{ required: true, message: '请输入Cron表达式', trigger: 'blur' }],
  incStartId: [{ trigger: 'blur', validator: validateIncParam }],
  replaceParam: [{ trigger: 'blur', validator: validateIncParam }],
  primaryKey: [{ trigger: 'blur', validator: validateIncParam }],
  incStartTime: [{ trigger: 'change', validator: validateIncParam }],
  replaceParamType: [{ trigger: 'change', validator: validateIncParam }],
  partitionField: [{ trigger: 'blur', validator: validatePartitionParam }],
  datasourceId: [{ trigger: 'change', validator: validateIncParam }],
  readerTable: [{ trigger: 'blur', validator: validateIncParam }]
}

function getRouteStrategyLabel(value?: string): string {
  return routeStrategies.find((t) => t.value === value)?.label ?? (value || '-')
}

function getStatusLabel(code?: number): string {
  return statusList.find((t) => t.value === code)?.label ?? '-'
}

function resetTemp() {
  Object.assign(temp, createEmptyTemp())
  selectedChildJobs.value = []
  jobJson.value = ''
  glueSource.value = ''
  timeOffset.value = 0
  timeFormatType.value = 'yyyy-MM-dd'
  partitionField.value = ''
}

function handleClose(done: () => void) {
  ElMessageBox.confirm('确认关闭？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(() => done())
    .catch(() => {})
}

let triggerTimeReqId = 0
let registerNodeReqId = 0

function handleFilter() {
  listQuery.current = 1
  void fetchData()
}

async function fetchData() {
  listLoading.value = true
  try {
    listQuery.projectIds = projectIds.value.join(',')
    const response = await jobApi.getList({ ...listQuery })
    total.value = response?.content?.recordsTotal ?? 0
    list.value = response?.content?.data ?? []
  } finally {
    listLoading.value = false
  }
}

async function loadReferenceLists() {
  const [execRes, jobIdsRes, projectsRes, dsRes] = await Promise.all([
    jobApi.getExecutorList().catch(() => ({ content: [] })),
    jobApi.getJobIdList().catch(() => ({ content: [] })),
    jobProjectApi.getJobProjectList().catch(() => []),
    datasourceApi.getDataSourceList().catch(() => [])
  ])
  executorList.value = execRes?.content ?? []
  jobIdList.value = jobIdsRes?.content ?? []
  jobProjectList.value = projectsRes ?? []
  dataSourceList.value = dsRes ?? []
}

function handleCreate() {
  resetTemp()
  dialogStatus.value = 'create'
  dialogFormVisible.value = true
  nextTick(() => dataFormRef.value?.clearValidate())
}

function buildSubmitPayload(): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    ...temp,
    childJobId: selectedChildJobs.value.map((item) => item.id).join(','),
    jobJson: jobJson.value,
    glueSource: glueSource.value,
    executorHandler: temp.glueType === 'BEAN' ? 'executorJobHandler' : '',
    partitionInfo:
      temp.glueType === 'BEAN' && temp.incrementType === 3 && partitionField.value
        ? `${partitionField.value},${timeOffset.value},${timeFormatType.value}`
        : ''
  }
  return payload
}

async function createData() {
  if (temp.glueType === 'BEAN' && !isJSON(jobJson.value)) {
    ElNotification({ title: '错误', message: 'JSON 格式错误', type: 'error', duration: 2000 })
    return
  }
  const valid = await dataFormRef.value?.validate().catch(() => false)
  if (!valid) return
  await jobApi.createJob(buildSubmitPayload())
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({ title: '成功', message: '创建成功', type: 'success', duration: 2000 })
}

function handlerUpdate(row: JobInfo) {
  resetTemp()
  Object.assign(temp, createEmptyTemp(), row)
  temp.executorFailRetryCount = Number(row.executorFailRetryCount) || 0
  temp.executorTimeout = Number(row.executorTimeout) || 0

  if (row.jobJson) {
    try {
      jobJson.value = JSON.stringify(JSON.parse(row.jobJson), null, 2)
    } catch {
      jobJson.value = row.jobJson
    }
  }
  glueSource.value = row.glueSource || ''

  if (typeof row.childJobId === 'string' && row.childJobId.trim()) {
    const idSet = new Set(row.childJobId.split(',').map((s) => parseInt(s, 10)))
    selectedChildJobs.value = jobIdList.value.filter((item) => idSet.has(item.id))
  }

  if (row.partitionInfo) {
    const parts = row.partitionInfo.split(',')
    partitionField.value = parts[0] || ''
    timeOffset.value = Number(parts[1]) || 0
    timeFormatType.value = parts[2] || 'yyyy-MM-dd'
  }

  dialogStatus.value = 'update'
  dialogFormVisible.value = true
  nextTick(() => dataFormRef.value?.clearValidate())
}

async function updateData() {
  if (temp.glueType === 'BEAN' && !isJSON(jobJson.value)) {
    ElNotification({ title: '错误', message: 'JSON 格式错误', type: 'error', duration: 2000 })
    return
  }
  const valid = await dataFormRef.value?.validate().catch(() => false)
  if (!valid) return
  await jobApi.updateJob(buildSubmitPayload())
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({ title: '成功', message: '更新成功', type: 'success', duration: 2000 })
}

async function handlerDelete(row: JobInfo) {
  if (row.id === undefined) return
  try {
    await ElMessageBox.confirm('确定删除吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await jobApi.removeJob(row.id)
    await fetchData()
    ElNotification({ title: '成功', message: '删除成功', type: 'success', duration: 2000 })
  } catch {
    // User cancelled
  }
}

async function handlerExecute(row: JobInfo) {
  if (row.id === undefined) return
  try {
    await ElMessageBox.confirm('确定执行吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await jobApi.triggerJob({ jobId: row.id, executorParam: row.executorParam })
    ElNotification({ title: '成功', message: '触发执行成功', type: 'success', duration: 2000 })
  } catch {
    // User cancelled
  }
}

function handlerViewLog(row: JobInfo) {
  void router.push({ path: '/datax/log/jobLog', query: { jobId: String(row.id ?? '') } })
}

async function changeSwitch(row: JobInfo) {
  if (row.id === undefined) return
  const targetStatus = row.triggerStatus
  try {
    if (targetStatus === 1) {
      await jobApi.startJob(row.id)
      ElNotification({ title: '成功', message: '启动成功', type: 'success', duration: 2000 })
    } else {
      await jobApi.stopJob(row.id)
      ElNotification({ title: '成功', message: '停止成功', type: 'success', duration: 2000 })
    }
  } catch {
    row.triggerStatus = targetStatus === 1 ? 0 : 1
  }
}

async function fetchNextTriggerTime(row: JobInfo) {
  const reqId = ++triggerTimeReqId
  triggerNextTimes.value = []
  try {
    const response = await jobApi.nextTriggerTime(row.jobCron)
    if (reqId === triggerTimeReqId) {
      triggerNextTimes.value = response?.content ?? []
    }
  } catch {
    if (reqId === triggerTimeReqId) {
      triggerNextTimes.value = []
    }
  }
}

async function loadById(row: JobInfo) {
  const reqId = ++registerNodeReqId
  registerNode.value = []
  if (!row.jobGroup) return
  try {
    const response = await executorApi.loadById(row.jobGroup)
    if (reqId === registerNodeReqId && response?.content) {
      registerNode.value = [response.content]
    }
  } catch {
    if (reqId === registerNodeReqId) {
      registerNode.value = []
    }
  }
}

onMounted(() => {
  void fetchData()
  void loadReferenceLists()
})
</script>

<style scoped>
.el-dropdown-link {
  cursor: pointer;
  color: #409eff;
  display: inline-flex;
  align-items: center;
}

.trigger-time-list {
  line-height: 1.7;
  font-size: 13px;
}
</style>
