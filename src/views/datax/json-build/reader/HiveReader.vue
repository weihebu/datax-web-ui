<template>
  <div class="app-container">
    <el-form label-position="left" label-width="115px" :model="readerForm" :rules="rules">
      <el-form-item label="数据源" prop="datasourceId">
        <el-select v-model="readerForm.datasourceId" filterable style="width: 300px" @change="rDsChange">
          <el-option v-for="item in rDsList" :key="item.id" :label="item.datasourceName" :value="item.id ?? 0" />
        </el-select>
      </el-form-item>
      <el-form-item label="表" prop="tableName">
        <el-select v-model="readerForm.tableName" filterable style="width: 300px" @change="rTbChange">
          <el-option v-for="item in rTbList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="path" prop="path">
        <el-input
          v-model="readerForm.path"
          :autosize="{ minRows: 2, maxRows: 20 }"
          type="textarea"
          placeholder="要读取的文件路径，如果要读取多个文件，可以使用正则表达式'*'"
          style="width: 45%"
        />
      </el-form-item>
      <el-form-item label="defaultFS" prop="defaultFS">
        <el-input v-model="readerForm.defaultFS" placeholder="Hadoop hdfs文件系统namenode节点地址" style="width: 45%" />
      </el-form-item>
      <el-form-item label="fileType" prop="fileType">
        <el-select v-model="readerForm.fileType" placeholder="文件的类型">
          <el-option v-for="item in fileTypes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="fieldDelimiter" prop="fieldDelimiter">
        <el-input v-model="readerForm.fieldDelimiter" placeholder="读取的字段分隔符" style="width: 45%" />
      </el-form-item>
      <el-form-item label="skipHeader">
        <el-select v-model="readerForm.skipHeader" placeholder="是否跳过表头">
          <el-option v-for="item in skipHeaderTypes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="字段">
        <el-checkbox v-model="checkAll" :indeterminate="isIndeterminate" @change="rHandleCheckAllChange">
          全选
        </el-checkbox>
        <div style="margin: 12px 0" />
        <el-checkbox-group v-model="readerForm.columns" @change="rHandleCheckedChange">
          <el-checkbox v-for="c in rColumnList" :key="c" :value="c">{{ c }}</el-checkbox>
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
import { jsonBuildContextKey, type ReaderFormData } from '../context'

defineOptions({ name: 'HiveReader' })

const emit = defineEmits<{
  (e: 'selectDataSource', datasource: string): void
}>()

const ctx = inject(jsonBuildContextKey)

const rDsList = ref<JdbcDatasource[]>([])
const rTbList = ref<string[]>([])
const rColumnList = ref<string[]>([])
const checkAll = ref(false)
const isIndeterminate = ref(false)

const readerForm = reactive<ReaderFormData>({
  datasourceId: undefined,
  tableName: '',
  columns: [],
  path: '',
  defaultFS: '',
  fileType: '',
  fieldDelimiter: '',
  skipHeader: ''
})

const fileTypes: SelectOption<string>[] = [
  { value: 'text', label: 'text' },
  { value: 'orc', label: 'orc' },
  { value: 'rc', label: 'rc' },
  { value: 'seq', label: 'seq' },
  { value: 'csv', label: 'csv' }
]

const skipHeaderTypes: SelectOption<string>[] = [
  { value: 'true', label: '读取跳过表头' },
  { value: 'false', label: '读取包含表头' }
]

const rules: FormRules = {
  path: [{ required: true, message: '请输入 path', trigger: 'blur' }],
  defaultFS: [{ required: true, message: '请输入 defaultFS', trigger: 'blur' }],
  fileType: [{ required: true, message: '请选择文件类型', trigger: 'change' }],
  datasourceId: [{ required: true, message: '请选择数据源', trigger: 'change' }],
  tableName: [{ required: true, message: '请选择表', trigger: 'change' }]
}

async function getJdbcDs() {
  const response = await jdbcDsList({ current: 1, size: 200 })
  rDsList.value = response?.records ?? []
}

async function getTables() {
  if (!readerForm.datasourceId) return
  rTbList.value = (await dsQueryApi.getTables({ datasourceId: readerForm.datasourceId })) ?? []
}

function resetDatasourceDependentState() {
  readerForm.tableName = ''
  rTbList.value = []
  rColumnList.value = []
  readerForm.columns = []
  checkAll.value = false
  isIndeterminate.value = false
}

function rDsChange(id: number) {
  resetDatasourceDependentState()
  readerForm.datasourceId = id
  const found = rDsList.value.find((item) => item.id === id)
  if (ctx) ctx.readerDatasourceId.value = id
  emit('selectDataSource', found?.datasource ?? '')
  if (found?.datasource === 'hive') {
    void getTables()
  }
}

async function rTbChange(tableName: string) {
  readerForm.tableName = tableName
  rColumnList.value = []
  readerForm.columns = []
  checkAll.value = false
  isIndeterminate.value = false
  if (!readerForm.datasourceId) return
  const cols = await dsQueryApi.getColumns({
    datasourceId: readerForm.datasourceId,
    tableName: readerForm.tableName
  })
  rColumnList.value = cols ?? []
  readerForm.columns = [...rColumnList.value]
  checkAll.value = rColumnList.value.length > 0
  isIndeterminate.value = false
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
      if (found?.datasource === 'hive') {
        resetDatasourceDependentState()
        readerForm.datasourceId = id
        void getTables()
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
