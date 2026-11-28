<template>
  <div ref="chartElRef" :class="className" :style="{ height, width }" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import echarts, { type ECharts } from '@/utils/echarts'
import { useChartResize } from '@/composables/useChartResize'

defineOptions({ name: 'LineChart' })

export interface DashboardLineChartData {
  failData: number[]
  successData: number[]
  dayList: string[]
}

const props = withDefaults(
  defineProps<{
    className?: string
    width?: string
    height?: string
    chartData: DashboardLineChartData
  }>(),
  {
    className: 'chart',
    width: '100%',
    height: '350px'
  }
)

const chartElRef = ref<HTMLDivElement | null>(null)
const chartInstance = shallowRef<ECharts | null>(null)

useChartResize(chartInstance)

function setOptions(data: DashboardLineChartData) {
  if (!chartInstance.value) return
  chartInstance.value.setOption({
    xAxis: {
      type: 'category',
      data: data.dayList || [],
      boundaryGap: false,
      axisTick: { show: false }
    },
    grid: {
      left: 16,
      right: 16,
      bottom: 20,
      top: 36,
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
      padding: [5, 10]
    },
    yAxis: {
      type: 'value',
      axisTick: { show: false }
    },
    legend: {
      data: ['失败', '成功']
    },
    series: [
      {
        name: '失败',
        type: 'line',
        smooth: true,
        itemStyle: { color: '#FF005A' },
        lineStyle: { color: '#FF005A', width: 2 },
        data: data.failData || [],
        animationDuration: 1800,
        animationEasing: 'cubicInOut'
      },
      {
        name: '成功',
        type: 'line',
        smooth: true,
        itemStyle: { color: '#3888fa' },
        lineStyle: { color: '#3888fa', width: 2 },
        areaStyle: { color: '#f3f8ff' },
        data: data.successData || [],
        animationDuration: 1800,
        animationEasing: 'quadraticOut'
      }
    ]
  })
}

watch(
  () => props.chartData,
  (val) => {
    setOptions(val)
  },
  { deep: true }
)

onMounted(() => {
  if (!chartElRef.value) return
  chartInstance.value = echarts.init(chartElRef.value)
  setOptions(props.chartData)
})

onBeforeUnmount(() => {
  chartInstance.value?.dispose()
  chartInstance.value = null
})
</script>
