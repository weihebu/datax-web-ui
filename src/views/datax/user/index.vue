<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.username"
        clearable
        placeholder="用户名"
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
      <el-table-column label="用户名" align="center">
        <template #default="{ row }">{{ row.username }}</template>
      </el-table-column>
      <el-table-column label="角色" align="center">
        <template #default="{ row }">{{ row.role }}</template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="230" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleUpdate(row as DataxUser)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row as DataxUser)">删除</el-button>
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

    <el-dialog :title="textMap[dialogStatus]" v-model="dialogFormVisible" width="520px">
      <el-form
        ref="dataFormRef"
        :rules="rules"
        :model="temp"
        label-position="right"
        label-width="90px"
        style="max-width: 400px; margin-left: 24px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="temp.username" placeholder="用户名" autocomplete="off" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="temp.password"
            type="password"
            show-password
            autocomplete="new-password"
            :placeholder="dialogStatus === 'create' ? '请输入密码（至少6位）' : '留空表示不修改密码'"
          />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="temp.role" placeholder="角色类型" style="width: 100%">
            <el-option v-for="item in roles" :key="item" :label="item" :value="item" />
          </el-select>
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
import { Edit, Search } from '@element-plus/icons-vue'
import * as userApi from '@/api/datax-user'
import Pagination from '@/components/Pagination/index.vue'
import type { DataxUser } from '@/types/datax'

defineOptions({ name: 'User' })

const dataFormRef = ref<FormInstance | null>(null)
const list = ref<DataxUser[]>([])
const listLoading = ref(true)
const total = ref(0)

const listQuery = reactive({
  current: 1,
  size: 10,
  username: ''
})

const roles = ['ROLE_USER', 'ROLE_ADMIN']
const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<'create' | 'update', string> = {
  update: '编辑用户',
  create: '创建用户'
}

const rules = computed<FormRules>(() => ({
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    {
      required: dialogStatus.value === 'create',
      message: '请输入密码',
      trigger: 'blur'
    },
    {
      validator: (_rule, value: string, callback) => {
        if (value && value.length < 6) {
          callback(new Error('密码长度不能少于 6 位'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}))

function createEmptyTemp(): DataxUser {
  return {
    id: undefined,
    role: '',
    username: '',
    password: '',
    permission: ''
  }
}

const temp = reactive<DataxUser>(createEmptyTemp())

async function fetchData() {
  listLoading.value = true
  try {
    const response = await userApi.getList({
      current: listQuery.current,
      size: listQuery.size,
      username: listQuery.username || undefined
    })
    total.value = response?.content?.recordsTotal ?? 0
    list.value = response?.content?.data ?? []
  } finally {
    listLoading.value = false
  }
}

function handleFilter() {
  listQuery.current = 1
  void fetchData()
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
  await userApi.createUser({ ...temp })
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({
    title: '成功',
    message: '创建成功',
    type: 'success',
    duration: 2000
  })
}

function handleUpdate(row: DataxUser) {
  // Never echo existing password/hash back into form inputs; preserve permission field
  Object.assign(temp, {
    id: row.id,
    username: row.username,
    role: row.role,
    permission: row.permission ?? '',
    password: ''
  })
  dialogStatus.value = 'update'
  dialogFormVisible.value = true
  nextTick(() => dataFormRef.value?.clearValidate())
}

async function updateData() {
  const valid = await dataFormRef.value?.validate().catch(() => false)
  if (!valid) return
  const payload: DataxUser = {
    id: temp.id,
    username: temp.username,
    role: temp.role,
    permission: temp.permission
  }
  if (temp.password && temp.password.trim()) {
    payload.password = temp.password
  }
  await userApi.updateUser(payload)
  await fetchData()
  dialogFormVisible.value = false
  ElNotification({
    title: '成功',
    message: '更新成功',
    type: 'success',
    duration: 2000
  })
}

async function handleDelete(row: DataxUser) {
  if (row.id === undefined) return
  try {
    await ElMessageBox.confirm(`确定删除用户 "${row.username}" 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await userApi.deleteUser(row.id)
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
