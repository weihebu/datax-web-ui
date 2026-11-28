<template>
  <span>{{ displayValue }}</span>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'

defineOptions({ name: 'CountTo' })

const props = withDefaults(
  defineProps<{
    startVal?: number
    endVal: number
    duration?: number
    decimals?: number
    separator?: string
  }>(),
  {
    startVal: 0,
    duration: 1500,
    decimals: 0,
    separator: ','
  }
)

const currentVal = ref(props.startVal)
let rafId: number | null = null

function formatNumber(num: number): string {
  const fixed = num.toFixed(props.decimals)
  const [intPart, decPart] = fixed.split('.')
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, props.separator)
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt
}

const displayValue = ref(formatNumber(props.startVal))

function animate(from: number, to: number) {
  if (rafId !== null) cancelAnimationFrame(rafId)
  const safeFrom = Number.isFinite(from) ? from : 0
  const safeTo = Number.isFinite(to) ? to : 0
  if (props.duration <= 0 || safeFrom === safeTo) {
    currentVal.value = safeTo
    displayValue.value = formatNumber(safeTo)
    return
  }
  const startTime = performance.now()
  const step = (now: number) => {
    const progress = Math.min((now - startTime) / props.duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    const value = safeFrom + (safeTo - safeFrom) * eased
    currentVal.value = value
    displayValue.value = formatNumber(value)
    if (progress < 1) {
      rafId = requestAnimationFrame(step)
    } else {
      rafId = null
    }
  }
  rafId = requestAnimationFrame(step)
}

watch(
  () => props.endVal,
  (nextVal, prevVal) => {
    animate(prevVal ?? props.startVal, nextVal)
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
})
</script>
