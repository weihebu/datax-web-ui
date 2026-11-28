<template>
  <div>
    <div class="log-toolbar">
      <el-button type="primary" @click="loadLog">刷新日志</el-button>
    </div>
    <div v-loading="logLoading" class="log-container">
      <pre>{{ logContent }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import * as logApi from '@/api/datax-job-log'

defineOptions({ name: 'StandaloneJobLog' })

const route = useRoute()
const logContent = ref('')
const logLoading = ref(false)

async function loadLog() {
  logLoading.value = true
  try {
    const response = await logApi.viewJobLog(
      String(route.query.executorAddress || ''),
      String(route.query.triggerTime || ''),
      String(route.query.id || ''),
      String(route.query.fromLineNum || 1)
    )
    const content = response?.content?.logContent ?? ''
    if (content !== '\n') {
      logContent.value = content
    }
  } finally {
    logLoading.value = false
  }
}

onMounted(() => {
  void loadLog()
})
</script>

<style lang="scss" scoped>
.log-toolbar {
  background-color: #304156;
  padding: 10px 20px;
  text-align: right;
}

.log-container {
  background: #f5f5f5;
  height: calc(100vh - 100px);
  overflow: auto;
  margin: 20px;
  border: 1px solid #ddd;

  pre {
    display: block;
    padding: 12px;
    margin: 0;
    word-break: break-all;
    word-wrap: break-word;
    color: #334851;
    background-color: #f5f5f5;
  }
}
</style>
