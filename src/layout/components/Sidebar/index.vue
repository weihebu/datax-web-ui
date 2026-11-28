<template>
  <div :class="{ 'has-logo': settingsStore.sidebarLogo }">
    <Logo v-if="settingsStore.sidebarLogo" :collapse="isCollapse" />
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :background-color="sidebarTheme.menuBg"
        :text-color="sidebarTheme.menuText"
        :unique-opened="false"
        :active-text-color="sidebarTheme.menuActiveText"
        :collapse-transition="false"
        mode="vertical"
      >
        <SidebarItem
          v-for="routeItem in permissionStore.routes"
          :key="routeItem.path"
          :item="routeItem"
          :base-path="routeItem.path"
        />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/store/modules/app'
import { usePermissionStore } from '@/store/modules/permission'
import { useSettingsStore } from '@/store/modules/settings'
import { sidebarTheme } from '@/styles/theme'
import Logo from './Logo.vue'
import SidebarItem from './SidebarItem.vue'

defineOptions({ name: 'Sidebar' })

const route = useRoute()
const appStore = useAppStore()
const permissionStore = usePermissionStore()
const settingsStore = useSettingsStore()

const activeMenu = computed(() => {
  if (route.meta?.activeMenu) {
    return route.meta.activeMenu
  }
  return route.path
})

const isCollapse = computed(() => !appStore.sidebar.opened)
</script>
