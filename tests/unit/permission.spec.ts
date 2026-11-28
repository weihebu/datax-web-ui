import { describe, expect, it } from 'vitest'
import type { RouteRecordRaw } from 'vue-router'
import { filterAsyncRoutes } from '@/store/modules/permission'

const DummyComponent = { template: '<div />' }

const sampleRoutes: RouteRecordRaw[] = [
  {
    path: '/datax/job',
    component: DummyComponent,
    meta: { roles: ['ROLE_ADMIN', 'ROLE_USER'] },
    children: [
      {
        path: 'jobInfo',
        name: 'JobInfo',
        component: DummyComponent,
        meta: { title: '任务管理' }
      },
      {
        path: 'adminOnly',
        name: 'AdminOnly',
        component: DummyComponent,
        meta: { title: '管理员专享', roles: ['ROLE_ADMIN'] }
      }
    ]
  },
  {
    path: '/datax/user',
    component: DummyComponent,
    meta: { roles: ['ROLE_ADMIN'] },
    children: [
      {
        path: 'index',
        name: 'User',
        component: DummyComponent,
        meta: { title: '用户管理' }
      }
    ]
  },
  {
    path: '/public',
    component: DummyComponent,
    meta: { title: '公共页' }
  }
]

describe('permission route filtering', () => {
  it('excludes admin-only parent and child routes for ROLE_USER', () => {
    const filtered = filterAsyncRoutes(sampleRoutes, ['ROLE_USER'])
    expect(filtered.map((r) => r.path)).toEqual(['/datax/job', '/public'])
    expect(filtered[0].children?.map((c) => c.name)).toEqual(['JobInfo'])
  })

  it('includes all authorized routes for ROLE_ADMIN without mutating source definitions', () => {
    const filtered = filterAsyncRoutes(sampleRoutes, ['ROLE_ADMIN'])
    expect(filtered.map((r) => r.path)).toEqual(['/datax/job', '/datax/user', '/public'])
    expect(filtered[0].children?.map((c) => c.name)).toEqual(['JobInfo', 'AdminOnly'])
    expect(sampleRoutes[0].children?.length).toBe(2)
  })

  it('returns only unrestricted routes when roles list is empty', () => {
    const filtered = filterAsyncRoutes(sampleRoutes, [])
    expect(filtered.map((r) => r.path)).toEqual(['/public'])
  })
})
