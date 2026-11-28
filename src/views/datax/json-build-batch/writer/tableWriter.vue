<template>
  <div>
    <el-form label-position="right" label-width="140px" :model="writerForm" :rules="rules">
      <el-form-item label="数据库源：" prop="datasourceId">
        <el-select v-model="writerForm.datasourceId" filterable style="width: 300px" @change="wDsChange">
          <el-option v-for="item in wDsList" :key="item.id" :label="item.datasourceName" :value="item.id ?? 0" />
        </el-select>
      </el-form-item>

      <el-form-item v-show="needsSchema" label="Schema：">
        <el-select v-model="writerForm.tableSchema" filterable style="width: 300px" @change="schemaChange">
          <el-option v-for="item in schemaList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>

      <el-form-item label="数据库表名：">
        <el-checkbox v-model="checkAll" :indeterminate="isIndeterminate" @change="wHandleCheckAllChange">
          全选
        </el-checkbox>
        <div style="margin: 12px 0" />
        <el-checkbox-group v-model="writerForm.tables" @change="wHandleCheckedChange">
          <el-checkbox v-for="c in wTbList" :key="c" :value="c">{{ c }}</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import type { CheckboxValueType, FormRules } from 'element-plus'
import * as dsQueryApi from '@/api/metadata-query'
import { list as jdbcDsList } from '@/api/datax-jdbcDatasource'
import type { JdbcDatasource } from '@/types/datax'

defineOptions({ name: 'TableWriter' })

export interface BatchWriterForm {
  datasourceId?: number
  tables: string[]
  tableSchema: string
}

const emit = defineEmits<{
  (e: 'selectDataSource', datasource: string): void
}>()

const wDsList = ref<JdbcDatasource[]>([])
const schemaList = ref<string[]>([])
const wTbList = ref<string[]>([])
const dataSource = ref('')
const checkAll = ref(false)
const isIndeterminate = ref(false)

const writerForm = reactive<BatchWriterForm>({
  datasourceId: undefined,
  tables: [],
  tableSchema: ''
})

const needsSchema = computed(
  () => dataSource.value === 'postgresql' || dataSource.value === 'oracle' || dataSource.value === 'sqlserver'
)

const rules: FormRules = {
  datasourceId: [{ required: true, message: '请选择数据源', trigger: 'change' }]
}

async function getJdbcDs() {
  const response = await jdbcDsList({ current: 1, size: 200, ascs: 'datasource_name' })
  wDsList.value = response?.records ?? []
}

async function getSchema() {
  if (!writerForm.datasourceId) return
  schemaList.value = (await dsQueryApi.getTableSchema({ datasourceId: writerForm.datasourceId })) ?? []
}

async function getTables() {
  if (!writerForm.datasourceId) return
  const params: Record<string, unknown> = needsSchema.value
    ? { datasourceId: writerForm.datasourceId, tableSchema: writerForm.tableSchema }
    : { datasourceId: writerForm.datasourceId }
  wTbList.value = (await dsQueryApi.getTables(params)) ?? []
}

function schemaChange(val: string) {
  writerForm.tableSchema = val
  writerForm.tables = []
  wTbList.value = []
  checkAll.value = false
  isIndeterminate.value = false
  void getTables()
}

function wDsChange(id: number) {
  writerForm.tableSchema = ''
  schemaList.value = []
  wTbList.value = []
  writerForm.tables = []
  checkAll.value = false
  isIndeterminate.value = false
  writerForm.datasourceId = id
  const found = wDsList.value.find((item) => item.id === id)
  dataSource.value = found?.datasource ?? ''
  emit('selectDataSource', dataSource.value)
  if (needsSchema.value) {
    void getSchema()
  } else {
    void getTables()
  }
}

function wHandleCheckAllChange(val: CheckboxValueType) {
  writerForm.tables = val ? [...wTbList.value] : []
  isIndeterminate.value = false
}

function wHandleCheckedChange(value: CheckboxValueType[]) {
  const checkedCount = value.length
  checkAll.value = checkedCount > 0 && checkedCount === wTbList.value.length
  isIndeterminate.value = checkedCount > 0 && checkedCount < wTbList.value.length
}

function getData(): BatchWriterForm {
  return writerForm
}

onMounted(() => {
  void getJdbcDs()
})

defineExpose({ getData })
</script>
