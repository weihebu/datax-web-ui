<template>
  <div class="app-container">
    <TableMapper ref="mapperRef" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TableMapper from './components/tableMapper.vue'

defineOptions({ name: 'BatchMapper' })

const mapperRef = ref<InstanceType<typeof TableMapper> | null>(null)

function sendTables(fromTablesList: string[], toTablesList: string[]) {
  mapperRef.value?.setTables(fromTablesList, toTablesList)
}

function getLTables(): string[] {
  return mapperRef.value?.getLTables() ?? []
}

function getRTables(): string[] {
  return mapperRef.value?.getRTables() ?? []
}

defineExpose({
  sendTables,
  getLTables,
  getRTables
})
</script>
