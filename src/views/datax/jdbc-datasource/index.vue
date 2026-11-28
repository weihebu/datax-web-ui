<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.datasourceName"
        clearable
        placeholder="数据源名称"
        style="width: 200px"
        class="filter-item"
        @keyup.enter="handleFilter"
      />
      <el-button v-waves class="filter-item" type="primary" :icon="Search" @click="handleFilter">
        搜索
      </el-button>
      <el-button class="filter-item" type="primary" :icon="Edit" @click="handleCreate">
        添加
      </el-button>
    </div>

    <el-table
      v-loading="listLoading"
      :data="list"
      element-loading-text="Loading"
      border
      fit
      highlight-current-row
    >
      <el-table-column label="数据源" width="160" align="center">
        <template #default="{ row }">{{ row.datasource }}</template>
      </el-table-column>
      <el-table-column label="数据源名称" width="160" align="center">
        <template #default="{ row }">{{ row.datasourceName }}</template>
      </el-table-column>
      <el-table-column label="数据源分组" width="160" align="center">
        <template #default="{ row }">{{ row.datasourceGroup }}</template>
      </el-table-column>
      <el-table-column label="jdbc连接串" align="center" show-overflow-tooltip>
        <template #default="{ row }">{{ maskJdbcUrl(row.jdbcUrl) }}</template>
      </el-table-column>
      <el-table-column label="ZK地址" width="180" align="center" show-overflow-tooltip>
        <template #default="{ row }">{{ row.zkAdress || '-' }}</template>
      </el-table-column>
      <el-table-column label="数据库名" width="160" align="center" show-overflow-tooltip>
        <template #default="{ row }">{{ row.databaseName || '-' }}</template>
      </el-table-column>
      <el-table-column label="备注" width="150" align="center" show-overflow-tooltip>
        <template #default="{ row }">{{ row.comments }}</template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="200" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleUpdate(row as JdbcDatasource)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row as JdbcDatasource)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <Pagination
      v-show="total > 0"
      :total="total"
      v-model:page="listQuery.current"
      v-model:limit="listQuery.size"
      @pagination="fetchData"
    />

    <el-dialog :title="textMap[dialogStatus]" v-model="dialogFormVisible" width="760px" @closed="onDialogClosed">
      <el-form ref="dataFormRef" :rules="rules" :model="temp" label-position="left" label-width="110px">
        <el-form-item label="数据源" prop="datasource">
          <el-select
            v-model="temp.datasource"
            placeholder="数据源"
            style="width: 240px"
            @change="selectDataSource"
          >
            <el-option v-for="item in dataSources" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="数据源名称" prop="datasourceName">
          <el-input v-model="temp.datasourceName" placeholder="数据源名称" style="width: 60%" />
        </el-form-item>
        <el-form-item label="数据源分组" prop="datasourceGroup">
          <el-input v-model="temp.datasourceGroup" placeholder="数据源分组" style="width: 60%" />
        </el-form-item>
        <el-form-item v-if="jdbc" label="用户名">
          <el-input v-model="temp.jdbcUsername" placeholder="用户名" autocomplete="off" style="width: 60%" />
        </el-form-item>
        <el-form-item v-if="jdbc" label="密码">
          <el-input
            v-model="temp.jdbcPassword"
            type="password"
            :show-password="dialogStatus === 'create' || passwordEdited"
            autocomplete="new-password"
            placeholder="密码"
            style="width: 60%"
            @input="passwordEdited = true"
          />
        </el-form-item>
        <el-form-item v-if="jdbc" label="jdbc url" prop="jdbcUrl">
          <el-input
            v-model="temp.jdbcUrl"
            :autosize="{ minRows: 3, maxRows: 6 }"
            type="textarea"
            placeholder="jdbc url"
            style="width: 80%"
          />
        </el-form-item>
        <el-form-item v-if="mongodb" label="地址" prop="jdbcUrl">
          <el-input
            v-model="temp.jdbcUrl"
            :autosize="{ minRows: 3, maxRows: 6 }"
            type="textarea"
            :placeholder="mongodbPlaceholder"
            style="width: 80%"
          />
        </el-form-item>
        <el-form-item v-if="jdbc" label="jdbc驱动类" prop="jdbcDriverClass">
          <el-input v-model="temp.jdbcDriverClass" placeholder="jdbc驱动类" style="width: 80%" />
        </el-form-item>
        <el-form-item v-if="hbase" label="ZK地址" prop="zkAdress">
          <el-input v-model="temp.zkAdress" placeholder="127.0.0.1:2181" style="width: 80%" />
        </el-form-item>
        <el-form-item v-if="mongodb" label="数据库名称" prop="databaseName">
          <el-input v-model="temp.databaseName" placeholder="数据库名称" style="width: 80%" />
        </el-form-item>
        <el-form-item label="注释">
          <el-input
            v-model="temp.comments"
            :autosize="{ minRows: 2, maxRows: 4 }"
            type="textarea"
            placeholder="请输入备注"
            style="width: 80%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">
            确认
          </el-button>
          <el-button type="success" @click="testDataSource">测试连接</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, reactive, ref } from 'vue'
import { ElMessageBox, ElNotification, type FormInstance, type FormRules } from 'element-plus'
import { Edit, Search } from '@element-plus/icons-vue'
import * as datasourceApi from '@/api/datax-jdbcDatasource'
import Pagination from '@/components/Pagination/index.vue'
import { maskJdbcUrl } from '@/utils/security'
import type { JdbcDatasource, SelectOption } from '@/types/datax'

defineOptions({ name: 'JdbcDatasource' })

const dataFormRef = ref<FormInstance | null>(null)
const list = ref<JdbcDatasource[]>([])
const listLoading = ref(true)
const total = ref(0)

const listQuery = reactive({
  current: 1,
  size: 10,
  datasourceName: ''
})

const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const passwordEdited = ref(false)
const textMap: Record<'create' | 'update', string> = {
  update: '编辑数据源',
  create: '创建数据源'
}

const dataSources: SelectOption<string>[] = [
  { value: 'mysql', label: 'mysql' },
  { value: 'oracle', label: 'oracle' },
  { value: 'postgresql', label: 'postgresql' },
  { value: 'sqlserver', label: 'sqlserver' },
  { value: 'hive', label: 'hive' },
  { value: 'hbase', label: 'hbase' },
  { value: 'mongodb', label: 'mongodb' },
  { value: 'clickhouse', label: 'clickhouse' }
]

const jdbc = ref(true)
const hbase = ref(false)
const mongodb = ref(false)
const mongodbPlaceholder = 'mongodb://host1:27017/database'

const rules: FormRules = {
  datasourceName: [{ required: true, message: '请输入数据源名称', trigger: 'blur' }],
  jdbcUrl: [{ required: true, message: '请输入连接地址', trigger: 'blur' }],
  jdbcDriverClass: [{ required: true, message: '请输入驱动类', trigger: 'blur' }],
  datasource: [{ required: true, message: '请选择数据源类型', trigger: 'change' }],
  zkAdress: [{ required: true, message: '请输入 ZK 地址', trigger: 'blur' }],
  databaseName: [{ required: true, message: '请输入数据库名称', trigger: 'blur' }]
}

function createEmptyTemp(): JdbcDatasource {
  return {
    id: undefined,
    datasourceName: '',
    datasourceGroup: 'Default',
    jdbcUsername: '',
    jdbcPassword: '',
    jdbcUrl: '',
    jdbcDriverClass: '',
    comments: '',
    datasource: '',
    zkAdress: '',
    databaseName: ''
  }
}

const temp = reactive<JdbcDatasource>(createEmptyTemp())

function getShowStrategy(datasource: string, fillDefaultUrl = false) {
  if (datasource === 'hbase') {
    jdbc.value = false
    mongodb.value = false
    hbase.value = true
  } else if (datasource === 'mongodb') {
    jdbc.value = false
    hbase.value = false
    mongodb.value = true
    if (fillDefaultUrl) {
      temp.jdbcUrl = 'mongodb://[username:password@]host1[:port1][,...hostN[:portN]]][/[database][?options]]'
    }
  } else {
    hbase.value = false
    mongodb.value = false
    jdbc.value = true
  }
}

function selectDataSource(datasource: string) {
  if (datasource === 'mysql') {
    temp.jdbcUrl = 'jdbc:mysql://{host}:{port}/{database}'
    temp.jdbcDriverClass = 'com.mysql.jdbc.Driver'
  } else if (datasource === 'oracle') {
    temp.jdbcUrl = 'jdbc:oracle:thin:@//{host}:{port}/{database}'
    temp.jdbcDriverClass = 'oracle.jdbc.OracleDriver'
  } else if (datasource === 'postgresql') {
    temp.jdbcUrl = 'jdbc:postgresql://{host}:{port}/{database}'
    temp.jdbcDriverClass = 'org.postgresql.Driver'
  } else if (datasource === 'sqlserver') {
    temp.jdbcUrl = 'jdbc:sqlserver://{host}:{port};DatabaseName={database}'
    temp.jdbcDriverClass = 'com.microsoft.sqlserver.jdbc.SQLServerDriver'
  } else if (datasource === 'clickhouse') {
    temp.jdbcUrl = 'jdbc:clickhouse://{host}:{port}/{database}'
    temp.jdbcDriverClass = 'ru.yandex.clickhouse.ClickHouseDriver'
  } else if (datasource === 'hive') {
    temp.jdbcUrl = 'jdbc:hive2://{host}:{port}/{database}'
    temp.jdbcDriverClass = 'org.apache.hive.jdbc.HiveDriver'
  }
  getShowStrategy(datasource, true)
}

async function fetchData() {
  listLoading.value = true
  try {
    const response = await datasourceApi.list({
      current: listQuery.current,
      size: listQuery.size,
      datasourceName: listQuery.datasourceName || undefined
    })
    total.value = response?.total ?? 0
    list.value = response?.records ?? []
  } finally {
    listLoading.value = false
  }
}

function handleFilter() {
  listQuery.current = 1
  void fetchData()
}

function onDialogClosed() {
  passwordEdited.value = false
  Object.assign(temp, createEmptyTemp())
}

function handleCreate() {
  Object.assign(temp, createEmptyTemp())
  passwordEdited.value = false
  getShowStrategy('')
  dialogStatus.value = 'create'
  dialogFormVisible.value = true
  nextTick(() => dataFormRef.value?.clearValidate())
}

async function createData() {
  const valid = await dataFormRef.value?.validate().catch(() => false)
  if (!valid) return
  await datasourceApi.created({ ...temp })
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({
    title: '成功',
    message: '创建成功',
    type: 'success',
    duration: 2000
  })
}

async function testDataSource() {
  const valid = await dataFormRef.value?.validate().catch(() => false)
  if (!valid) return
  const response = await datasourceApi.test({ ...temp })
  const failed = response === false || (typeof response === 'object' && response?.data === false)
  if (failed) {
    ElNotification({
      title: '失败',
      message: (typeof response === 'object' && response?.msg) || '连接测试失败',
      type: 'error',
      duration: 2500
    })
  } else {
    ElNotification({
      title: '成功',
      message: '连接测试成功',
      type: 'success',
      duration: 2000
    })
  }
}

function handleUpdate(row: JdbcDatasource) {
  getShowStrategy(row.datasource, false)
  Object.assign(temp, createEmptyTemp(), row)
  passwordEdited.value = false
  dialogStatus.value = 'update'
  dialogFormVisible.value = true
  nextTick(() => dataFormRef.value?.clearValidate())
}

async function updateData() {
  const valid = await dataFormRef.value?.validate().catch(() => false)
  if (!valid) return
  await datasourceApi.updated({ ...temp })
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({
    title: '成功',
    message: '更新成功',
    type: 'success',
    duration: 2000
  })
}

async function handleDelete(row: JdbcDatasource) {
  if (row.id === undefined) return
  try {
    await ElMessageBox.confirm(`确定删除数据源 "${row.datasourceName}" 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await datasourceApi.deleted({ idList: row.id })
    await fetchData()
    ElNotification({
      title: '成功',
      message: '删除成功',
      type: 'success',
      duration: 2000
    })
  } catch {
    // User cancelled
  }
}

onMounted(() => {
  void fetchData()
})
</script>
