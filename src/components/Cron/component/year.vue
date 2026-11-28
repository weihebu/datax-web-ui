<template>
  <div class="cron-panel">
    <div class="cron-row">
      <el-radio v-model="type" value="1" size="small" border>每年</el-radio>
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="5" size="small" border>不指定</el-radio>
    </div>
    <div class="cron-row">
      <el-radio v-model="type" value="2" size="small" border>周期</el-radio>
      <span class="cron-text">从</span>
      <el-input-number v-model="cycle.start" :min="2000" :max="2099" size="small" style="width: 110px" @change="type = '2'" />
      <span class="cron-text">至</span>
      <el-input-number v-model="cycle.end" :min="2001" :max="2099" size="small" style="width: 110px" @change="type = '2'" />
      <span class="cron-text">年</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'

defineOptions({ name: 'CronYear' })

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

const currentYear = new Date().getFullYear()
const type = ref('5')
const cycle = reactive({ start: currentYear, end: currentYear + 1 })

const computedVal = computed(() => {
  switch (type.value) {
    case '1':
      return '*'
    case '2':
      return `${cycle.start}-${cycle.end}`
    default:
      return ''
  }
})

function parseValue(val?: string) {
  if (!val) {
    type.value = '5'
    return
  }
  if (val === '*') {
    type.value = '1'
  } else if (val.includes('-')) {
    const [s, e] = val.split('-')
    if (s !== undefined && e !== undefined) {
      type.value = '2'
      cycle.start = Number(s) || currentYear
      cycle.end = Number(e) || currentYear + 1
    }
  } else {
    type.value = '5'
  }
}

watch(
  () => props.modelValue,
  (val) => {
    if ((val || '') !== computedVal.value) parseValue(val)
  },
  { immediate: true }
)

watch(computedVal, (val) => {
  if (val !== (props.modelValue || '')) emit('update:modelValue', val)
})
</script>

<style scoped>
.cron-row {
  margin-bottom: 10px;
}

.cron-text {
  margin: 0 6px;
}
</style>
