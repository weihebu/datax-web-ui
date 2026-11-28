<template>
  <div class="app-container">
    <FieldMapper ref="mapperRef" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import FieldMapper from './components/fieldMapper.vue'

defineOptions({ name: 'Mapper' })

const mapperRef = ref<InstanceType<typeof FieldMapper> | null>(null)

function sendColumns(fromColumnsList: string[], toColumnsList: string[]) {
  mapperRef.value?.setColumns(fromColumnsList, toColumnsList)
}

function getLColumns(): string[] {
  return mapperRef.value?.getLColumns() ?? []
}

function getRColumns(): string[] {
  return mapperRef.value?.getRColumns() ?? []
}

defineExpose({
  sendColumns,
  getLColumns,
  getRColumns
})
</script>
