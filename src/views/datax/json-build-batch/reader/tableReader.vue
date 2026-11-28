<template>
  <div class="app-container">
    <el-form label-position="right" label-width="120px" :model="readerForm" :rules="rules">
      <el-form-item label="数据库源：" prop="datasourceId">
        <el-select v-model="readerForm.datasourceId" filterable style="width: 300px" @change="rDsChange">
          <el-option v-for="item in rDsList" :key="item.id" :label="item.datasourceName" :value="item.id ?? 0" />
        </el-select>
      </el-form-item>

      <el-form-item v-show="needsSchema" label="Schema：">
        <el-select v-model="readerForm.tableSchema" filterable style="width: 300px" @change="schemaChange">
          <el-option v-for="item in schemaList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>

      <el-form-item label="切分字段：">
        <el-input v-model="readerForm.splitPk" placeholder="切分主键" style="width: 220px" />
      </el-form-item>

      <el-form-item label="数据库表名：">
        <el-checkbox v-model="checkAll" :indeterminate="isIndeterminate" @change="rHandleCheckAllChange">
          全选
        </el-checkbox>
        <div style="margin: 12px 0" />
        <el-checkbox-group v-model="readerForm.tables" @change="rHandleCheckedChange">
          <el-checkbox v-for="c in rTbList" :key="c" :value="c">{{ c }}</el-checkbox>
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

defineOptions({ name: 'TableReader' })

export interface BatchReaderForm {
  datasourceId?: number
  tables: string[]
  splitPk: string
  tableSchema: string
}

const emit = defineEmits<{
  (e: 'selectDataSource', datasource: string): void
}>()

const rDsList = ref<JdbcDatasource[]>([])
const rTbList = ref<string[]>([])
const schemaList = ref<string[]>([])
const dataSource = ref('')
const checkAll = ref(false)
const isIndeterminate = ref(false)

const readerForm = reactive<BatchReaderForm>({
  datasourceId: undefined,
  tables: [],
  splitPk: '',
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

function schemaChange(val: string) {
  readerForm.tableSchema = val
  readerForm.tables = []
  rTbList.value = []
  checkAll.value = false
  isIndeterminate.value = false
  void getTables()
}

function rDsChange(id: number) {
  readerForm.tableSchema = ''
  schemaList.value = []
  rTbList.value = []
  readerForm.tables = []
  checkAll.value = false
  isIndeterminate.value = false
  readerForm.datasourceId = id
  const found = rDsList.value.find((item) => item.id === id)
  dataSource.value = found?.datasource ?? ''
  emit('selectDataSource', dataSource.value)
  if (needsSchema.value) {
    void getSchema()
  } else {
    void getTables()
  }
}

function rHandleCheckAllChange(val: CheckboxValueType) {
  readerForm.tables = val ? [...rTbList.value] : []
  isIndeterminate.value = false
}

function rHandleCheckedChange(value: CheckboxValueType[]) {
  const checkedCount = value.length
  checkAll.value = checkedCount > 0 && checkedCount === rTbList.value.length
  isIndeterminate.value = checkedCount > 0 && checkedCount < rTbList.value.length
}

function getData(): BatchReaderForm {
  return readerForm
}

onMounted(() => {
  void getJdbcDs()
})

defineExpose({ getData })
</script>
