<template>
  <div class="app-container">
    <div class="build-container">
      <el-steps :active="active - 1" finish-status="success">
        <el-step title="步骤 1" description="构建 reader" />
        <el-step title="步骤 2" description="构建 writer" />
        <el-step title="步骤 3" description="字段映射" />
        <el-step title="步骤 4" description="构建" />
      </el-steps>

      <div v-show="active === 1" class="step-panel">
        <Reader ref="readerRef" />
      </div>
      <div v-show="active === 2" class="step-panel">
        <Writer ref="writerRef" />
      </div>
      <div v-show="active === 3" class="step-panel">
        <Mapper ref="mapperRef" />
      </div>
      <div v-show="active === 4" class="step-panel">
        <div class="step4-actions">
          <el-button type="primary" @click="buildJson">1. 构建</el-button>
          <el-button type="primary" @click="handleJobTemplateSelectDrawer">
            {{ selectedTemplateLabel || '2. 选择模板' }}
          </el-button>
          <el-button type="info" @click="handleCopy">复制 JSON</el-button>
          <span class="step-hint">（步骤：构建 → 选择模板 → 下一步）</span>
        </div>

        <JsonEditor v-show="active === 4" v-model="configJson" min-height="360px" />
      </div>

      <el-drawer
        title="选择模板"
        v-model="jobTemplateSelectDrawer"
        direction="rtl"
        size="50%"
        destroy-on-close
      >
        <el-table
          v-loading="listLoading"
          :data="list"
          element-loading-text="Loading"
          border
          fit
          highlight-current-row
          @current-change="handleCurrentChange"
        >
          <el-table-column align="center" label="任务ID" width="80">
            <template #default="{ row }">{{ row.id }}</template>
          </el-table-column>
          <el-table-column label="任务描述" align="center">
            <template #default="{ row }">{{ row.jobDesc }}</template>
          </el-table-column>
          <el-table-column label="所属项目" align="center" width="120">
            <template #default="{ row }">{{ row.projectName }}</template>
          </el-table-column>
          <el-table-column label="Cron" align="center">
            <template #default="{ row }">{{ row.jobCron }}</template>
          </el-table-column>
          <el-table-column label="路由策略" align="center">
            <template #default="{ row }">{{ getRouteStrategyLabel(row.executorRouteStrategy) }}</template>
          </el-table-column>
        </el-table>
        <Pagination
          v-show="total > 0"
          :total="total"
          v-model:page="listQuery.current"
          v-model:limit="listQuery.size"
          @pagination="fetchData"
        />
      </el-drawer>

      <div class="step-nav">
        <el-button :disabled="active === 1" @click="last">上一步</el-button>
        <el-button type="primary" @click="next">{{ active === 4 ? '创建任务' : '下一步' }}</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { provide, reactive, ref } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
import * as dataxJsonApi from '@/api/datax-json'
import * as jobTemplateApi from '@/api/datax-job-template'
import * as jobApi from '@/api/datax-job-info'
import Pagination from '@/components/Pagination/index.vue'
import JsonEditor from '@/components/JsonEditor/index.vue'
import { copyToClipboard } from '@/utils/clipboard'
import { isJSON } from '@/utils/validate'
import type { JobTemplate, SelectOption } from '@/types/datax'
import Reader from './reader.vue'
import Writer from './writer.vue'
import Mapper from './mapper.vue'
import { jsonBuildContextKey, type ReaderFormData } from './context'

defineOptions({ name: 'JsonBuild' })

const readerRef = ref<InstanceType<typeof Reader> | null>(null)
const writerRef = ref<InstanceType<typeof Writer> | null>(null)
const mapperRef = ref<InstanceType<typeof Mapper> | null>(null)

const readerDatasourceId = ref<number | undefined>(undefined)
const writerDatasourceId = ref<number | undefined>(undefined)

function getReaderData(): ReaderFormData {
  return readerRef.value?.getData() ?? { datasourceId: undefined, tableName: '', columns: [] }
}

provide(jsonBuildContextKey, {
  readerDatasourceId,
  writerDatasourceId,
  getReaderData
})

const configJson = ref('')
const active = ref(1)
const selectedTemplateLabel = ref('')
const jobTemplateSelectDrawer = ref(false)
const list = ref<JobTemplate[]>([])
const listLoading = ref(false)
const total = ref(0)

const listQuery = reactive({
  current: 1,
  size: 10,
  jobGroup: 0,
  triggerStatus: -1,
  jobDesc: '',
  executorHandler: '',
  userId: 0
})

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

const temp = reactive<Record<string, unknown>>({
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
  executorHandler: 'executorJobHandler',
  glueType: 'BEAN',
  jobJson: '',
  executorParam: '',
  replaceParam: '',
  jvmParam: '',
  incStartTime: ''
})

function getRouteStrategyLabel(val?: string): string {
  return routeStrategies.find((t) => t.value === val)?.label ?? (val || '-')
}

async function next() {
  const fromColumnList = getReaderData().columns
  const toColumnsList = writerRef.value?.getData().columns ?? []

  if (active.value === 1) {
    active.value++
    return
  }

  if (active.value === 2) {
    mapperRef.value?.sendColumns(fromColumnList, toColumnsList)
    active.value++
    return
  }

  if (active.value === 4) {
    if (!configJson.value) {
      ElMessage.warning('请先点击“1. 构建”生成 JSON 配置')
      return
    }
    if (!isJSON(configJson.value)) {
      ElMessage.warning('JSON 格式错误，请检查配置内容')
      return
    }
    if (!temp.jobGroup) {
      ElMessage.warning('请先选择任务模板')
      return
    }
    temp.jobJson = configJson.value
    await jobApi.createJob({ ...temp })
    ElNotification({
      title: '成功',
      message: '任务创建成功',
      type: 'success',
      duration: 2000
    })
    active.value = 1
  } else {
    active.value++
  }
}

function last() {
  if (active.value > 1) {
    active.value--
  }
}

async function buildJson() {
  const readerData = getReaderData()
  const writeData = writerRef.value?.getData() ?? { datasourceId: undefined, tableName: '', columns: [] }
  const readerColumns = mapperRef.value?.getLColumns() ?? []
  const writerColumns = mapperRef.value?.getRColumns() ?? []

  const payload = {
    readerDatasourceId: readerData.datasourceId,
    readerTables: [readerData.tableName],
    readerColumns,
    writerDatasourceId: writeData.datasourceId,
    writerTables: [writeData.tableName],
    writerColumns,
    hiveReader: {
      readerPath: readerData.path,
      readerDefaultFS: readerData.defaultFS,
      readerFileType: readerData.fileType,
      readerFieldDelimiter: readerData.fieldDelimiter,
      readerSkipHeader: readerData.skipHeader
    },
    hiveWriter: {
      writerDefaultFS: writeData.defaultFS,
      writerFileType: writeData.fileType,
      writerPath: writeData.path,
      writerFileName: writeData.fileName,
      writeMode: writeData.writeMode,
      writeFieldDelimiter: writeData.fieldDelimiter
    },
    rdbmsReader: {
      readerSplitPk: readerData.splitPk,
      whereParams: readerData.where,
      querySql: readerData.querySql
    },
    rdbmsWriter: {
      preSql: writeData.preSql,
      postSql: writeData.postSql
    },
    hbaseReader: {
      readerMode: readerData.mode,
      readerMaxVersion: readerData.maxVersion,
      readerRange: readerData.range
    },
    hbaseWriter: {
      writerMode: writeData.mode,
      writerRowkeyColumn: writeData.rowkeyColumn,
      writerVersionColumn: writeData.versionColumn,
      writeNullMode: writeData.nullMode
    },
    mongoDBReader: {},
    mongoDBWriter: {
      upsertInfo: writeData.upsertInfo
    }
  }

  const response = await dataxJsonApi.buildJobJson(payload)
  try {
    configJson.value =
      typeof response === 'string'
        ? JSON.stringify(JSON.parse(response), null, 2)
        : JSON.stringify(response, null, 2)
  } catch {
    configJson.value = String(response ?? '')
  }
}

function handleCopy() {
  if (!configJson.value) {
    ElMessage.warning('暂无可复制的 JSON 内容')
    return
  }
  void copyToClipboard(configJson.value)
}

function handleJobTemplateSelectDrawer() {
  jobTemplateSelectDrawer.value = !jobTemplateSelectDrawer.value
  if (jobTemplateSelectDrawer.value) {
    void fetchData()
  }
}

async function fetchData() {
  listLoading.value = true
  try {
    const response = await jobTemplateApi.getList({ ...listQuery })
    total.value = response?.content?.recordsTotal ?? 0
    list.value = response?.content?.data ?? []
  } finally {
    listLoading.value = false
  }
}

function handleCurrentChange(val: JobTemplate | null) {
  if (!val) return
  Object.assign(temp, val)
  temp.id = undefined
  temp.jobDesc = getReaderData().tableName || val.jobDesc
  jobTemplateSelectDrawer.value = false
  selectedTemplateLabel.value = `${val.id}(${val.jobDesc})`
}
</script>

<style lang="scss" scoped>
.step-panel {
  margin-top: 20px;
}

.step4-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.step-hint {
  font-size: 13px;
  color: #909399;
}

.step-nav {
  margin-top: 16px;
  display: flex;
  gap: 10px;
}
</style>
