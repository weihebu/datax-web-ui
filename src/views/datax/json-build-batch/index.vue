<template>
  <div class="app-container">
    <div class="build-container">
      <el-steps :active="active - 1" finish-status="success">
        <el-step title="步骤 1" description="构建 reader" />
        <el-step title="步骤 2" description="构建 writer" />
        <el-step title="步骤 3" description="表映射" />
        <el-step title="步骤 4" description="批量创建" />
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
          <el-button type="primary" @click="handleJobTemplateSelectDrawer">
            {{ selectedTemplateLabel || '1. 选择模板' }}
          </el-button>
          <el-button type="primary" @click="createJob">2. 批量创建任务</el-button>
          <span class="step-hint">（步骤：选择模板 → 批量创建任务）</span>
        </div>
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
        <el-button v-show="active !== 4" type="primary" @click="next">下一步</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
import * as jobTemplateApi from '@/api/datax-job-template'
import * as jobApi from '@/api/datax-job-info'
import Pagination from '@/components/Pagination/index.vue'
import type { JobTemplate, SelectOption } from '@/types/datax'
import Reader from './reader.vue'
import Writer from './writer.vue'
import Mapper from './mapper.vue'

defineOptions({ name: 'JsonBuildBatch' })

const readerRef = ref<InstanceType<typeof Reader> | null>(null)
const writerRef = ref<InstanceType<typeof Writer> | null>(null)
const mapperRef = ref<InstanceType<typeof Mapper> | null>(null)

const active = ref(1)
const selectedTemplateLabel = ref('')
const selectedTemplateId = ref<number>(0)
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

function getRouteStrategyLabel(val?: string): string {
  return routeStrategies.find((t) => t.value === val)?.label ?? (val || '-')
}

function next() {
  const fromTableList = readerRef.value?.getData().tables ?? []
  const toTableList = writerRef.value?.getData().tables ?? []

  if (active.value === 1) {
    active.value++
    return
  }
  if (active.value === 2) {
    mapperRef.value?.sendTables(fromTableList, toTableList)
  }
  if (active.value < 4) {
    active.value++
  }
}

function last() {
  if (active.value > 1) {
    active.value--
  }
}

async function createJob() {
  if (!selectedTemplateId.value) {
    ElMessage.warning('请先选择任务模板')
    return
  }
  const readerData = readerRef.value?.getData()
  const writeData = writerRef.value?.getData()
  const readerTables = mapperRef.value?.getLTables() ?? []
  const writerTables = mapperRef.value?.getRTables() ?? []

  if (!readerData?.datasourceId) {
    ElMessage.warning('请先在步骤 1 选择 Reader 数据源')
    return
  }
  if (!writeData?.datasourceId) {
    ElMessage.warning('请先在步骤 2 选择 Writer 数据源')
    return
  }
  if (readerTables.length === 0 || writerTables.length === 0) {
    ElMessage.warning('请先选择源表和目标表')
    return
  }
  if (readerTables.length !== writerTables.length) {
    ElMessage.warning(`源表数量（${readerTables.length}）与目标表数量（${writerTables.length}）不一致，请检查表映射`)
    return
  }

  const payload = {
    readerDatasourceId: readerData.datasourceId,
    readerTables,
    writerDatasourceId: writeData.datasourceId,
    writerTables,
    rdbmsReader: {
      readerSplitPk: readerData.splitPk
    },
    rdbmsWriter: {},
    templateId: selectedTemplateId.value
  }

  await jobApi.batchAddJob(payload)
  ElNotification({
    title: '成功',
    message: '批量创建任务成功',
    type: 'success',
    duration: 2000
  })
  active.value = 1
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
  if (!val || val.id === undefined) return
  selectedTemplateId.value = val.id
  selectedTemplateLabel.value = `${val.id}(${val.jobDesc})`
  jobTemplateSelectDrawer.value = false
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
