<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.jobDesc"
        clearable
        placeholder="任务描述"
        style="width: 200px"
        class="filter-item"
        @keyup.enter="handleFilter"
      />
      <el-select v-model="projectIds" multiple collapse-tags placeholder="所属项目" style="width: 220px" class="filter-item">
        <el-option v-for="item in jobProjectList" :key="item.id" :label="item.name" :value="item.id ?? 0" />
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
    >
      <el-table-column align="center" label="任务ID" width="80">
        <template #default="{ row }">{{ row.id }}</template>
      </el-table-column>
      <el-table-column label="任务描述" align="center" show-overflow-tooltip>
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
      <el-table-column label="修改用户" align="center" width="100">
        <template #default="{ row }">{{ row.userName }}</template>
      </el-table-column>
      <el-table-column label="注册节点" align="center" width="100">
        <template #default="{ row }">
          <el-popover placement="bottom" :width="500" trigger="click" @show="loadById(row as JobTemplate)">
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
          <el-popover placement="bottom" :width="260" trigger="click" @show="fetchNextTriggerTime(row as JobTemplate)">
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
      <el-table-column label="操作" align="center" width="110">
        <template #default="{ row }">
          <el-dropdown trigger="click">
            <span class="el-dropdown-link">
              操作<el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handlerUpdate(row as JobTemplate)">编辑</el-dropdown-item>
                <el-dropdown-item divided @click="handlerDelete(row as JobTemplate)">删除</el-dropdown-item>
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
      width="960px"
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
            <el-form-item label="任务描述" prop="jobDesc">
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

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="JVM启动参数">
              <el-input v-model="temp.jvmParam" placeholder="-Xms1024m -Xmx1024m -XX:+HeapDumpOnOutOfMemoryError" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">
            确认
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
import { ElMessageBox, ElNotification, type FormInstance, type FormRules } from 'element-plus'
import { ArrowDown, Edit, Open, Search, TurnOff } from '@element-plus/icons-vue'
import * as executorApi from '@/api/datax-executor'
import * as jobTempApi from '@/api/datax-job-template'
import * as jobProjectApi from '@/api/datax-job-project'
import * as jobApi from '@/api/datax-job-info'
import Cron from '@/components/Cron/index.vue'
import Pagination from '@/components/Pagination/index.vue'
import type { ExecutorGroup, JobProject, JobTemplate, SelectOption } from '@/types/datax'

defineOptions({ name: 'JobTemplate' })

const dataFormRef = ref<FormInstance | null>(null)
const projectIds = ref<number[]>([])
const list = ref<JobTemplate[]>([])
const listLoading = ref(true)
const total = ref(0)

const listQuery = reactive({
  current: 1,
  size: 10,
  jobGroup: 0,
  triggerStatus: -1,
  jobDesc: '',
  executorHandler: '',
  userId: 0,
  projectIds: ''
})

const showCronBox = ref(false)
const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<'create' | 'update', string> = {
  update: '编辑模板',
  create: '创建模板'
}

const executorList = ref<ExecutorGroup[]>([])
const jobIdList = ref<Array<{ id: number; jobDesc: string }>>([])
const jobProjectList = ref<JobProject[]>([])
const selectedChildJobs = ref<Array<{ id: number; jobDesc: string }>>([])
const triggerNextTimes = ref<string[]>([])
const registerNode = ref<ExecutorGroup[]>([])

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

const glueTypes: SelectOption<string>[] = [{ value: 'BEAN', label: 'DataX任务' }]

const rules: FormRules = {
  jobGroup: [{ required: true, message: '请选择执行器', trigger: 'change' }],
  executorRouteStrategy: [{ required: true, message: '请选择路由策略', trigger: 'change' }],
  executorBlockStrategy: [{ required: true, message: '请选择阻塞处理策略', trigger: 'change' }],
  jobDesc: [{ required: true, message: '请输入任务描述', trigger: 'blur' }],
  jobCron: [{ required: true, message: '请输入Cron表达式', trigger: 'blur' }],
  projectId: [{ required: true, message: '请选择所属项目', trigger: 'change' }]
}

function createEmptyTemp(): JobTemplate {
  return {
    id: undefined,
    jobGroup: '',
    jobCron: '',
    jobDesc: '',
    executorRouteStrategy: 'RANDOM',
    executorBlockStrategy: 'DISCARD_LATER',
    childJobId: '',
    executorFailRetryCount: 0,
    alarmEmail: '',
    executorTimeout: 0,
    userId: 0,
    jobConfigId: '',
    executorHandler: 'executorJobHandler',
    glueType: 'BEAN',
    executorParam: '',
    replaceParam: '',
    jvmParam: '',
    projectId: ''
  }
}

const temp = reactive<JobTemplate>(createEmptyTemp())

const availableChildJobs = computed(() =>
  jobIdList.value.filter((item) => item.id !== temp.id)
)

function getRouteStrategyLabel(value?: string): string {
  return routeStrategies.find((t) => t.value === value)?.label ?? (value || '-')
}

function resetTemp() {
  Object.assign(temp, createEmptyTemp())
  selectedChildJobs.value = []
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
    const response = await jobTempApi.getList({ ...listQuery })
    total.value = response?.content?.recordsTotal ?? 0
    list.value = response?.content?.data ?? []
  } finally {
    listLoading.value = false
  }
}

async function loadReferenceLists() {
  const [execRes, jobIdsRes, projectsRes] = await Promise.all([
    jobTempApi.getExecutorList().catch(() => ({ content: [] })),
    jobApi.getJobIdList().catch(() => ({ content: [] })),
    jobProjectApi.getJobProjectList().catch(() => [])
  ])
  executorList.value = execRes?.content ?? []
  jobIdList.value = jobIdsRes?.content ?? []
  jobProjectList.value = projectsRes ?? []
}

function handleCreate() {
  resetTemp()
  if (executorList.value.length > 0 && executorList.value[0].id !== undefined) {
    temp.jobGroup = executorList.value[0].id
  }
  dialogStatus.value = 'create'
  dialogFormVisible.value = true
  nextTick(() => dataFormRef.value?.clearValidate())
}

function buildPayload(): Record<string, unknown> {
  return {
    ...temp,
    childJobId: selectedChildJobs.value.map((item) => item.id).join(',')
  }
}

async function createData() {
  const valid = await dataFormRef.value?.validate().catch(() => false)
  if (!valid) return
  await jobTempApi.createJob(buildPayload())
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({ title: '成功', message: '创建成功', type: 'success', duration: 2000 })
}

function handlerUpdate(row: JobTemplate) {
  resetTemp()
  Object.assign(temp, createEmptyTemp(), row)
  temp.executorFailRetryCount = Number(row.executorFailRetryCount) || 0
  temp.executorTimeout = Number(row.executorTimeout) || 0

  if (typeof row.childJobId === 'string' && row.childJobId.trim()) {
    const idSet = new Set(row.childJobId.split(',').map((s) => parseInt(s, 10)))
    selectedChildJobs.value = jobIdList.value.filter((item) => idSet.has(item.id))
  }

  dialogStatus.value = 'update'
  dialogFormVisible.value = true
  nextTick(() => dataFormRef.value?.clearValidate())
}

async function updateData() {
  const valid = await dataFormRef.value?.validate().catch(() => false)
  if (!valid) return
  await jobTempApi.updateJob(buildPayload())
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({ title: '成功', message: '更新成功', type: 'success', duration: 2000 })
}

async function handlerDelete(row: JobTemplate) {
  if (row.id === undefined) return
  try {
    await ElMessageBox.confirm('确定删除吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await jobTempApi.removeJob(row.id)
    await fetchData()
    ElNotification({ title: '成功', message: '删除成功', type: 'success', duration: 2000 })
  } catch {
    // User cancelled
  }
}

async function fetchNextTriggerTime(row: JobTemplate) {
  const reqId = ++triggerTimeReqId
  triggerNextTimes.value = []
  try {
    const response = await jobTempApi.nextTriggerTime(row.jobCron)
    if (reqId === triggerTimeReqId) {
      triggerNextTimes.value = response?.content ?? []
    }
  } catch {
    if (reqId === triggerTimeReqId) {
      triggerNextTimes.value = []
    }
  }
}

async function loadById(row: JobTemplate) {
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
