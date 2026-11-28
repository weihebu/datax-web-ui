import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import Cookies from 'js-cookie'

export type ElementSize = 'large' | 'default' | 'small'
export type DeviceType = 'desktop' | 'mobile'

function normalizeSize(raw?: string): ElementSize {
  if (raw === 'large' || raw === 'small' || raw === 'default') return raw
  if (raw === 'mini') return 'small'
  return 'default'
}

export const useAppStore = defineStore('app', () => {
  const sidebar = reactive({
    opened: Cookies.get('sidebarStatus') ? Boolean(Number(Cookies.get('sidebarStatus'))) : true,
    withoutAnimation: false
  })
  const device = ref<DeviceType>('desktop')
  const size = ref<ElementSize>(normalizeSize(Cookies.get('size')))

  function toggleSideBar() {
    sidebar.opened = !sidebar.opened
    sidebar.withoutAnimation = false
    Cookies.set('sidebarStatus', sidebar.opened ? '1' : '0', { sameSite: 'strict' })
  }

  function closeSideBar(withoutAnimation: boolean) {
    Cookies.set('sidebarStatus', '0', { sameSite: 'strict' })
    sidebar.opened = false
    sidebar.withoutAnimation = withoutAnimation
  }

  function toggleDevice(nextDevice: DeviceType) {
    device.value = nextDevice
  }

  function setSize(nextSize: ElementSize) {
    size.value = nextSize
    Cookies.set('size', nextSize, { sameSite: 'strict' })
  }

  return {
    sidebar,
    device,
    size,
    toggleSideBar,
    closeSideBar,
    toggleDevice,
    setSize
  }
})
