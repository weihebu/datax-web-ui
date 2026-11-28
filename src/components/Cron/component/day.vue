<template>
  <div class="cron-panel">
    <div class="cron-row">
      <el-radio v-model="type" value="1" size="small" border>每日</el-radio>
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="5" size="small" border>不指定</el-radio>
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="2" size="small" border>周期</el-radio>
      <span class="cron-text">从</span>
      <el-input-number v-model="cycle.start" :min="1" :max="31" size="small" style="width: 100px" @change="type = '2'" />
      <span class="cron-text">至</span>
      <el-input-number v-model="cycle.end" :min="2" :max="31" size="small" style="width: 100px" @change="type = '2'" />
      <span class="cron-text">日</span>
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="3" size="small" border>循环</el-radio>
      <span class="cron-text">从</span>
      <el-input-number v-model="loop.start" :min="1" :max="31" size="small" style="width: 100px" @change="type = '3'" />
      <span class="cron-text">日开始，每</span>
      <el-input-number v-model="loop.end" :min="1" :max="31" size="small" style="width: 100px" @change="type = '3'" />
      <span class="cron-text">日执行一次</span>
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="8" size="small" border>工作日</el-radio>
      <span class="cron-text">本月</span>
      <el-input-number v-model="work" :min="1" :max="31" size="small" style="width: 100px" @change="type = '8'" />
      <span class="cron-text">号，最近的工作日</span>
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="6" size="small" border>本月最后一天</el-radio>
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

defineOptions({ name: 'CronDay' })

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

const values = Array.from({ length: 31 }, (_, idx) => String(idx + 1).padStart(2, '0'))
const type = ref('5')
const cycle = reactive({ start: 1, end: 2 })
const loop = reactive({ start: 1, end: 1 })
const work = ref(1)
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
      return appoint.value.length > 0 ? appoint.value.join(',') : '*'
    case '6':
      return 'L'
    case '8':
      return `${work.value}W`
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
  } else if (val.includes('W')) {
    type.value = '8'
    work.value = Number(val.replace('W', '')) || 1
  } else {
    type.value = '4'
    appoint.value = val
      .split(',')
      .map((item) => item.trim().padStart(2, '0'))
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
  grid-template-columns: repeat(10, minmax(46px, 1fr));
  gap: 4px;
  margin-top: 8px;
  padding-left: 12px;
}
</style>
