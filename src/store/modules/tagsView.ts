import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RouteLocationNormalizedLoaded, RouteMeta, LocationQuery } from 'vue-router'

export interface TagView {
  path: string
  fullPath: string
  name?: string | symbol | null
  title: string
  meta: RouteMeta
  query?: LocationQuery
}

export const useTagsViewStore = defineStore('tagsView', () => {
  const visitedViews = ref<TagView[]>([])
  const cachedViews = ref<string[]>([])

  function toTagView(view: RouteLocationNormalizedLoaded | TagView): TagView {
    const title = (view.meta?.title as string) || 'no-name'
    return {
      path: view.path,
      fullPath: view.fullPath || view.path,
      name: view.name,
      title,
      meta: { ...(view.meta || {}) },
      query: 'query' in view ? view.query : undefined
    }
  }

  function addVisitedView(view: RouteLocationNormalizedLoaded | TagView) {
    if (visitedViews.value.some((v) => v.path === view.path)) return
    visitedViews.value.push(toTagView(view))
  }

  function addCachedView(view: RouteLocationNormalizedLoaded | TagView) {
    if (!view.name || typeof view.name !== 'string') return
    if (cachedViews.value.includes(view.name)) return
    if (!view.meta?.noCache) {
      cachedViews.value.push(view.name)
    }
  }

  function addView(view: RouteLocationNormalizedLoaded | TagView) {
    if (view.path.startsWith('/redirect') || view.meta?.hidden) return
    addVisitedView(view)
    addCachedView(view)
  }

  function delVisitedView(view: TagView): Promise<TagView[]> {
    return new Promise((resolve) => {
      const idx = visitedViews.value.findIndex((v) => v.path === view.path)
      if (idx !== -1) {
        visitedViews.value.splice(idx, 1)
      }
      resolve([...visitedViews.value])
    })
  }

  function delCachedView(view: TagView): Promise<string[]> {
    return new Promise((resolve) => {
      if (typeof view.name === 'string') {
        const idx = cachedViews.value.indexOf(view.name)
        if (idx !== -1) {
          cachedViews.value.splice(idx, 1)
        }
      }
      resolve([...cachedViews.value])
    })
  }

  async function delView(view: TagView) {
    await delVisitedView(view)
    await delCachedView(view)
    return {
      visitedViews: [...visitedViews.value],
      cachedViews: [...cachedViews.value]
    }
  }

  function delOthersViews(view: TagView) {
    visitedViews.value = visitedViews.value.filter(
      (v) => Boolean(v.meta?.affix) || v.path === view.path
    )
    if (typeof view.name === 'string') {
      cachedViews.value = cachedViews.value.includes(view.name) ? [view.name] : []
    } else {
      cachedViews.value = []
    }
    return Promise.resolve({
      visitedViews: [...visitedViews.value],
      cachedViews: [...cachedViews.value]
    })
  }

  function delAllViews() {
    visitedViews.value = visitedViews.value.filter((v) => Boolean(v.meta?.affix))
    cachedViews.value = []
    return Promise.resolve({
      visitedViews: [...visitedViews.value],
      cachedViews: [...cachedViews.value]
    })
  }

  function updateVisitedView(view: RouteLocationNormalizedLoaded | TagView) {
    const idx = visitedViews.value.findIndex((v) => v.path === view.path)
    if (idx !== -1) {
      visitedViews.value[idx] = { ...visitedViews.value[idx], ...toTagView(view) }
    }
  }

  return {
    visitedViews,
    cachedViews,
    addView,
    addVisitedView,
    addCachedView,
    delView,
    delVisitedView,
    delCachedView,
    delOthersViews,
    delAllViews,
    updateVisitedView
  }
})
