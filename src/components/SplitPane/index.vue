<template>
  <div ref="containerRef" class="split-pane-container">
    <div class="split-pane-left" :style="{ width: `${percent}%` }">
      <slot name="paneL" />
    </div>
    <div class="split-pane-resizer" @mousedown="startDrag" />
    <div class="split-pane-right" :style="{ width: `${100 - percent}%` }">
      <slot name="paneR" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

defineOptions({ name: 'SplitPane' })

const props = withDefaults(
  defineProps<{
    defaultPercent?: number
    minPercent?: number
  }>(),
  {
    defaultPercent: 50,
    minPercent: 15
  }
)

const emit = defineEmits<{
  (e: 'resize', percent: number): void
}>()

const containerRef = ref<HTMLElement | null>(null)
const percent = ref(props.defaultPercent)

function onMouseMove(e: MouseEvent) {
  if (!containerRef.value) return
  const rect = containerRef.value.getBoundingClientRect()
  if (rect.width <= 0) return
  const next = ((e.clientX - rect.left) / rect.width) * 100
  const clamped = Math.min(100 - props.minPercent, Math.max(props.minPercent, next))
  percent.value = Math.round(clamped * 100) / 100
  emit('resize', percent.value)
}

function stopDrag() {
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseup', stopDrag)
  document.body.style.userSelect = ''
}

function startDrag() {
  document.body.style.userSelect = 'none'
  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', stopDrag)
}

onBeforeUnmount(stopDrag)
</script>

<style lang="scss" scoped>
.split-pane-container {
  display: flex;
  width: 100%;
  height: 100%;
  position: relative;
}

.split-pane-left,
.split-pane-right {
  height: 100%;
  overflow: auto;
}

.split-pane-resizer {
  width: 8px;
  cursor: col-resize;
  background: #e4e7ed;
  flex-shrink: 0;
  transition: background-color 0.2s;

  &:hover {
    background: #409eff;
  }
}
</style>
