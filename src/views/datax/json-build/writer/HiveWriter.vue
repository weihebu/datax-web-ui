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

      <el-form-item label="path" prop="path">
        <el-input
          v-model="writerForm.path"
          :autosize="{ minRows: 2, maxRows: 20 }"
          type="textarea"
          placeholder="为与hive表关联，请填写hive表在hdfs上的存储路径"
          style="width: 45%"
        />
      </el-form-item>
      <el-form-item label="defaultFS" prop="defaultFS">
        <el-input v-model="writerForm.defaultFS" placeholder="Hadoop hdfs文件系统namenode节点地址" style="width: 45%" />
      </el-form-item>
      <el-form-item label="fileName" prop="fileName">
        <el-input v-model="writerForm.fileName" placeholder="HdfsWriter写入时的文件名" style="width: 45%" />
      </el-form-item>
      <el-form-item label="fileType" prop="fileType">
        <el-select v-model="writerForm.fileType" placeholder="文件的类型">
          <el-option v-for="item in fileTypes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="writeMode" prop="writeMode">
        <el-select v-model="writerForm.writeMode" placeholder="写入模式">
          <el-option v-for="item in writeModes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="fieldDelimiter" prop="fieldDelimiter">
        <el-input v-model="writerForm.fieldDelimiter" placeholder="与创建表的分隔符一致" style="width: 220px" />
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

defineOptions({ name: 'HiveWriter' })

const emit = defineEmits<{
  (e: 'selectDataSource', datasource: string): void
}>()

const ctx = inject(jsonBuildContextKey)

const wDsList = ref<JdbcDatasource[]>([])
const fromColumnList = ref<string[]>([])
const wTbList = ref<string[]>([])
const checkAll = ref(false)
const isIndeterminate = ref(false)

const writerForm = reactive<WriterFormData>({
  datasourceId: undefined,
  tableName: '',
  columns: [],
  ifCreateTable: false,
  defaultFS: '',
  fileType: '',
  path: '',
  fileName: '',
  writeMode: '',
  fieldDelimiter: ''
})

const fileTypes: SelectOption<string>[] = [
  { value: 'text', label: 'text' },
  { value: 'orc', label: 'orc' }
]

const writeModes: SelectOption<string>[] = [
  { value: 'append', label: 'append 写入前不做任何处理' },
  { value: 'nonConflict', label: 'nonConflict 目录下有fileName前缀的文件，直接报错' }
]

const rules: FormRules = {
  path: [{ required: true, message: '请输入 path', trigger: 'blur' }],
  defaultFS: [{ required: true, message: '请输入 defaultFS', trigger: 'blur' }],
  fileName: [{ required: true, message: '请输入 fileName', trigger: 'blur' }],
  fileType: [{ required: true, message: '请选择文件类型', trigger: 'change' }],
  writeMode: [{ required: true, message: '请选择写入模式', trigger: 'change' }],
  fieldDelimiter: [{ required: true, message: '请输入字段分隔符', trigger: 'blur' }],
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
  if (found?.datasource === 'hive') {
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
      if (found?.datasource === 'hive') {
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
