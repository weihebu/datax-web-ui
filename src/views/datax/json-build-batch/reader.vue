<template>
  <div class="app-container">
    <TableReader ref="tableReaderRef" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TableReader, { type BatchReaderForm } from './reader/tableReader.vue'

defineOptions({ name: 'BatchReader' })

const tableReaderRef = ref<InstanceType<typeof TableReader> | null>(null)

function getData(): BatchReaderForm {
  return (
    tableReaderRef.value?.getData() ?? {
      datasourceId: undefined,
      tables: [],
      splitPk: '',
      tableSchema: ''
    }
  )
}

defineExpose({ getData })
</script>
