<template>
  <div ref="containerRef" id="tags-view-container" class="tags-view-container">
    <ScrollPane ref="scrollPaneRef" class="tags-view-wrapper">
      <router-link
        v-for="tag in visitedViews"
        :key="tag.path"
        :to="{ path: tag.path, query: tag.query }"
        custom
        v-slot="{ navigate }"
      >
        <span
          :ref="(el) => setTagRef(tag.path, el as HTMLElement | null)"
          :class="{ active: isActive(tag) }"
          class="tags-view-item"
          @click="navigate"
          @click.middle="closeSelectedTag(tag)"
          @contextmenu.prevent="openMenu(tag, $event)"
        >
          {{ tag.title }}
          <el-icon
            v-if="!tag.meta?.affix"
            class="close-icon"
            @click.prevent.stop="closeSelectedTag(tag)"
          >
            <Close />
          </el-icon>
        </span>
      </router-link>
    </ScrollPane>
    <ul v-show="visible" :style="{ left: left + 'px', top: top + 'px' }" class="contextmenu">
      <li @click="refreshSelectedTag(selectedTag)">刷新</li>
      <li v-if="!(selectedTag?.meta?.affix)" @click="closeSelectedTag(selectedTag)">关闭</li>
      <li @click="closeOthersTags">关闭其他</li>
      <li @click="closeAllTags(selectedTag)">关闭所有</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter, type RouteRecordRaw } from 'vue-router'
import { Close } from '@element-plus/icons-vue'
import { useTagsViewStore, type TagView } from '@/store/modules/tagsView'
import { usePermissionStore } from '@/store/modules/permission'
import { resolvePath } from '@/utils/validate'
import ScrollPane from './ScrollPane.vue'

defineOptions({ name: 'TagsView' })

const route = useRoute()
const router = useRouter()
const tagsViewStore = useTagsViewStore()
const permissionStore = usePermissionStore()

const containerRef = ref<HTMLElement | null>(null)
const scrollPaneRef = ref<InstanceType<typeof ScrollPane> | null>(null)
const tagElements = new Map<string, HTMLElement>()

const visible = ref(false)
const top = ref(0)
const left = ref(0)
const selectedTag = ref<TagView | null>(null)
const affixTags = ref<TagView[]>([])

const visitedViews = computed(() => tagsViewStore.visitedViews)
const routes = computed(() => permissionStore.routes)

function setTagRef(path: string, el: HTMLElement | null) {
  if (el) {
    tagElements.set(path, el)
  } else {
    tagElements.delete(path)
  }
}

function isActive(tag: TagView): boolean {
  return tag.path === route.path
}

function filterAffixTags(routeList: RouteRecordRaw[], basePath = '/'): TagView[] {
  let tags: TagView[] = []
  for (const r of routeList) {
    if (r.meta?.affix) {
      const tagPath = resolvePath(basePath, r.path)
      tags.push({
        fullPath: tagPath,
        path: tagPath,
        name: r.name,
        title: (r.meta?.title as string) || 'no-name',
        meta: { ...r.meta }
      })
    }
    if (r.children && r.children.length > 0) {
      const childTags = filterAffixTags(r.children, resolvePath(basePath, r.path))
      tags = tags.concat(childTags)
    }
  }
  return tags
}

function initTags() {
  affixTags.value = filterAffixTags(routes.value)
  for (const tag of affixTags.value) {
    if (tag.name) {
      tagsViewStore.addVisitedView(tag)
    }
  }
}

function addTags() {
  if (route.name) {
    tagsViewStore.addView(route)
  }
}

function moveToCurrentTag() {
  nextTick(() => {
    const el = tagElements.get(route.path) ?? null
    scrollPaneRef.value?.moveToTarget(el)
    const current = visitedViews.value.find((v) => v.path === route.path)
    if (current && current.fullPath !== route.fullPath) {
      tagsViewStore.updateVisitedView(route)
    }
  })
}

async function refreshSelectedTag(view: TagView | null) {
  if (!view) return
  await tagsViewStore.delCachedView(view)
  nextTick(() => {
    void router.replace({ path: `/redirect${view.fullPath}` })
  })
}

async function closeSelectedTag(view: TagView | null) {
  if (!view) return
  const { visitedViews: remaining } = await tagsViewStore.delView(view)
  if (isActive(view)) {
    toLastView(remaining, view)
  }
}

async function closeOthersTags() {
  if (!selectedTag.value) return
  await router.push(selectedTag.value.fullPath)
  await tagsViewStore.delOthersViews(selectedTag.value)
  moveToCurrentTag()
}

async function closeAllTags(view: TagView | null) {
  const { visitedViews: remaining } = await tagsViewStore.delAllViews()
  if (view && affixTags.value.some((tag) => tag.path === view.path)) {
    return
  }
  toLastView(remaining, view)
}

function toLastView(remainingViews: TagView[], view: TagView | null) {
  const latestView = remainingViews[remainingViews.length - 1]
  if (latestView) {
    void router.push(latestView.fullPath)
  } else if (view?.name === 'Dashboard') {
    void router.replace({ path: `/redirect${view.fullPath}` })
  } else {
    void router.push('/')
  }
}

function openMenu(tag: TagView, e: MouseEvent) {
  const menuMinWidth = 105
  const container = containerRef.value
  const offsetLeft = container ? container.getBoundingClientRect().left : 0
  const offsetWidth = container ? container.offsetWidth : window.innerWidth
  const maxLeft = offsetWidth - menuMinWidth
  const calculatedLeft = e.clientX - offsetLeft + 15

  left.value = calculatedLeft > maxLeft ? maxLeft : calculatedLeft
  top.value = e.clientY
  visible.value = true
  selectedTag.value = tag
}

function closeMenu() {
  visible.value = false
}

watch(
  () => route.fullPath,
  () => {
    addTags()
    moveToCurrentTag()
  }
)

watch(visible, (value) => {
  if (value) {
    document.body.addEventListener('click', closeMenu)
  } else {
    document.body.removeEventListener('click', closeMenu)
  }
})

onMounted(() => {
  initTags()
  addTags()
})

onBeforeUnmount(() => {
  document.body.removeEventListener('click', closeMenu)
})
</script>

<style lang="scss" scoped>
.tags-view-container {
  height: 34px;
  width: 100%;
  background: #fff;
  border-bottom: 1px solid #d8dce5;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.12), 0 0 3px 0 rgba(0, 0, 0, 0.04);

  .tags-view-wrapper {
    .tags-view-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      position: relative;
      cursor: pointer;
      height: 26px;
      line-height: 26px;
      border: 1px solid #d8dce5;
      color: #495060;
      background: #fff;
      padding: 0 8px;
      font-size: 12px;
      margin-left: 5px;
      margin-top: 4px;

      &:first-of-type {
        margin-left: 15px;
      }

      &:last-of-type {
        margin-right: 15px;
      }

      &.active {
        background-color: #42b983;
        color: #fff;
        border-color: #42b983;

        &::before {
          content: '';
          background: #fff;
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          position: relative;
          margin-right: 2px;
        }
      }

      .close-icon {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        font-size: 10px;
        transition: all 0.2s ease;

        &:hover {
          background-color: #b4bccc;
          color: #fff;
        }
      }
    }
  }

  .contextmenu {
    margin: 0;
    background: #fff;
    z-index: 3000;
    position: fixed;
    list-style-type: none;
    padding: 5px 0;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 400;
    color: #333;
    box-shadow: 2px 2px 3px 0 rgba(0, 0, 0, 0.3);

    li {
      margin: 0;
      padding: 7px 16px;
      cursor: pointer;

      &:hover {
        background: #eee;
      }
    }
  }
}
</style>
