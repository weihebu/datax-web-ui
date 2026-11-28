<template>
  <div class="app-container">
    <el-form label-position="right" label-width="120px" :model="readerForm" :rules="rules">
      <el-form-item label="数据库源：" prop="datasourceId">
        <el-select v-model="readerForm.datasourceId" filterable style="width: 300px" @change="rDsChange">
          <el-option
            v-for="item in rDsList"
            :key="item.id"
            :label="item.datasourceName"
            :value="item.id ?? 0"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        v-show="needsSchema"
        label="Schema："
        prop="tableSchema"
      >
        <el-select
          v-model="readerForm.tableSchema"
          allow-create
          default-first-option
          filterable
          style="width: 300px"
          @change="schemaChange"
        >
          <el-option v-for="item in schemaList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>

      <el-form-item label="数据库表名：" prop="tableName">
        <el-select
          v-model="readerForm.tableName"
          allow-create
          default-first-option
          filterable
          style="width: 300px"
          @change="rTbChange"
        >
          <el-option v-for="item in rTbList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>

      <el-form-item label="SQL语句：">
        <el-input
          v-model="readerForm.querySql"
          :autosize="{ minRows: 3, maxRows: 20 }"
          type="textarea"
          placeholder="sql查询，一般用于多表关联查询时才用"
          style="width: 45%; margin-right: 10px"
        />
        <el-button type="primary" @click.prevent="getColumns">解析字段</el-button>
      </el-form-item>

      <el-form-item label="切分字段：">
        <el-input v-model="readerForm.splitPk" placeholder="切分主键" style="width: 220px" />
      </el-form-item>

      <el-form-item label="表所有字段：">
        <el-checkbox
          v-model="checkAll"
          :indeterminate="isIndeterminate"
          @change="rHandleCheckAllChange"
        >
          全选
        </el-checkbox>
        <div style="margin: 12px 0" />
        <el-checkbox-group v-model="readerForm.columns" @change="rHandleCheckedChange">
          <el-checkbox v-for="c in rColumnList" :key="c" :value="c">{{ c }}</el-checkbox>
        </el-checkbox-group>
      </el-form-item>

      <el-form-item label="where条件：" prop="where">
        <el-input
          v-model="readerForm.where"
          placeholder="where条件，不需要再加where"
          type="textarea"
          style="width: 45%"
        />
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
import { jsonBuildContextKey, type ReaderFormData } from '../context'

defineOptions({ name: 'RDBMSReader' })

const emit = defineEmits<{
  (e: 'selectDataSource', datasource: string): void
}>()

const ctx = inject(jsonBuildContextKey)

const rDsList = ref<JdbcDatasource[]>([])
const rTbList = ref<string[]>([])
const schemaList = ref<string[]>([])
const rColumnList = ref<string[]>([])
const dataSource = ref('')
const checkAll = ref(false)
const isIndeterminate = ref(false)

const readerForm = reactive<ReaderFormData>({
  datasourceId: undefined,
  tableName: '',
  columns: [],
  where: '',
  querySql: '',
  splitPk: '',
  tableSchema: ''
})

const needsSchema = computed(
  () => dataSource.value === 'postgresql' || dataSource.value === 'oracle' || dataSource.value === 'sqlserver'
)

const rules: FormRules = {
  datasourceId: [{ required: true, message: '请选择数据源', trigger: 'change' }],
  tableName: [{ required: true, message: '请选择表名', trigger: 'change' }],
  tableSchema: [{ required: true, message: '请选择Schema', trigger: 'change' }]
}

async function getJdbcDs() {
  const response = await jdbcDsList({ current: 1, size: 200, ascs: 'datasource_name' })
  rDsList.value = response?.records ?? []
}

async function getSchema() {
  if (!readerForm.datasourceId) return
  schemaList.value = (await dsQueryApi.getTableSchema({ datasourceId: readerForm.datasourceId })) ?? []
}

async function getTables() {
  if (!readerForm.datasourceId) return
  const params: Record<string, unknown> = needsSchema.value
    ? { datasourceId: readerForm.datasourceId, tableSchema: readerForm.tableSchema }
    : { datasourceId: readerForm.datasourceId }
  rTbList.value = (await dsQueryApi.getTables(params)) ?? []
}

function resetDatasourceDependentState() {
  readerForm.tableSchema = ''
  readerForm.tableName = ''
  schemaList.value = []
  rTbList.value = []
  rColumnList.value = []
  readerForm.columns = []
  checkAll.value = false
  isIndeterminate.value = false
}

function schemaChange(val: string) {
  readerForm.tableSchema = val
  readerForm.tableName = ''
  rTbList.value = []
  rColumnList.value = []
  readerForm.columns = []
  checkAll.value = false
  isIndeterminate.value = false
  void getTables()
}

function rDsChange(id: number) {
  resetDatasourceDependentState()
  readerForm.datasourceId = id
  const found = rDsList.value.find((item) => item.id === id)
  dataSource.value = found?.datasource ?? ''
  if (ctx) ctx.readerDatasourceId.value = id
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

async function getColumns() {
  if (!readerForm.datasourceId) return
  const cols = readerForm.querySql
    ? await dsQueryApi.getColumnsByQuerySql({
        datasourceId: readerForm.datasourceId,
        querySql: readerForm.querySql
      })
    : await dsQueryApi.getColumns({
        datasourceId: readerForm.datasourceId,
        tableName: readerForm.tableName
      })
  rColumnList.value = cols ?? []
  readerForm.columns = [...rColumnList.value]
  checkAll.value = rColumnList.value.length > 0
  isIndeterminate.value = false
}

function rTbChange(tableName: string) {
  readerForm.tableName = tableName
  rColumnList.value = []
  readerForm.columns = []
  checkAll.value = false
  isIndeterminate.value = false
  void getColumns()
}

function rHandleCheckAllChange(val: CheckboxValueType) {
  readerForm.columns = val ? [...rColumnList.value] : []
  isIndeterminate.value = false
}

function rHandleCheckedChange(value: CheckboxValueType[]) {
  const checkedCount = value.length
  checkAll.value = checkedCount > 0 && checkedCount === rColumnList.value.length
  isIndeterminate.value = checkedCount > 0 && checkedCount < rColumnList.value.length
}

if (ctx) {
  watch(ctx.readerDatasourceId, (id) => {
    if (id && id !== readerForm.datasourceId) {
      const found = rDsList.value.find((item) => item.id === id)
      if (found && !['hive', 'hbase', 'mongodb'].includes(found.datasource)) {
        resetDatasourceDependentState()
        readerForm.datasourceId = id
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

function getData(): ReaderFormData {
  if (ctx?.readerDatasourceId.value) {
    readerForm.datasourceId = ctx.readerDatasourceId.value
  }
  return readerForm
}

onMounted(() => {
  void getJdbcDs()
})

defineExpose({ getData })
</script>
