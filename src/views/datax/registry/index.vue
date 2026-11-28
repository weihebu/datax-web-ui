<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.registryKey"
        clearable
        placeholder="执行器"
        style="width: 200px"
        class="filter-item"
        @keyup.enter="handleFilter"
      />
      <el-button v-waves class="filter-item" type="primary" :icon="Search" @click="handleFilter">
        搜索
      </el-button>
    </div>

    <el-empty v-if="!listLoading && list.length === 0" description="暂无注册节点数据" />

    <div v-for="item in list" :key="item.id" class="registry-card">
      <div class="card-header">
        <span>执行器：{{ item.registryKey }}</span>
        <span>注册地址：{{ item.registryValue }}</span>
        <span class="update-time">更新时间：{{ item.updateTime }}</span>
      </div>
      <div class="gauge-row">
        <div :ref="(el) => setChartEl(`cpu-${item.id}`, el as HTMLElement | null)" class="gauge-box" />
        <div :ref="(el) => setChartEl(`mem-${item.id}`, el as HTMLElement | null)" class="gauge-box" />
        <div class="gauge-box load-average">
          <p class="title">平均负载</p>
          <p class="number">{{ item.loadAverage >= 0 ? item.loadAverage : 0 }}</p>
        </div>
      </div>
    </div>

    <Pagination
      v-show="total > 0"
      :total="total"
      v-model:page="listQuery.current"
      v-model:limit="listQuery.size"
      @pagination="fetchData"
    />
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { Search } from '@element-plus/icons-vue'
import echarts, { type DataxChartOption, type ECharts } from '@/utils/echarts'
import { getList } from '@/api/datax-registry'
import Pagination from '@/components/Pagination/index.vue'
import type { RegistryRecord } from '@/types/datax'

defineOptions({ name: 'Registry' })

const list = ref<RegistryRecord[]>([])
const listLoading = ref(true)
const total = ref(0)
const listQuery = reactive({
  current: 1,
  size: 10,
  registryKey: ''
})

const chartDomMap = new Map<string, HTMLElement>()
const chartInstances: ECharts[] = []
let sidebarElm: Element | null = null

function setChartEl(key: string, el: HTMLElement | null) {
  if (el) {
    chartDomMap.set(key, el)
  } else {
    chartDomMap.delete(key)
  }
}

function disposeAllCharts() {
  while (chartInstances.length > 0) {
    chartInstances.pop()?.dispose()
  }
}

function buildGaugeOption(titleText: string, value: number): DataxChartOption {
  return {
    title: {
      text: titleText,
      left: 'center'
    },
    tooltip: {
      formatter: '{a} <br/>{b} : {c}%'
    },
    series: [
      {
        name: titleText,
        type: 'gauge',
        max: 100,
        radius: '75%',
        startAngle: 215,
        endAngle: -35,
        detail: {
          formatter: '{value}%',
          fontSize: 18
        },
        data: [{ value: Number(value) || 0, name: '' }]
      }
    ]
  }
}

function renderCharts() {
  disposeAllCharts()
  for (const item of list.value) {
    const cpuEl = chartDomMap.get(`cpu-${item.id}`)
    if (cpuEl) {
      const cpuChart = echarts.init(cpuEl)
      cpuChart.setOption(buildGaugeOption('CPU使用率', item.cpuUsage))
      chartInstances.push(cpuChart)
    }
    const memEl = chartDomMap.get(`mem-${item.id}`)
    if (memEl) {
      const memChart = echarts.init(memEl)
      memChart.setOption(buildGaugeOption('内存使用率', item.memoryUsage))
      chartInstances.push(memChart)
    }
  }
}

function handleResize() {
  for (const chart of chartInstances) {
    chart.resize()
  }
}

function handleSidebarTransition(e: Event) {
  if ((e as TransitionEvent).propertyName === 'width') {
    handleResize()
  }
}

async function fetchData() {
  listLoading.value = true
  disposeAllCharts()
  list.value = []
  try {
    const response = await getList({
      current: listQuery.current,
      size: listQuery.size,
      registryKey: listQuery.registryKey || undefined
    })
    total.value = response?.total ?? 0
    list.value = response?.records ?? []
    await nextTick()
    renderCharts()
  } finally {
    listLoading.value = false
  }
}

function handleFilter() {
  listQuery.current = 1
  void fetchData()
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
  sidebarElm = document.getElementsByClassName('sidebar-container')[0] || null
  sidebarElm?.addEventListener('transitionend', handleSidebarTransition)
  void fetchData()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  sidebarElm?.removeEventListener('transitionend', handleSidebarTransition)
  sidebarElm = null
  disposeAllCharts()
})
</script>

<style lang="scss" scoped>
.registry-card {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 16px;

  .card-header {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    font-size: 14px;
    color: #606266;
    padding-bottom: 12px;
    border-bottom: 1px solid #f0f2f5;

    .update-time {
      margin-left: auto;
    }
  }

  .gauge-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    padding-top: 12px;
  }

  .gauge-box {
    width: 33.33%;
    min-width: 260px;
    height: 280px;
  }

  .load-average {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    .title {
      font-size: 18px;
      font-weight: bold;
      color: #303133;
      margin: 0 0 12px;
    }

    .number {
      font-size: 48px;
      color: #3d90d0;
      margin: 0;
    }
  }
}
</style>
