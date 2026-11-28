<template>
  <el-scrollbar
    ref="scrollContainerRef"
    :vertical="false"
    class="scroll-container"
    @wheel.prevent="handleScroll"
  >
    <slot />
  </el-scrollbar>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { ElScrollbar } from 'element-plus'

defineOptions({ name: 'ScrollPane' })

const tagAndTagSpacing = 4
const scrollContainerRef = ref<InstanceType<typeof ElScrollbar> | null>(null)

function getScrollWrapper(): HTMLElement | null {
  return scrollContainerRef.value?.wrapRef ?? null
}

function handleScroll(e: WheelEvent) {
  const eventDelta = -e.deltaY * 40
  const wrapper = getScrollWrapper()
  if (wrapper) {
    wrapper.scrollLeft += eventDelta / 4
  }
}

function moveToTarget(currentEl: HTMLElement | null) {
  const wrapper = getScrollWrapper()
  if (!wrapper || !currentEl) return

  const containerWidth = wrapper.offsetWidth
  const targetLeft = currentEl.offsetLeft
  const targetRight = targetLeft + currentEl.offsetWidth

  if (targetRight > wrapper.scrollLeft + containerWidth) {
    wrapper.scrollLeft = targetRight - containerWidth + tagAndTagSpacing
  } else if (targetLeft < wrapper.scrollLeft) {
    wrapper.scrollLeft = Math.max(0, targetLeft - tagAndTagSpacing)
  }
}

defineExpose({ moveToTarget })
</script>

<style lang="scss" scoped>
.scroll-container {
  white-space: nowrap;
  position: relative;
  overflow: hidden;
  width: 100%;

  :deep(.el-scrollbar__bar) {
    bottom: 0;
  }

  :deep(.el-scrollbar__wrap) {
    height: 49px;
  }
}
</style>
