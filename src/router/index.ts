import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import Layout from '@/layout/index.vue'
import toolRouter from './modules/tool'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    icon?: string
    roles?: string[]
    noCache?: boolean
    affix?: boolean
    breadcrumb?: boolean
    activeMenu?: string
    hidden?: boolean
    alwaysShow?: boolean
  }
}

export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/redirect',
    component: Layout,
    meta: { hidden: true, noCache: true },
    children: [
      {
        path: '/redirect/:path(.*)*',
        component: () => import('@/views/redirect/index.vue'),
        meta: { hidden: true, noCache: true }
      }
    ]
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { hidden: true }
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/error-page/404.vue'),
    meta: { hidden: true }
  },
  {
    path: '/401',
    name: 'Unauthorized',
    component: () => import('@/views/error-page/401.vue'),
    meta: { hidden: true }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/dashboard/admin/index.vue'),
        name: 'Dashboard',
        meta: { title: '运行报表', icon: 'dashboard', affix: true }
      }
    ]
  }
]

export const asyncRoutes: RouteRecordRaw[] = [
  {
    path: '/data/log',
    name: 'StandaloneJobLog',
    component: () => import('@/views/datax/jobLog/log.vue'),
    meta: { title: '任务日志', icon: 'work', hidden: true }
  },
  {
    path: '/datax/project',
    component: Layout,
    redirect: '/datax/project/jobProject',
    name: 'ProjectRoot',
    meta: { title: '项目管理', icon: 'project' },
    children: [
      {
        path: 'jobProject',
        name: 'JobProject',
        component: () => import('@/views/datax/jobProject/index.vue'),
        meta: { title: '项目管理', icon: 'project' }
      }
    ]
  },
  {
    path: '/datax/job',
    component: Layout,
    redirect: '/datax/job/jobInfo',
    name: 'JobRoot',
    meta: { title: '任务管理', icon: 'work' },
    children: [
      {
        path: 'jobInfo',
        name: 'JobInfo',
        component: () => import('@/views/datax/jobInfo/index.vue'),
        meta: { title: '任务管理', icon: 'task-cfg' }
      },
      {
        path: 'jsonBuild',
        name: 'JsonBuild',
        component: () => import('@/views/datax/json-build/index.vue'),
        meta: { title: '任务构建', icon: 'guide', noCache: false }
      },
      {
        path: 'jsonBuildBatch',
        name: 'JsonBuildBatch',
        component: () => import('@/views/datax/json-build-batch/index.vue'),
        meta: { title: '任务批量构建', icon: 'batch-create', noCache: false }
      },
      {
        path: 'jobTemplate',
        name: 'JobTemplate',
        component: () => import('@/views/datax/jobTemplate/index.vue'),
        meta: { title: 'DataX任务模板', icon: 'task-tmp' }
      }
    ]
  },
  {
    path: '/datax/datasource',
    component: Layout,
    redirect: '/datax/datasource/jdbcDatasource',
    name: 'DatasourceRoot',
    meta: { title: '数据源管理', icon: 'cfg-datasouce' },
    children: [
      {
        path: 'jdbcDatasource',
        name: 'JdbcDatasource',
        component: () => import('@/views/datax/jdbc-datasource/index.vue'),
        meta: { title: '数据源管理', icon: 'cfg-datasouce' }
      }
    ]
  },
  {
    path: '/datax/log',
    component: Layout,
    redirect: '/datax/log/jobLog',
    name: 'LogRoot',
    meta: { title: '日志管理', icon: 'work' },
    children: [
      {
        path: 'jobLog',
        name: 'JobLog',
        component: () => import('@/views/datax/jobLog/index.vue'),
        meta: { title: '日志管理', icon: 'log' }
      }
    ]
  },
  {
    path: '/datax/executor',
    component: Layout,
    redirect: '/datax/executor/executor',
    name: 'ExecutorRoot',
    meta: { title: '执行器管理', icon: 'work' },
    children: [
      {
        path: 'executor',
        name: 'Executor',
        component: () => import('@/views/datax/executor/index.vue'),
        meta: { title: '执行器管理', icon: 'exe-cfg' }
      }
    ]
  },
  {
    path: '/datax/user',
    component: Layout,
    redirect: '/datax/user/user',
    name: 'UserRoot',
    meta: { title: '用户管理', icon: 'work', roles: ['ROLE_ADMIN'] },
    children: [
      {
        path: 'user',
        name: 'User',
        component: () => import('@/views/datax/user/index.vue'),
        meta: { title: '用户管理', icon: 'table', roles: ['ROLE_ADMIN'] }
      }
    ]
  },
  {
    path: '/datax/registry',
    component: Layout,
    redirect: '/datax/registry/registry',
    name: 'RegistryRoot',
    meta: { title: '资源监控', icon: 'work' },
    children: [
      {
        path: 'registry',
        name: 'Registry',
        component: () => import('@/views/datax/registry/index.vue'),
        meta: { title: '资源监控', icon: 'battery-line' }
      }
    ]
  },
  toolRouter,
  {
    path: '/:pathMatch(.*)*',
    name: 'CatchAll404',
    redirect: '/404',
    meta: { hidden: true }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: constantRoutes
})

const dynamicRouteRemovers: Array<() => void> = []

export function registerDynamicRoutes(routes: RouteRecordRaw[]): void {
  resetRouter()
  for (const route of routes) {
    dynamicRouteRemovers.push(router.addRoute(route))
  }
}

export function resetRouter(): void {
  while (dynamicRouteRemovers.length > 0) {
    const remove = dynamicRouteRemovers.pop()
    remove?.()
  }
}

export default router
