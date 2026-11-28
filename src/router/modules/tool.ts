import type { RouteRecordRaw } from 'vue-router'
import Layout from '@/layout/index.vue'

const toolRouter: RouteRecordRaw = {
  path: '/tool',
  component: Layout,
  redirect: '/tool/jsonFormat',
  name: 'ToolRoot',
  meta: {
    title: '工具',
    icon: 'json'
  },
  children: [
    {
      path: 'jsonFormat',
      component: () => import('@/views/tool/jsonFormat.vue'),
      name: 'JsonFormat',
      meta: { title: 'JSON 格式化', noCache: false }
    }
  ]
}

export default toolRouter
