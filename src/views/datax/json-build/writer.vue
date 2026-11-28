<template>
  <div class="app-container">
    <RDBMSWriter
      v-show="dataSource !== 'hive' && dataSource !== 'hbase' && dataSource !== 'mongodb'"
      ref="rdbmsWriterRef"
      @select-data-source="showDataSource"
    />
    <HiveWriter
      v-show="dataSource === 'hive'"
      ref="hiveWriterRef"
      @select-data-source="showDataSource"
    />
    <HBaseWriter
      v-show="dataSource === 'hbase'"
      ref="hbaseWriterRef"
      @select-data-source="showDataSource"
    />
    <MongoDBWriter
      v-show="dataSource === 'mongodb'"
      ref="mongoWriterRef"
      @select-data-source="showDataSource"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import RDBMSWriter from './writer/RDBMSWriter.vue'
import HiveWriter from './writer/HiveWriter.vue'
import HBaseWriter from './writer/HBaseWriter.vue'
import MongoDBWriter from './writer/MongoDBWriter.vue'
import type { WriterFormData } from './context'

defineOptions({ name: 'Writer' })

const dataSource = ref('')
const rdbmsWriterRef = ref<InstanceType<typeof RDBMSWriter> | null>(null)
const hiveWriterRef = ref<InstanceType<typeof HiveWriter> | null>(null)
const hbaseWriterRef = ref<InstanceType<typeof HBaseWriter> | null>(null)
const mongoWriterRef = ref<InstanceType<typeof MongoDBWriter> | null>(null)

function getData(): WriterFormData {
  const empty: WriterFormData = { datasourceId: undefined, tableName: '', columns: [] }
  if (dataSource.value === 'hive') return hiveWriterRef.value?.getData() ?? empty
  if (dataSource.value === 'hbase') return hbaseWriterRef.value?.getData() ?? empty
  if (dataSource.value === 'mongodb') return mongoWriterRef.value?.getData() ?? empty
  return rdbmsWriterRef.value?.getData() ?? empty
}

function getTableName(): string {
  if (dataSource.value === 'hive') return hiveWriterRef.value?.getTableName() ?? ''
  if (dataSource.value === 'hbase') return hbaseWriterRef.value?.getTableName() ?? ''
  if (dataSource.value === 'mongodb') return mongoWriterRef.value?.getTableName() ?? ''
  return rdbmsWriterRef.value?.getTableName() ?? ''
}

function showDataSource(ds: string) {
  dataSource.value = ds
}

defineExpose({ getData, getTableName })
</script>
