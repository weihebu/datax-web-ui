import axios, { type AxiosError, type AxiosRequestConfig } from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getToken } from '@/utils/auth'
import router from '@/router'
import { useUserStore } from '@/store/modules/user'

const service = axios.create({
  baseURL: import.meta.env.VITE_BASE_API,
  timeout: 20000,
  allowAbsoluteUrls: false
})

service.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers = config.headers || {}
      config.headers['Authorization'] = token
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

let reloginDialogOpen = false

function handleAuthExpired(): void {
  if (reloginDialogOpen) return
  reloginDialogOpen = true
  ElMessageBox.confirm(
    '登录状态已失效，您可以取消留在当前页面，或重新登录。',
    '确认退出',
    {
      confirmButtonText: '重新登录',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
    .then(async () => {
      await useUserStore().resetToken()
      const current = router.currentRoute.value
      if (current.path !== '/login') {
        await router.replace(`/login?redirect=${encodeURIComponent(current.fullPath)}`)
      }
    })
    .catch(() => {})
    .finally(() => {
      reloginDialogOpen = false
    })
}

service.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res && typeof res === 'object' && 'code' in res) {
      if (res.code !== 20000 && res.code !== 0 && res.code !== 200) {
        ElMessage({
          message: res.msg || '请求失败',
          type: 'error',
          duration: 5000
        })
        if (res.code === 50008 || res.code === 50012 || res.code === 50014) {
          handleAuthExpired()
        }
        return Promise.reject(new Error(res.msg || 'Error'))
      }
      if (res.code === 0) {
        return res.data
      }
      if (res.code === 200) {
        return res
      }
    }
    return res
  },
  async (error: AxiosError<{ msg?: string; message?: string }>) => {
    const status = error.response?.status
    const message =
      error.response?.data?.msg ||
      error.response?.data?.message ||
      error.message ||
      '网络请求异常'
    ElMessage({
      message,
      type: 'error',
      duration: 5000
    })
    if (status === 401) {
      await useUserStore().resetToken()
      const current = router.currentRoute.value
      if (current.path !== '/login') {
        await router.replace(`/login?redirect=${encodeURIComponent(current.fullPath)}`)
      }
    }
    return Promise.reject(error)
  }
)

export default function request<T = any>(config: AxiosRequestConfig): Promise<T> {
  return service(config) as unknown as Promise<T>
}
