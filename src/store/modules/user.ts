import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi, logout as logoutApi } from '@/api/user'
import { getToken, parseRolesFromJwt, removeToken, setToken } from '@/utils/auth'
import { resetRouter } from '@/router'
import { usePermissionStore } from '@/store/modules/permission'
import { useTagsViewStore } from '@/store/modules/tagsView'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(getToken() || '')
  const name = ref<string>('')
  const avatar = ref<string>('/avatar.jpg')
  const roles = ref<string[]>([])

  async function login(userInfo: { username: string; password: string; rememberMe?: boolean }) {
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
    roles.value = normalizedRoles
    setToken(data, rememberMe)
    localStorage.setItem('roles', JSON.stringify(normalizedRoles))
  }

  async function getInfo(): Promise<{ roles: string[] }> {
    const currentToken = token.value || getToken()
    if (!currentToken) {
      throw new Error('Missing authentication token')
    }
    // Prefer roles embedded in the signed JWT payload when present to prevent
    // trivial client-side localStorage tampering.
    const jwtRoles = parseRolesFromJwt(currentToken)
    if (jwtRoles && jwtRoles.length > 0) {
      roles.value = jwtRoles
      return { roles: jwtRoles }
    }

    // Fallback to validated roles stored at login for backends that omit role claims in JWT.
    let storedRoles: unknown = null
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

  async function logout() {
    try {
      await logoutApi()
    } catch {
      // Proceed with local session teardown even if backend logout endpoint is unavailable
    } finally {
      clearClientSession()
    }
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
