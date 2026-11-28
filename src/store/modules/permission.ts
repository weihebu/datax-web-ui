import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { asyncRoutes, constantRoutes } from '@/router'

function hasPermission(roles: string[], route: RouteRecordRaw): boolean {
  const requiredRoles = route.meta?.roles as string[] | undefined
  if (requiredRoles && requiredRoles.length > 0) {
    return roles.some((role) => requiredRoles.includes(role))
  }
  return true
}

export function filterAsyncRoutes(routes: RouteRecordRaw[], roles: string[]): RouteRecordRaw[] {
  const res: RouteRecordRaw[] = []
  for (const route of routes) {
    const tmp: RouteRecordRaw = { ...route }
    if (hasPermission(roles, tmp)) {
      if (tmp.children && tmp.children.length > 0) {
        tmp.children = filterAsyncRoutes(tmp.children, roles)
      }
      res.push(tmp)
    }
  }
  return res
}

export const usePermissionStore = defineStore('permission', () => {
  const routes = ref<RouteRecordRaw[]>([])
  const addRoutes = ref<RouteRecordRaw[]>([])

  function generateRoutes(roles: string[]): RouteRecordRaw[] {
    const accessedRoutes = roles.includes('ROLE_ADMIN')
      ? asyncRoutes
      : filterAsyncRoutes(asyncRoutes, roles)
    addRoutes.value = accessedRoutes
    routes.value = constantRoutes.concat(accessedRoutes)
    return accessedRoutes
  }

  function resetRoutes() {
    routes.value = []
    addRoutes.value = []
  }

  return {
    routes,
    addRoutes,
    generateRoutes,
    resetRoutes
  }
})
