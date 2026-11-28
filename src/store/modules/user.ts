import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi } from '@/api/user'
import { getToken, inspectJwtToken, removeToken, setToken } from '@/utils/auth'
import { resetRouter } from '@/router'
import { usePermissionStore } from '@/store/modules/permission'
import { useTagsViewStore } from '@/store/modules/tagsView'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(getToken() || '')
  const name = ref<string>('')
  const avatar = ref<string>('/avatar.jpg')
  const roles = ref<string[]>([])

  function clearClientSession() {
    token.value = ''
    name.value = ''
    roles.value = []
    removeToken()
    localStorage.removeItem('roles')
    localStorage.removeItem('countSucTotal')
    localStorage.removeItem('countRunningTotal')
    localStorage.removeItem('countFailTotal')
    resetRouter()
    usePermissionStore().resetRoutes()
    void useTagsViewStore().delAllViews()
  }

  async function login(userInfo: { username: string; password: string; rememberMe?: boolean }) {
    // Always tear down any prior session routes/tabs before establishing a new login
    // so role transitions (e.g. ROLE_ADMIN -> ROLE_USER after 401) cannot leak routes.
    clearClientSession()

    const rememberMe = Boolean(userInfo.rememberMe)
    const response = await loginApi({
      username: userInfo.username.trim(),
      password: userInfo.password,
      rememberMe: rememberMe ? 1 : 0
    })
    const { data, roles: loginRoles } = response.content
    const normalizedRoles = Array.isArray(loginRoles)
      ? loginRoles.filter((r): r is string => typeof r === 'string' && r.length > 0)
      : []
    token.value = data
    name.value = userInfo.username.trim()
    // Leave roles empty here so the route guard atomically runs getInfo + generateRoutes
    roles.value = []
    setToken(data, rememberMe)
    localStorage.setItem('roles', JSON.stringify(normalizedRoles))
  }

  async function getInfo(): Promise<{ roles: string[] }> {
    const currentToken = token.value || getToken()
    if (!currentToken) {
      throw new Error('缺少认证凭据，请重新登录')
    }

    const jwtInfo = inspectJwtToken(currentToken)
    if (jwtInfo.isJwt) {
      if (jwtInfo.expired || !jwtInfo.notBeforeValid) {
        throw new Error('登录状态已过期，请重新登录')
      }
      if (jwtInfo.roles && jwtInfo.roles.length > 0) {
        roles.value = jwtInfo.roles
        return { roles: jwtInfo.roles }
      }
    }

    // Fallback to validated roles stored at login for backends that omit role claims in JWT.
    let storedRoles: unknown
    try {
      const raw = localStorage.getItem('roles')
      storedRoles = raw ? JSON.parse(raw) : null
    } catch {
      storedRoles = null
    }
    if (!Array.isArray(storedRoles) || storedRoles.length === 0) {
      throw new Error('登录信息已失效，请重新登录')
    }
    const validRoles = storedRoles.filter(
      (item): item is string => typeof item === 'string' && item.trim().length > 0
    )
    if (validRoles.length === 0) {
      throw new Error('角色信息无效，请重新登录')
    }
    roles.value = validRoles
    return { roles: validRoles }
  }

  async function logout() {
    // datax-web uses stateless JWT and does not expose /api/user/logout
    clearClientSession()
  }

  async function resetToken() {
    clearClientSession()
  }

  return {
    token,
    name,
    avatar,
    roles,
    login,
    getInfo,
    logout,
    resetToken
  }
})
