<template>
  <div class="safe-log-content">
    <template v-if="lines.length > 0">
      <div v-for="(line, idx) in lines" :key="idx" class="safe-log-line">{{ line }}</div>
    </template>
    <span v-else class="safe-log-empty">-</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { extractSafeLogLines } from '@/utils/security'

defineOptions({ name: 'SafeLogContent' })

const props = defineProps<{
  content?: string | null
}>()

const lines = computed(() => extractSafeLogLines(props.content))
</script>

<style scoped>
.safe-log-content {
  max-height: 360px;
  overflow-y: auto;
  font-size: 13px;
  line-height: 1.6;
  color: #303133;
  word-break: break-word;
}

.safe-log-line {
  min-height: 1em;
}

.safe-log-empty {
  color: #909399;
}
</style>
