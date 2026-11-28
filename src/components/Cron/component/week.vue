<template>
  <div class="cron-panel">
    <div class="cron-row">
      <el-radio v-model="type" value="1" size="small" border>每周</el-radio>
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="5" size="small" border>不指定</el-radio>
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="2" size="small" border>周期</el-radio>
      <span class="cron-text">从星期</span>
      <el-input-number v-model="cycle.start" :min="1" :max="7" size="small" style="width: 100px" @change="type = '2'" />
      <span class="cron-text">至星期</span>
      <el-input-number v-model="cycle.end" :min="2" :max="7" size="small" style="width: 100px" @change="type = '2'" />
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="3" size="small" border>循环</el-radio>
      <span class="cron-text">从星期</span>
      <el-input-number v-model="loop.start" :min="1" :max="7" size="small" style="width: 100px" @change="type = '3'" />
      <span class="cron-text">开始，每</span>
      <el-input-number v-model="loop.end" :min="1" :max="7" size="small" style="width: 100px" @change="type = '3'" />
      <span class="cron-text">天执行一次</span>
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="7" size="small" border>指定周</el-radio>
      <span class="cron-text">本月第</span>
      <el-input-number v-model="week.start" :min="1" :max="4" size="small" style="width: 100px" @change="type = '7'" />
      <span class="cron-text">周，星期</span>
      <el-input-number v-model="week.end" :min="1" :max="7" size="small" style="width: 100px" @change="type = '7'" />
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="6" size="small" border>本月最后一个</el-radio>
      <span class="cron-text">星期</span>
      <el-input-number v-model="last" :min="1" :max="7" size="small" style="width: 100px" @change="type = '6'" />
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="4" size="small" border>指定</el-radio>
      <el-checkbox-group v-model="appoint" class="cron-checkbox-grid" @change="type = '4'">
        <el-checkbox v-for="n in values" :key="n" :value="n">{{ n }}</el-checkbox>
      </el-checkbox-group>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'

defineOptions({ name: 'CronWeek' })

const props = withDefaults(
  defineProps<{
    modelValue?: string
  }>(),
  {
    modelValue: '?'
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const values = ['1', '2', '3', '4', '5', '6', '7']
const type = ref('5')
const cycle = reactive({ start: 1, end: 2 })
const loop = reactive({ start: 1, end: 1 })
const week = reactive({ start: 1, end: 1 })
const last = ref(1)
const appoint = ref<string[]>([])

const computedVal = computed(() => {
  switch (type.value) {
    case '1':
      return '*'
    case '2':
      return `${cycle.start}-${cycle.end}`
    case '3':
      return `${loop.start}/${loop.end}`
    case '4':
      return appoint.value.length > 0 ? appoint.value.join(',') : '?'
    case '6':
      return `${last.value}L`
    case '7':
      return `${week.start}#${week.end}`
    default:
      return '?'
  }
})

function parseValue(val?: string) {
  if (!val) return
  if (val === '?') {
    type.value = '5'
  } else if (val.includes('-')) {
    const [s, e] = val.split('-')
    if (s !== undefined && e !== undefined) {
      type.value = '2'
      cycle.start = Number(s) || 1
      cycle.end = Number(e) || 2
    }
  } else if (val.includes('/')) {
    const [s, e] = val.split('/')
    if (s !== undefined && e !== undefined) {
      type.value = '3'
      loop.start = Number(s) || 1
      loop.end = Number(e) || 1
    }
  } else if (val.includes('*')) {
    type.value = '1'
  } else if (val.includes('L')) {
    type.value = '6'
    last.value = Number(val.replace('L', '')) || 1
  } else if (val.includes('#')) {
    const [s, e] = val.split('#')
    if (s !== undefined && e !== undefined) {
      type.value = '7'
      week.start = Number(s) || 1
      week.end = Number(e) || 1
    }
  } else {
    type.value = '4'
    appoint.value = val
      .split(',')
      .map((item) => String(Number(item)))
      .filter((item) => values.includes(item))
  }
}

watch(
  () => props.modelValue,
  (val) => {
    if (val !== computedVal.value) parseValue(val)
  },
  { immediate: true }
)

watch(computedVal, (val) => {
  if (val !== props.modelValue) emit('update:modelValue', val)
})
</script>

<style scoped>
.cron-row {
  margin-bottom: 10px;
}

.cron-text {
  margin: 0 6px;
}

.cron-checkbox-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(46px, 1fr));
  gap: 4px;
  margin-top: 8px;
  padding-left: 12px;
}
</style>
