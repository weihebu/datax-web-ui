<template>
  <div class="dashboard-editor-container">
    <PanelGroup
      :success-count="stats.successCount"
      :fail-count="stats.failCount"
      :running-count="stats.runningCount"
      @select="fetchChartInfo"
    />

    <el-row class="chart-card">
      <LineChart :chart-data="lineChartData" />
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import * as dashboardApi from '@/api/dashboard'
import PanelGroup from './components/PanelGroup.vue'
import LineChart, { type DashboardLineChartData } from './components/LineChart.vue'

defineOptions({ name: 'Dashboard' })

const stats = reactive({
  successCount: 0,
  failCount: 0,
  runningCount: 0
})

const lineChartData = reactive<DashboardLineChartData>({
  failData: [],
  successData: [],
  dayList: []
})

async function fetchChartInfo() {
  try {
    const response = await dashboardApi.chartInfo()
    const content = response?.content
    if (!content) return
    lineChartData.successData = content.triggerDayCountSucList || []
    lineChartData.failData = content.triggerDayCountFailList || []
    lineChartData.dayList = content.triggerDayList || []
    stats.successCount = Number(content.triggerCountSucTotal) || 0
    stats.failCount = Number(content.triggerCountFailTotal) || 0
    stats.runningCount = Number(content.triggerCountRunningTotal) || 0
  } catch {
    // Error toast is handled by Axios interceptor
  }
}

onMounted(() => {
  void fetchChartInfo()
})
</script>

<style lang="scss" scoped>
.dashboard-editor-container {
  padding: 24px 32px;
  background-color: rgb(240, 242, 245);
  min-height: calc(100vh - 84px);
  position: relative;

  .chart-card {
    background: #fff;
    padding: 16px 16px 0;
    margin-bottom: 32px;
    border-radius: 6px;
  }
}
</style>
