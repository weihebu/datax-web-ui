<template>
  <div class="app-container">
    <div class="filter-container">
      <el-button class="filter-item" type="primary" :icon="Edit" @click="handleCreate">
        添加
      </el-button>
    </div>

    <el-table
      v-loading="listLoading"
      :data="pagedList"
      element-loading-text="Loading"
      border
      fit
      highlight-current-row
    >
      <el-table-column label="排序" width="70" align="center">
        <template #default="{ row }">{{ row.order }}</template>
      </el-table-column>
      <el-table-column label="名称" width="140" align="center" show-overflow-tooltip>
        <template #default="{ row }">{{ row.title }}</template>
      </el-table-column>
      <el-table-column label="分组标识" width="200" align="center">
        <template #default="{ row }">{{ row.appName }}</template>
      </el-table-column>
      <el-table-column label="注册方式" width="110" align="center" show-overflow-tooltip>
        <template #default="{ row }">{{ getAddressTypeLabel(row.addressType) }}</template>
      </el-table-column>
      <el-table-column label="在线机器" align="center" show-overflow-tooltip>
        <template #default="{ row }">{{ row.addressList }}</template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="230" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleUpdate(row as ExecutorGroup)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row as ExecutorGroup)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <Pagination
      v-show="total > 0"
      :total="total"
      v-model:page="listQuery.current"
      v-model:limit="listQuery.size"
    />

    <el-dialog :title="textMap[dialogStatus]" v-model="dialogFormVisible" width="560px">
      <el-form
        ref="dataFormRef"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="90px"
        style="max-width: 440px; margin-left: 24px"
      >
        <el-form-item label="AppName" prop="appName">
          <el-input v-model="temp.appName" placeholder="AppName" />
        </el-form-item>
        <el-form-item label="名称" prop="title">
          <el-input v-model="temp.title" placeholder="请输入执行器名称" />
        </el-form-item>
        <el-form-item label="排序" prop="order">
          <el-input-number v-model="temp.order" :min="0" placeholder="执行器序号" style="width: 100%" />
        </el-form-item>
        <el-form-item label="注册方式" prop="addressType">
          <el-radio-group v-model="temp.addressType">
            <el-radio :value="0">自动注册</el-radio>
            <el-radio :value="1">手动录入</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="机器地址" prop="addressList">
          <el-input
            v-model="temp.addressList"
            :disabled="temp.addressType === 0"
            placeholder="多个以逗号分隔"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { ElMessageBox, ElNotification, type FormInstance, type FormRules } from 'element-plus'
import { Edit } from '@element-plus/icons-vue'
import * as executorApi from '@/api/datax-executor'
import Pagination from '@/components/Pagination/index.vue'
import type { ExecutorGroup, SelectOption } from '@/types/datax'

defineOptions({ name: 'Executor' })

const dataFormRef = ref<FormInstance | null>(null)
const list = ref<ExecutorGroup[]>([])
const listLoading = ref(true)
const total = ref(0)

const listQuery = reactive({
  current: 1,
  size: 10
})

const pagedList = computed(() => {
  const start = (listQuery.current - 1) * listQuery.size
  return list.value.slice(start, start + listQuery.size)
})

const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<'create' | 'update', string> = {
  update: '编辑执行器',
  create: '创建执行器'
}

const addressTypes: SelectOption<number>[] = [
  { value: 0, label: '自动注册' },
  { value: 1, label: '手动录入' }
]

const rules: FormRules = {
  appName: [{ required: true, message: '请输入 AppName', trigger: 'blur' }],
  title: [{ required: true, message: '请输入执行器名称', trigger: 'blur' }],
  order: [{ required: true, message: '请输入排序号', trigger: 'blur' }],
  addressType: [{ required: true, message: '请选择注册方式', trigger: 'change' }]
}

function createEmptyTemp(): ExecutorGroup {
  return {
    id: undefined,
    appName: '',
    title: '',
    order: 1,
    addressType: 0,
    addressList: ''
  }
}

const temp = reactive<ExecutorGroup>(createEmptyTemp())

function getAddressTypeLabel(val: number): string {
  return addressTypes.find((t) => t.value === val)?.label ?? '-'
}

async function fetchData() {
  listLoading.value = true
  try {
    const response = await executorApi.getList()
    list.value = response?.content ?? []
    total.value = list.value.length
  } finally {
    listLoading.value = false
  }
}

function handleCreate() {
  Object.assign(temp, createEmptyTemp())
  dialogStatus.value = 'create'
  dialogFormVisible.value = true
  nextTick(() => dataFormRef.value?.clearValidate())
}

async function createData() {
  const valid = await dataFormRef.value?.validate().catch(() => false)
  if (!valid) return
  await executorApi.created({ ...temp })
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({
    title: '成功',
    message: '创建成功',
    type: 'success',
    duration: 2000
  })
}

function handleUpdate(row: ExecutorGroup) {
  Object.assign(temp, createEmptyTemp(), row)
  dialogStatus.value = 'update'
  dialogFormVisible.value = true
  nextTick(() => dataFormRef.value?.clearValidate())
}

async function updateData() {
  const valid = await dataFormRef.value?.validate().catch(() => false)
  if (!valid) return
  await executorApi.updated({ ...temp })
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({
    title: '成功',
    message: '更新成功',
    type: 'success',
    duration: 2000
  })
}

async function handleDelete(row: ExecutorGroup) {
  if (row.id === undefined) return
  try {
    await ElMessageBox.confirm(`确定删除执行器 "${row.title}" 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await executorApi.deleted(row.id)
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
