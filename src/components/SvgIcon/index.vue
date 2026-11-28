<template>
  <div
    v-if="isExternalIcon"
    :style="styleExternalIcon"
    class="svg-external-icon svg-icon"
    v-bind="$attrs"
  />
  <svg v-else :class="svgClass" aria-hidden="true" v-bind="$attrs">
    <use :href="iconName" :xlink:href="iconName" />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { isExternal } from '@/utils/validate'

defineOptions({ name: 'SvgIcon', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    iconClass: string
    className?: string
  }>(),
  {
    className: ''
  }
)

const isExternalIcon = computed(() => isExternal(props.iconClass))
const iconName = computed(() => `#icon-${props.iconClass}`)
const svgClass = computed(() => (props.className ? `svg-icon ${props.className}` : 'svg-icon'))
const styleExternalIcon = computed(() => {
  const safeUrl = encodeURI(props.iconClass).replace(
    /[()'"]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16)}`
  )
  return {
    mask: `url("${safeUrl}") no-repeat 50% 50%`,
    '-webkit-mask': `url("${safeUrl}") no-repeat 50% 50%`
  }
})
</script>

<style scoped>
.svg-icon {
  width: 1em;
  height: 1em;
  vertical-align: -0.15em;
  fill: currentColor;
  overflow: hidden;
}

.svg-external-icon {
  background-color: currentColor;
  mask-size: cover !important;
  display: inline-block;
}
</style>
