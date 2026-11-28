import { defineStore } from 'pinia'
import { ref } from 'vue'
import defaultSettings from '@/settings'

export const useSettingsStore = defineStore('settings', () => {
  const title = ref(defaultSettings.title)
  const tagsView = ref(defaultSettings.tagsView)
  const fixedHeader = ref(defaultSettings.fixedHeader)
  const sidebarLogo = ref(defaultSettings.sidebarLogo)

  return {
    title,
    tagsView,
    fixedHeader,
    sidebarLogo
  }
})
