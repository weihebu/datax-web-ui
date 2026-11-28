<template>
  <div class="app-container">
    <RDBMSReader
      v-show="dataSource !== 'hive' && dataSource !== 'hbase' && dataSource !== 'mongodb'"
      ref="rdbmsReaderRef"
      @select-data-source="showDataSource"
    />
    <HiveReader
      v-show="dataSource === 'hive'"
      ref="hiveReaderRef"
      @select-data-source="showDataSource"
    />
    <HBaseReader
      v-show="dataSource === 'hbase'"
      ref="hbaseReaderRef"
      @select-data-source="showDataSource"
    />
    <MongoDBReader
      v-show="dataSource === 'mongodb'"
      ref="mongoReaderRef"
      @select-data-source="showDataSource"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import RDBMSReader from './reader/RDBMSReader.vue'
import HiveReader from './reader/HiveReader.vue'
import HBaseReader from './reader/HBaseReader.vue'
import MongoDBReader from './reader/MongoDBReader.vue'
import type { ReaderFormData } from './context'

defineOptions({ name: 'Reader' })

const dataSource = ref('')
const rdbmsReaderRef = ref<InstanceType<typeof RDBMSReader> | null>(null)
const hiveReaderRef = ref<InstanceType<typeof HiveReader> | null>(null)
const hbaseReaderRef = ref<InstanceType<typeof HBaseReader> | null>(null)
const mongoReaderRef = ref<InstanceType<typeof MongoDBReader> | null>(null)

function getData(): ReaderFormData {
  const empty: ReaderFormData = { datasourceId: undefined, tableName: '', columns: [] }
  if (dataSource.value === 'hive') return hiveReaderRef.value?.getData() ?? empty
  if (dataSource.value === 'hbase') return hbaseReaderRef.value?.getData() ?? empty
  if (dataSource.value === 'mongodb') return mongoReaderRef.value?.getData() ?? empty
  return rdbmsReaderRef.value?.getData() ?? empty
}

function showDataSource(ds: string) {
  dataSource.value = ds
}

defineExpose({ getData })
</script>
