<template>
  <div />
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { sanitizeRedirect } from '@/utils/security'

defineOptions({ name: 'Redirect' })

const route = useRoute()
const router = useRouter()

const rawPath = route.params.path
const normalized = Array.isArray(rawPath) ? rawPath.join('/') : String(rawPath || '')
const targetPath = sanitizeRedirect('/' + normalized)

void router.replace({ path: targetPath, query: route.query })
</script>
