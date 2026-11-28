import router, { registerDynamicRoutes } from './router'
import { ElMessage } from 'element-plus'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken } from '@/utils/auth'
import getPageTitle from '@/utils/get-page-title'
import { useUserStore } from '@/store/modules/user'
import { usePermissionStore } from '@/store/modules/permission'

NProgress.configure({ showSpinner: false })

const whiteList = ['/login', '/401', '/404']

router.beforeEach(async (to) => {
  NProgress.start()
  document.title = getPageTitle(to.meta?.title)

  const hasToken = getToken()
  const userStore = useUserStore()
  const permissionStore = usePermissionStore()

  if (hasToken) {
    if (to.path === '/login') {
      NProgress.done()
      return { path: '/' }
    }

    const hasRoles = userStore.roles && userStore.roles.length > 0
    const hasLoadedRoutes = permissionStore.addRoutes.length > 0
    if (hasRoles && hasLoadedRoutes) {
      return true
    }

    try {
      const { roles } = await userStore.getInfo()
      const accessRoutes = permissionStore.generateRoutes(roles)
      registerDynamicRoutes(accessRoutes)
      return { ...to, replace: true }
    } catch (error) {
      await userStore.resetToken()
      const message = error instanceof Error ? error.message : String(error || '鉴权失败')
      ElMessage.error(message)
      NProgress.done()
      return `/login?redirect=${encodeURIComponent(to.fullPath)}`
    }
  }

  if (whiteList.includes(to.path)) {
    return true
  }

  NProgress.done()
  return `/login?redirect=${encodeURIComponent(to.fullPath)}`
})

router.afterEach(() => {
  NProgress.done()
})
