<template>
  <a
    v-if="isExternalLink"
    :href="to"
    target="_blank"
    rel="noopener noreferrer"
  >
    <slot />
  </a>
  <router-link v-else :to="to">
    <slot />
  </router-link>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { isExternal } from '@/utils/validate'

defineOptions({ name: 'AppLink' })

const props = defineProps<{
  to: string
}>()

const isExternalLink = computed(() => isExternal(props.to))
</script>
