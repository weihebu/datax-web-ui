<template>
  <el-breadcrumb class="app-breadcrumb" separator="/">
    <transition-group name="breadcrumb">
      <el-breadcrumb-item v-for="(item, index) in levelList" :key="item.path">
        <span
          v-if="item.redirect === 'noRedirect' || index === levelList.length - 1"
          class="no-redirect"
        >
          {{ item.meta?.title }}
        </span>
        <a v-else @click.prevent="handleLink(item)">{{ item.meta?.title }}</a>
      </el-breadcrumb-item>
    </transition-group>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter, type RouteLocationMatched } from 'vue-router'

defineOptions({ name: 'Breadcrumb' })

interface BreadcrumbItem {
  path: string
  redirect?: unknown
  meta?: { title?: string; breadcrumb?: boolean }
}

const route = useRoute()
const router = useRouter()
const levelList = ref<BreadcrumbItem[]>([])

function isDashboard(matchedRoute?: RouteLocationMatched): boolean {
  const name = matchedRoute?.name
  if (!name) return false
  return String(name).trim().toLocaleLowerCase() === 'dashboard'
}

function getBreadcrumb() {
  const matched: BreadcrumbItem[] = route.matched
    .filter((item) => item.meta && item.meta.title)
    .map((item) => ({
      path: item.path,
      redirect: item.redirect,
      meta: item.meta
    }))

  const first = route.matched.filter((item) => item.meta && item.meta.title)[0]
  if (!isDashboard(first)) {
    matched.unshift({ path: '/dashboard', meta: { title: '运行报表' } })
  }

  levelList.value = matched.filter(
    (item) => item.meta && item.meta.title && item.meta.breadcrumb !== false
  )
}

function compilePath(path: string): string {
  const params = route.params
  return path.replace(/:([a-zA-Z0-9_]+)/g, (_, key: string) => {
    const val = params[key]
    return encodeURIComponent(Array.isArray(val) ? val.join('/') : String(val ?? ''))
  })
}

function handleLink(item: BreadcrumbItem) {
  if (typeof item.redirect === 'string' && item.redirect && item.redirect !== 'noRedirect') {
    void router.push(item.redirect)
    return
  }
  void router.push(compilePath(item.path))
}

watch(
  () => route.path,
  (newPath) => {
    if (newPath.startsWith('/redirect/')) return
    getBreadcrumb()
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.app-breadcrumb.el-breadcrumb {
  display: inline-block;
  font-size: 14px;
  line-height: 50px;
  margin-left: 8px;

  .no-redirect {
    color: #97a8be;
    cursor: text;
  }
}
</style>
