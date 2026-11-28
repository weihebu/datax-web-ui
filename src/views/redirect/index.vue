<template>
  <div />
</template>

<script setup lang="ts">
import { onBeforeMount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sanitizeRedirect } from '@/utils/security'

const route = useRoute()
const router = useRouter()

onBeforeMount(() => {
  const rawPath = route.params.path
  const normalized = Array.isArray(rawPath) ? rawPath.join('/') : String(rawPath || '')
  const targetPath = sanitizeRedirect('/' + normalized)
  void router.replace({ path: targetPath, query: route.query })
})
</script>
