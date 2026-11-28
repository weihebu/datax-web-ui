<template>
  <div v-if="!item.meta?.hidden">
    <template
      v-if="
        hasOneShowingChild(item.children, item) &&
          (!onlyOneChild?.children || onlyOneChild.noShowingChildren) &&
          !item.meta?.alwaysShow
      "
    >
      <AppLink v-if="onlyOneChild && onlyOneChild.meta" :to="resolveMenuPath(onlyOneChild.path)">
        <el-menu-item
          :index="resolveMenuPath(onlyOneChild.path)"
          :class="{ 'submenu-title-noDropdown': !isNest }"
        >
          <svg-icon v-if="onlyOneChild.meta.icon || item.meta?.icon" :icon-class="onlyOneChild.meta.icon || item.meta?.icon || ''" />
          <template #title>
            <span>{{ onlyOneChild.meta.title }}</span>
          </template>
        </el-menu-item>
      </AppLink>
    </template>

    <el-sub-menu v-else :index="resolveMenuPath(item.path)" teleported>
      <template #title>
        <MenuItem v-if="item.meta" :icon="item.meta.icon" :title="item.meta.title" />
      </template>
      <SidebarItem
        v-for="child in item.children"
        :key="child.path"
        :is-nest="true"
        :item="child"
        :base-path="resolveMenuPath(child.path)"
        class="nest-menu"
      />
    </el-sub-menu>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { isExternal, resolvePath } from '@/utils/validate'
import MenuItem from './Item.vue'
import AppLink from './Link.vue'

defineOptions({ name: 'SidebarItem' })

const props = withDefaults(
  defineProps<{
    item: RouteRecordRaw
    isNest?: boolean
    basePath?: string
  }>(),
  {
    isNest: false,
    basePath: ''
  }
)

type DisplayRoute = RouteRecordRaw & { noShowingChildren?: boolean }

const onlyOneChild = ref<DisplayRoute | null>(null)

function hasOneShowingChild(children: RouteRecordRaw[] = [], parent: RouteRecordRaw): boolean {
  const showingChildren = children.filter((item) => {
    if (item.meta?.hidden) {
      return false
    }
    onlyOneChild.value = item
    return true
  })

  if (showingChildren.length === 1) {
    return true
  }

  if (showingChildren.length === 0) {
    onlyOneChild.value = { ...parent, path: '', noShowingChildren: true }
    return true
  }

  return false
}

function resolveMenuPath(routePath: string): string {
  if (isExternal(routePath)) {
    return routePath
  }
  if (isExternal(props.basePath)) {
    return props.basePath
  }
  return resolvePath(props.basePath, routePath)
}
</script>
