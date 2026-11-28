<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.searchVal"
        clearable
        placeholder="项目名称"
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
      <el-table-column align="center" label="序号" width="95">
        <template #default="scope">{{ scope.$index + 1 }}</template>
      </el-table-column>
      <el-table-column label="项目名称" align="center">
        <template #default="{ row }">{{ row.name }}</template>
      </el-table-column>
      <el-table-column label="项目描述" align="center">
        <template #default="{ row }">{{ row.description }}</template>
      </el-table-column>
      <el-table-column label="所属用户" width="200" align="center">
        <template #default="{ row }">{{ row.userName }}</template>
      </el-table-column>
      <el-table-column label="创建时间" width="200" align="center">
        <template #default="{ row }">{{ row.createTime }}</template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="230" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleUpdate(row as JobProject)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row as JobProject)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <Pagination
      v-show="total > 0"
      :total="total"
      v-model:page="listQuery.pageNo"
      v-model:limit="listQuery.pageSize"
      @pagination="fetchData"
    />

    <el-dialog :title="textMap[dialogStatus]" v-model="dialogFormVisible" width="600px">
      <el-form ref="dataFormRef" :rules="rules" :model="temp" label-position="left" label-width="100px">
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="temp.name" placeholder="项目名称" style="width: 80%" />
        </el-form-item>
        <el-form-item label="项目描述" prop="description">
          <el-input v-model="temp.description" placeholder="项目描述" style="width: 80%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, reactive, ref } from 'vue'
import { ElMessageBox, ElNotification, type FormInstance, type FormRules } from 'element-plus'
import { Edit, Search } from '@element-plus/icons-vue'
import * as jobProjectApi from '@/api/datax-job-project'
import Pagination from '@/components/Pagination/index.vue'
import type { JobProject } from '@/types/datax'

defineOptions({ name: 'JobProject' })

const dataFormRef = ref<FormInstance | null>(null)
const list = ref<JobProject[]>([])
const listLoading = ref(true)
const total = ref(0)

const listQuery = reactive({
  pageNo: 1,
  pageSize: 10,
  searchVal: ''
})

const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<'create' | 'update', string> = {
  update: '编辑项目',
  create: '创建项目'
}

const rules: FormRules = {
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入项目描述', trigger: 'blur' }]
}

function createEmptyTemp(): JobProject {
  return {
    id: undefined,
    name: '',
    description: ''
  }
}

const temp = reactive<JobProject>(createEmptyTemp())

function handleFilter() {
  listQuery.pageNo = 1
  void fetchData()
}

async function fetchData() {
  listLoading.value = true
  try {
    const response = await jobProjectApi.list(listQuery)
    total.value = response?.total ?? 0
    list.value = response?.records ?? []
  } finally {
    listLoading.value = false
  }
}

function resetTemp() {
  Object.assign(temp, createEmptyTemp())
}

function handleCreate() {
  resetTemp()
  dialogStatus.value = 'create'
  dialogFormVisible.value = true
  nextTick(() => dataFormRef.value?.clearValidate())
}

async function createData() {
  const valid = await dataFormRef.value?.validate().catch(() => false)
  if (!valid) return
  await jobProjectApi.created({ ...temp })
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({
    title: '成功',
    message: '创建成功',
    type: 'success',
    duration: 2000
  })
}

function handleUpdate(row: JobProject) {
  Object.assign(temp, { id: row.id, name: row.name, description: row.description })
  dialogStatus.value = 'update'
  dialogFormVisible.value = true
  nextTick(() => dataFormRef.value?.clearValidate())
}

async function updateData() {
  const valid = await dataFormRef.value?.validate().catch(() => false)
  if (!valid) return
  await jobProjectApi.updated({ ...temp })
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({
    title: '成功',
    message: '更新成功',
    type: 'success',
    duration: 2000
  })
}

async function handleDelete(row: JobProject) {
  if (row.id === undefined) return
  try {
    await ElMessageBox.confirm(`确认删除项目 "${row.name}" 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await jobProjectApi.deleted({ idList: row.id })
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
