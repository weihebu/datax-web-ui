<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input v-model="listQuery.jobId" clearable placeholder="全部" style="width: 200px" class="filter-item" />
      <el-select v-model="listQuery.jobGroup" placeholder="执行器" style="width: 200px" class="filter-item">
        <el-option v-for="item in executorList" :key="item.id" :label="item.title" :value="item.id ?? 0" />
      </el-select>
      <el-select v-model="listQuery.logStatus" placeholder="类型" style="width: 160px" class="filter-item">
        <el-option v-for="item in logStatusList" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-button v-waves class="filter-item" type="primary" :icon="Search" @click="handleFilter">
        搜索
      </el-button>
      <el-button class="filter-item" type="primary" :icon="Delete" @click="handlerDelete">
        清除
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
        <template #default="{ row }">{{ row.jobId }}</template>
      </el-table-column>
      <el-table-column align="center" label="任务描述">
        <template #default="{ row }">{{ row.jobDesc }}</template>
      </el-table-column>
      <el-table-column label="调度时间" align="center">
        <template #default="{ row }">{{ row.triggerTime }}</template>
      </el-table-column>
      <el-table-column label="调度结果" align="center" width="100">
        <template #default="{ row }">
          <span :style="{ color: row.triggerCode === 500 ? 'red' : undefined }">
            {{ getStatusLabel(row.triggerCode) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="调度备注" align="center" width="110">
        <template #default="{ row }">
          <el-popover placement="bottom" :width="420" trigger="click">
            <SafeLogContent :content="row.triggerMsg" />
            <template #reference>
              <el-button size="small">查看</el-button>
            </template>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="执行时间" align="center">
        <template #default="{ row }">{{ row.handleTime }}</template>
      </el-table-column>
      <el-table-column label="执行结果" align="center" width="100">
        <template #default="{ row }">
          <span :style="{ color: row.handleCode === 500 ? 'red' : undefined }">
            {{ getStatusLabel(row.handleCode) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="执行备注" align="center" width="110">
        <template #default="{ row }">
          <el-popover placement="bottom" :width="420" trigger="click">
            <SafeLogContent :content="row.handleMsg" />
            <template #reference>
              <el-button size="small">查看</el-button>
            </template>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="240">
        <template #default="{ row }">
          <el-button v-show="row.executorAddress" size="small" type="primary" @click="handleViewJobLog(row as JobLogItem)">
            日志查看
          </el-button>
          <el-button
            v-show="row.handleCode === 0 && row.triggerCode === 200"
            size="small"
            type="danger"
            @click="killRunningJob(row as JobLogItem)"
          >
            终止任务
          </el-button>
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

    <el-dialog title="日志清理" v-model="dialogFormVisible" width="560px">
      <el-form ref="dataFormRef" :model="temp" label-position="right" label-width="100px">
        <el-form-item label="执行器">
          <el-input model-value="全部" disabled style="width: 260px" />
        </el-form-item>
        <el-form-item label="任务">
          <el-input model-value="全部" disabled style="width: 260px" />
        </el-form-item>
        <el-form-item label="清理方式">
          <el-select v-model="temp.deleteType" placeholder="请选择清理方式" style="width: 260px">
            <el-option v-for="item in deleteTypeList" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button type="primary" @click="deleteLog">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog title="日志查看" v-model="dialogVisible" width="90%">
      <div v-loading="logLoading" class="log-container">
        <pre>{{ logContent }}</pre>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="loadLog">刷新日志</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessageBox, ElNotification, type FormInstance } from 'element-plus'
import { Delete, Search } from '@element-plus/icons-vue'
import * as logApi from '@/api/datax-job-log'
import * as jobApi from '@/api/datax-job-info'
import Pagination from '@/components/Pagination/index.vue'
import SafeLogContent from '@/components/SafeLogContent/index.vue'
import type { ExecutorGroup, JobLogItem, SelectOption } from '@/types/datax'

defineOptions({ name: 'JobLog' })

const route = useRoute()
const dataFormRef = ref<FormInstance | null>(null)

const dialogVisible = ref(false)
const dialogFormVisible = ref(false)
const list = ref<JobLogItem[]>([])
const listLoading = ref(true)
const total = ref(0)
const executorList = ref<Array<Pick<ExecutorGroup, 'id' | 'title'>>>([])
const logContent = ref('')
const logLoading = ref(false)

const listQuery = reactive({
  current: 1,
  size: 10,
  jobGroup: 0,
  jobId: '',
  logStatus: -1,
  filterTime: ''
})

const temp = reactive({
  deleteType: 1,
  jobGroup: 0,
  jobId: 0
})

const jobLogQuery = reactive({
  executorAddress: '',
  triggerTime: 0,
  id: 0,
  fromLineNum: 1
})

const statusList: SelectOption<number>[] = [
  { value: 500, label: '失败' },
  { value: 502, label: '失败(超时)' },
  { value: 200, label: '成功' },
  { value: 0, label: '无' }
]

const deleteTypeList: SelectOption<number>[] = [
  { value: 1, label: '清理一个月之前日志数据' },
  { value: 2, label: '清理三个月之前日志数据' },
  { value: 3, label: '清理六个月之前日志数据' },
  { value: 4, label: '清理一年之前日志数据' },
  { value: 5, label: '清理一千条以前日志数据' },
  { value: 6, label: '清理一万条以前日志数据' },
  { value: 7, label: '清理三万条以前日志数据' },
  { value: 8, label: '清理十万条以前日志数据' },
  { value: 9, label: '清理所有日志数据' }
]

const logStatusList: SelectOption<number>[] = [
  { value: -1, label: '全部' },
  { value: 1, label: '成功' },
  { value: 2, label: '失败' },
  { value: 3, label: '进行中' }
]

function getStatusLabel(code: number): string {
  return statusList.find((t) => t.value === code)?.label ?? '-'
}

function parseTriggerTimestamp(raw: string | number): number {
  if (typeof raw === 'number') return raw
  if (!raw) return 0
  const iso = raw.includes('T') ? raw : raw.replace(' ', 'T')
  const parsed = Date.parse(iso)
  if (!Number.isNaN(parsed)) return parsed
  const fallback = new Date(raw.replace(/-/g, '/')).getTime()
  return Number.isNaN(fallback) ? 0 : fallback
}

async function fetchData() {
  listLoading.value = true
  try {
    const param: Record<string, unknown> = {
      ...listQuery,
      jobId: Number(listQuery.jobId) || 0
    }
    const response = await logApi.getList(param)
    total.value = response?.content?.recordsTotal ?? 0
    list.value = response?.content?.data ?? []
  } finally {
    listLoading.value = false
  }
}

function handleFilter() {
  listQuery.current = 1
  void fetchData()
}

async function getExecutor() {
  const response = await jobApi.getExecutorList()
  const items = response?.content ?? []
  executorList.value = [{ id: 0, title: '全部' }, ...items]
  listQuery.jobGroup = 0
}

function handlerDelete() {
  dialogFormVisible.value = true
  nextTick(() => dataFormRef.value?.clearValidate())
}

async function deleteLog() {
  await logApi.clearLog(temp.jobGroup, temp.jobId, temp.deleteType)
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({
    title: '成功',
    message: '日志清理成功',
    type: 'success',
    duration: 2000
  })
}

function handleViewJobLog(row: JobLogItem) {
  logContent.value = ''
  jobLogQuery.fromLineNum = 1
  jobLogQuery.executorAddress = row.executorAddress || ''
  jobLogQuery.id = row.id
  jobLogQuery.triggerTime = parseTriggerTimestamp(row.triggerTime)
  dialogVisible.value = true
  void loadLog()
}

async function loadLog() {
  logLoading.value = true
  try {
    const response = await logApi.viewJobLog(
      jobLogQuery.executorAddress,
      jobLogQuery.triggerTime,
      jobLogQuery.id,
      jobLogQuery.fromLineNum
    )
    const content = response?.content?.logContent ?? ''
    if (content !== '\n') {
      logContent.value = content
    }
  } finally {
    logLoading.value = false
  }
}

async function killRunningJob(row: JobLogItem) {
  try {
    await ElMessageBox.confirm('确定终止该正在执行的任务吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await logApi.killJob(row)
    await fetchData()
    dialogFormVisible.value = false
    ElNotification({
      title: '成功',
      message: '任务终止成功',
      type: 'success',
      duration: 2000
    })
  } catch {
    // User cancelled
  }
}

watch(
  () => route.query.jobId,
  (qId) => {
    if (route.path !== '/datax/log/jobLog') return
    listQuery.jobId = qId ? String(qId) : ''
    listQuery.current = 1
    void fetchData()
  },
  { immediate: true }
)

onMounted(() => {
  void getExecutor()
})
</script>

<style lang="scss" scoped>
.log-container {
  margin-bottom: 12px;
  background: #f5f5f5;
  width: 100%;
  height: 450px;
  overflow: auto;
  border: 1px solid #dcdfe6;
  border-radius: 4px;

  pre {
    display: block;
    padding: 12px;
    margin: 0;
    word-break: break-all;
    word-wrap: break-word;
    color: #334851;
    background-color: #f5f5f5;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 13px;
  }
}
</style>
