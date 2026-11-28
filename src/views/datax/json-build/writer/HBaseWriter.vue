<template>
  <div>
    <el-form label-position="left" label-width="125px" :model="writerForm" :rules="rules">
      <el-form-item label="数据源" prop="datasourceId">
        <el-select v-model="writerForm.datasourceId" filterable style="width: 300px" @change="wDsChange">
          <el-option v-for="item in wDsList" :key="item.id" :label="item.datasourceName" :value="item.id ?? 0" />
        </el-select>
      </el-form-item>

      <el-form-item label="表" prop="tableName">
        <el-select
          v-model="writerForm.tableName"
          :disabled="writerForm.ifCreateTable"
          filterable
          style="width: 300px"
          @change="wTbChange"
        >
          <el-option v-for="item in wTbList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>

      <el-form-item label="rowkeyColumn" prop="rowkeyColumn">
        <el-input v-model="writerForm.rowkeyColumn" :autosize="{ minRows: 5, maxRows: 20 }" type="textarea" style="width: 45%" />
      </el-form-item>
      <el-form-item label="versionColumn">
        <el-input v-model="versionColumn.index" placeholder="index指定对应reader端column的索引" style="width: 45%" />
      </el-form-item>
      <el-form-item>
        <el-input v-model="versionColumn.value" placeholder="value指定时间的值，long值" style="width: 45%" />
      </el-form-item>
      <el-form-item label="nullMode">
        <el-select v-model="writerForm.nullMode" placeholder="null值转换方式">
          <el-option v-for="item in nullModeTypes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="字段">
        <el-checkbox v-model="checkAll" :indeterminate="isIndeterminate" @change="wHandleCheckAllChange">
          全选
        </el-checkbox>
        <div style="margin: 12px 0" />
        <el-checkbox-group v-model="writerForm.columns" @change="wHandleCheckedChange">
          <el-checkbox v-for="c in fromColumnList" :key="c" :value="c">{{ c }}</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { inject, onMounted, reactive, ref, watch } from 'vue'
import type { CheckboxValueType, FormRules } from 'element-plus'
import * as dsQueryApi from '@/api/metadata-query'
import { list as jdbcDsList } from '@/api/datax-jdbcDatasource'
import type { JdbcDatasource, SelectOption } from '@/types/datax'
import { jsonBuildContextKey, type WriterFormData } from '../context'

defineOptions({ name: 'HBaseWriter' })

const emit = defineEmits<{
  (e: 'selectDataSource', datasource: string): void
}>()

const ctx = inject(jsonBuildContextKey)

const wDsList = ref<JdbcDatasource[]>([])
const fromColumnList = ref<string[]>([])
const wTbList = ref<string[]>([])
const checkAll = ref(false)
const isIndeterminate = ref(false)

const versionColumn = reactive({
  index: '',
  value: ''
})

const writerForm = reactive<WriterFormData>({
  datasourceId: undefined,
  tableName: '',
  columns: [],
  ifCreateTable: false,
  mode: 'normal',
  rowkeyColumn: '[\n  {\n    "index": 0,\n    "type": "string"\n  }\n]',
  versionColumn,
  nullMode: ''
})

const nullModeTypes: SelectOption<string>[] = [
  { value: 'skip', label: '不向hbase写这列' },
  { value: 'empty', label: '写入new byte [0]' }
]

const checkJson = (_rule: unknown, value: string, callback: (error?: Error) => void) => {
  if (!value) {
    callback(new Error('不能为空'))
    return
  }
  try {
    const parsed = JSON.parse(value)
    if (!Array.isArray(parsed)) {
      callback(new Error('JSON必须为数组'))
      return
    }
    callback()
  } catch {
    callback(new Error('JSON格式错误'))
  }
}

const rules: FormRules = {
  datasourceId: [{ required: true, message: '请选择数据源', trigger: 'change' }],
  tableName: [{ required: true, message: '请选择表', trigger: 'change' }],
  rowkeyColumn: [{ required: true, trigger: 'blur', validator: checkJson }]
}

async function getJdbcDs() {
  const response = await jdbcDsList({ current: 1, size: 200 })
  wDsList.value = response?.records ?? []
}

async function getTables() {
  if (!writerForm.datasourceId) return
  wTbList.value = (await dsQueryApi.getTables({ datasourceId: writerForm.datasourceId })) ?? []
}

function resetDatasourceDependentState() {
  writerForm.tableName = ''
  wTbList.value = []
  fromColumnList.value = []
  writerForm.columns = []
  checkAll.value = false
  isIndeterminate.value = false
}

function wDsChange(id: number) {
  resetDatasourceDependentState()
  writerForm.datasourceId = id
  const found = wDsList.value.find((item) => item.id === id)
  if (ctx) ctx.writerDatasourceId.value = id
  emit('selectDataSource', found?.datasource ?? '')
  if (found?.datasource === 'hbase') {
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
      if (found?.datasource === 'hbase') {
        resetDatasourceDependentState()
        writerForm.datasourceId = id
        void getTables()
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
