<template>
  <div>
    <el-form label-position="right" label-width="140px" :model="writerForm" :rules="rules">
      <el-form-item label="数据库源：" prop="datasourceId">
        <el-select v-model="writerForm.datasourceId" filterable style="width: 300px" @change="wDsChange">
          <el-option v-for="item in wDsList" :key="item.id" :label="item.datasourceName" :value="item.id ?? 0" />
        </el-select>
      </el-form-item>

      <el-form-item v-show="needsSchema" label="Schema：" prop="tableSchema">
        <el-select v-model="writerForm.tableSchema" filterable style="width: 300px" @change="schemaChange">
          <el-option v-for="item in schemaList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>

      <el-form-item label="数据库表名：" prop="tableName">
        <el-select
          v-model="writerForm.tableName"
          allow-create
          default-first-option
          filterable
          :disabled="writerForm.ifCreateTable"
          style="width: 300px"
          @change="wTbChange"
        >
          <el-option v-for="item in wTbList" :key="item" :label="item" :value="item" />
        </el-select>
        <el-input
          v-show="writerForm.ifCreateTable"
          v-model="writerForm.tableName"
          style="width: 220px; margin-left: 10px"
          :placeholder="readerTablePlaceholder"
        />
      </el-form-item>

      <el-form-item label="字段：">
        <el-checkbox v-model="checkAll" :indeterminate="isIndeterminate" @change="wHandleCheckAllChange">
          全选
        </el-checkbox>
        <div style="margin: 12px 0" />
        <el-checkbox-group v-model="writerForm.columns" @change="wHandleCheckedChange">
          <el-checkbox v-for="c in fromColumnList" :key="c" :value="c">{{ c }}</el-checkbox>
        </el-checkbox-group>
      </el-form-item>

      <el-form-item label="前置sql语句：">
        <el-input v-model="writerForm.preSql" placeholder="前置sql在insert之前执行" type="textarea" style="width: 45%" />
      </el-form-item>

      <el-form-item label="postSql：">
        <el-input v-model="writerForm.postSql" placeholder="多个用;分隔" type="textarea" style="width: 45%" />
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, onMounted, reactive, ref, watch } from 'vue'
import type { CheckboxValueType, FormRules } from 'element-plus'
import * as dsQueryApi from '@/api/metadata-query'
import { list as jdbcDsList } from '@/api/datax-jdbcDatasource'
import type { JdbcDatasource } from '@/types/datax'
import { jsonBuildContextKey, type WriterFormData } from '../context'

defineOptions({ name: 'RDBMSWriter' })

const emit = defineEmits<{
  (e: 'selectDataSource', datasource: string): void
}>()

const ctx = inject(jsonBuildContextKey)

const wDsList = ref<JdbcDatasource[]>([])
const schemaList = ref<string[]>([])
const fromColumnList = ref<string[]>([])
const wTbList = ref<string[]>([])
const dataSource = ref('')
const checkAll = ref(false)
const isIndeterminate = ref(false)

const writerForm = reactive<WriterFormData>({
  datasourceId: undefined,
  tableName: '',
  columns: [],
  preSql: '',
  postSql: '',
  ifCreateTable: false,
  tableSchema: ''
})

const needsSchema = computed(
  () => dataSource.value === 'postgresql' || dataSource.value === 'oracle' || dataSource.value === 'sqlserver'
)

const readerTablePlaceholder = computed(() => ctx?.getReaderData().tableName || '目标表名')

const rules: FormRules = {
  datasourceId: [{ required: true, message: '请选择数据源', trigger: 'change' }],
  tableName: [{ required: true, message: '请选择表名', trigger: 'change' }],
  tableSchema: [{ required: true, message: '请选择Schema', trigger: 'change' }]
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

function resetDatasourceDependentState() {
  writerForm.tableSchema = ''
  writerForm.tableName = ''
  schemaList.value = []
  wTbList.value = []
  fromColumnList.value = []
  writerForm.columns = []
  checkAll.value = false
  isIndeterminate.value = false
}

function schemaChange(val: string) {
  writerForm.tableSchema = val
  writerForm.tableName = ''
  wTbList.value = []
  fromColumnList.value = []
  writerForm.columns = []
  checkAll.value = false
  isIndeterminate.value = false
  void getTables()
}

function wDsChange(id: number) {
  resetDatasourceDependentState()
  writerForm.datasourceId = id
  const found = wDsList.value.find((item) => item.id === id)
  dataSource.value = found?.datasource ?? ''
  if (ctx) ctx.writerDatasourceId.value = id
  emit('selectDataSource', dataSource.value)
  if (!dataSource.value || ['hive', 'hbase', 'mongodb'].includes(dataSource.value)) {
    return
  }
  if (needsSchema.value) {
    void getSchema()
  } else {
    void getTables()
  }
}

async function wTbChange(tableName: string) {
  writerForm.tableName = tableName
  fromColumnList.value = []
  writerForm.columns = []
  checkAll.value = false
  isIndeterminate.value = false
  if (!writerForm.datasourceId) return
  const cols = await dsQueryApi.getColumns({
    datasourceId: writerForm.datasourceId,
    tableName: writerForm.tableName
  })
  fromColumnList.value = cols ?? []
  writerForm.columns = [...fromColumnList.value]
  checkAll.value = fromColumnList.value.length > 0
  isIndeterminate.value = false
}

function wHandleCheckAllChange(val: CheckboxValueType) {
  writerForm.columns = val ? [...fromColumnList.value] : []
  isIndeterminate.value = false
}

function wHandleCheckedChange(value: CheckboxValueType[]) {
  const checkedCount = value.length
  checkAll.value = checkedCount > 0 && checkedCount === fromColumnList.value.length
  isIndeterminate.value = checkedCount > 0 && checkedCount < fromColumnList.value.length
}

if (ctx) {
  watch(ctx.writerDatasourceId, (id) => {
    if (id && id !== writerForm.datasourceId) {
      const found = wDsList.value.find((item) => item.id === id)
      if (found && !['hive', 'hbase', 'mongodb'].includes(found.datasource)) {
        resetDatasourceDependentState()
        writerForm.datasourceId = id
        dataSource.value = found.datasource
        if (needsSchema.value) {
          void getSchema()
        } else {
          void getTables()
        }
      }
    }
  })
}

function getData(): WriterFormData {
  if (ctx?.writerDatasourceId.value) {
    writerForm.datasourceId = ctx.writerDatasourceId.value
  }
  return writerForm
}

function getTableName(): string {
  return writerForm.tableName
}

onMounted(() => {
  void getJdbcDs()
})

defineExpose({ getData, getTableName })
</script>
