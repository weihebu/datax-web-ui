import { onActivated, onBeforeUnmount, onDeactivated, onMounted, type Ref } from 'vue'
import type { ECharts } from '@/utils/echarts'
import { debounce } from '@/utils'

export function useChartResize(chartRef: Ref<ECharts | null>) {
  let sidebarElm: Element | null = null

  const resizeHandler = debounce(() => {
    chartRef.value?.resize()
  }, 100)

  const sidebarResizeHandler = (e: Event) => {
    if ((e as TransitionEvent).propertyName === 'width') {
      resizeHandler()
    }
  }

  function bindListeners() {
    window.addEventListener('resize', resizeHandler)
    sidebarElm = document.getElementsByClassName('sidebar-container')[0] || null
    sidebarElm?.addEventListener('transitionend', sidebarResizeHandler)
  }

  function unbindListeners() {
    window.removeEventListener('resize', resizeHandler)
    sidebarElm?.removeEventListener('transitionend', sidebarResizeHandler)
    sidebarElm = null
  }

  onMounted(bindListeners)
  onBeforeUnmount(unbindListeners)
  onActivated(() => {
    bindListeners()
    resizeHandler()
  })
  onDeactivated(unbindListeners)
}
