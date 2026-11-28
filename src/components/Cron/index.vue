<template>
  <div class="cron">
    <el-tabs v-model="activeName">
      <el-tab-pane label="秒" name="s">
        <SecondAndMinute v-model="sVal" label="秒" />
      </el-tab-pane>
      <el-tab-pane label="分" name="m">
        <SecondAndMinute v-model="mVal" label="分" />
      </el-tab-pane>
      <el-tab-pane label="时" name="h">
        <Hour v-model="hVal" />
      </el-tab-pane>
      <el-tab-pane label="日" name="d">
        <Day v-model="dVal" />
      </el-tab-pane>
      <el-tab-pane label="月" name="month">
        <Month v-model="monthVal" />
      </el-tab-pane>
      <el-tab-pane label="周" name="week">
        <Week v-model="weekVal" />
      </el-tab-pane>
      <el-tab-pane label="年" name="year">
        <Year v-model="yearVal" />
      </el-tab-pane>
    </el-tabs>

    <el-table :data="tableData" size="small" border style="width: 100%">
      <el-table-column prop="sVal" label="秒" width="75" />
      <el-table-column prop="mVal" label="分" width="75" />
      <el-table-column prop="hVal" label="时" width="75" />
      <el-table-column prop="dVal" label="日" width="75" />
      <el-table-column prop="monthVal" label="月" width="75" />
      <el-table-column prop="weekVal" label="周" width="75" />
      <el-table-column prop="yearVal" label="年" />
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import SecondAndMinute from './component/secondAndMinute.vue'
import Hour from './component/hour.vue'
import Day from './component/day.vue'
import Month from './component/month.vue'
import Week from './component/week.vue'
import Year from './component/year.vue'

defineOptions({ name: 'CronEditor' })

const props = withDefaults(
  defineProps<{
    modelValue?: string
  }>(),
  {
    modelValue: ''
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const activeName = ref('s')
const sVal = ref('*')
const mVal = ref('*')
const hVal = ref('*')
const dVal = ref('*')
const monthVal = ref('*')
const weekVal = ref('?')
const yearVal = ref('')

const tableData = computed(() => [
  {
    sVal: sVal.value,
    mVal: mVal.value,
    hVal: hVal.value,
    dVal: dVal.value,
    monthVal: monthVal.value,
    weekVal: weekVal.value,
    yearVal: yearVal.value
  }
])

const cronExpression = computed(() => {
  if (!dVal.value && !weekVal.value) return ''
  const parts = [sVal.value, mVal.value, hVal.value, dVal.value, monthVal.value, weekVal.value]
  if (yearVal.value && yearVal.value.trim()) {
    parts.push(yearVal.value.trim())
  }
  return parts.join(' ').trim()
})

function resetFields() {
  sVal.value = '*'
  mVal.value = '*'
  hVal.value = '*'
  dVal.value = '*'
  monthVal.value = '*'
  weekVal.value = '?'
  yearVal.value = ''
}

function parseCron(raw?: string) {
  if (!raw || !raw.trim()) {
    resetFields()
    return
  }
  const arrays = raw.trim().split(/\s+/)
  if (arrays.length < 6) return
  sVal.value = arrays[0] || '*'
  mVal.value = arrays[1] || '*'
  hVal.value = arrays[2] || '*'
  dVal.value = arrays[3] || '*'
  monthVal.value = arrays[4] || '*'
  weekVal.value = arrays[5] || '?'
  yearVal.value = arrays[6] ?? ''
}

watch(
  () => props.modelValue,
  (val) => {
    if (!val || !val.trim()) {
      resetFields()
    } else if (val.trim() !== cronExpression.value) {
      parseCron(val)
    }
  },
  { immediate: true }
)

watch([dVal, weekVal], ([d, w], [prevD, prevW]) => {
  if (!d && !w) return
  if (d === '?' && w === '?') {
    ElMessage.error('日期与星期不可以同时为“不指定”')
  } else if (d !== '?' && w !== '?') {
    if (d !== prevD) {
      weekVal.value = '?'
    } else if (w !== prevW) {
      dVal.value = '?'
    } else {
      ElMessage.error('日期与星期必须有一个为“不指定”')
    }
  }
})

watch(cronExpression, (nextVal) => {
  if (nextVal && nextVal !== (props.modelValue || '').trim()) {
    emit('update:modelValue', nextVal)
  }
})
</script>

<style scoped>
.cron {
  text-align: left;
  padding: 10px;
  background: #fff;
  border: 1px solid #dcdfe6;
  box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.12), 0 0 6px 0 rgba(0, 0, 0, 0.04);
}
</style>
