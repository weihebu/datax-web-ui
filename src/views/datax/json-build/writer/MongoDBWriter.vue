<template>
  <div>
    <el-form label-position="left" label-width="115px" :model="writerForm" :rules="rules">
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

      <el-form-item label="更新信息">
        <el-select v-model="upsertInfo.isUpsert" placeholder="是否更新">
          <el-option v-for="item in upsertTypes" :key="String(item.value)" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-input v-model="upsertInfo.upsertKey" placeholder="更新的业务主键" style="width: 45%" />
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
import type { JdbcDatasource } from '@/types/datax'
import { jsonBuildContextKey, type WriterFormData } from '../context'

defineOptions({ name: 'MongoDBWriter' })

const emit = defineEmits<{
  (e: 'selectDataSource', datasource: string): void
}>()

const ctx = inject(jsonBuildContextKey)

const wDsList = ref<JdbcDatasource[]>([])
const fromColumnList = ref<string[]>([])
const wTbList = ref<string[]>([])
const checkAll = ref(false)
const isIndeterminate = ref(false)

const upsertInfo = reactive<{ isUpsert: boolean | ''; upsertKey: string }>({
  isUpsert: '',
  upsertKey: ''
})

const writerForm = reactive<WriterFormData>({
  datasourceId: undefined,
  columns: [],
  tableName: '',
  ifCreateTable: false,
  upsertInfo
})

const upsertTypes = [
  { value: true, label: '针对相同的upsertKey做更新' },
  { value: false, label: '不做更新' }
]

const rules: FormRules = {
  datasourceId: [{ required: true, message: '请选择数据源', trigger: 'change' }],
  tableName: [{ required: true, message: '请选择表', trigger: 'change' }]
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
  if (found?.datasource === 'mongodb') {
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
      if (found?.datasource === 'mongodb') {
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
