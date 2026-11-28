<template>
  <div class="app-container">
    <TableWriter ref="tableWriterRef" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TableWriter, { type BatchWriterForm } from './writer/tableWriter.vue'

defineOptions({ name: 'BatchWriter' })

const tableWriterRef = ref<InstanceType<typeof TableWriter> | null>(null)

function getData(): BatchWriterForm {
  return (
    tableWriterRef.value?.getData() ?? {
      datasourceId: undefined,
      tables: [],
      tableSchema: ''
    }
  )
}

defineExpose({ getData })
</script>
