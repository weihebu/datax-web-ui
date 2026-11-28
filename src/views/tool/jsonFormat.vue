<template>
  <div class="app-container json-format-page">
    <div class="toolbar">
      <el-button type="primary" size="small" @click="formatJson">格式化</el-button>
      <el-button size="small" @click="compressJson">压缩</el-button>
      <el-button size="small" @click="handleCopy">复制结果</el-button>
      <el-button size="small" @click="clearAll">清空</el-button>
      <span v-if="parseError" class="parse-error">{{ parseError }}</span>
    </div>

    <div class="split-wrapper">
      <SplitPane :default-percent="48">
        <template #paneL>
          <div class="pane-box">
            <el-input
              v-model="originText"
              type="textarea"
              :rows="32"
              placeholder="请输入原始 JSON 内容"
              resize="none"
            />
          </div>
        </template>
        <template #paneR>
          <div class="pane-box">
            <JsonEditor v-model="formattedValue" min-height="72vh" />
          </div>
        </template>
      </SplitPane>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import SplitPane from '@/components/SplitPane/index.vue'
import JsonEditor from '@/components/JsonEditor/index.vue'
import { copyToClipboard } from '@/utils/clipboard'

defineOptions({ name: 'JsonFormat' })

const originText = ref('')
const formattedValue = ref('')
const parseError = ref('')

watch(originText, (newValue) => {
  if (!newValue.trim()) {
    formattedValue.value = ''
    parseError.value = ''
    return
  }
  try {
    const parsed = JSON.parse(newValue)
    formattedValue.value = JSON.stringify(parsed, null, 2)
    parseError.value = ''
  } catch (err) {
    parseError.value = err instanceof Error ? `JSON 语法错误：${err.message}` : 'JSON 语法错误'
  }
})

function formatJson() {
  if (!originText.value.trim()) return
  try {
    const parsed = JSON.parse(originText.value)
    const pretty = JSON.stringify(parsed, null, 2)
    originText.value = pretty
    formattedValue.value = pretty
    parseError.value = ''
  } catch {
    ElMessage.error('请输入合法的 JSON 字符串')
  }
}

function compressJson() {
  if (!originText.value.trim()) return
  try {
    const parsed = JSON.parse(originText.value)
    formattedValue.value = JSON.stringify(parsed)
    parseError.value = ''
  } catch {
    ElMessage.error('请输入合法的 JSON 字符串')
  }
}

function handleCopy() {
  if (!formattedValue.value) {
    ElMessage.warning('暂无可复制内容')
    return
  }
  void copyToClipboard(formattedValue.value)
}

function clearAll() {
  originText.value = ''
  formattedValue.value = ''
  parseError.value = ''
}
</script>

<style lang="scss" scoped>
.json-format-page {
  .toolbar {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    flex-wrap: wrap;
  }

  .parse-error {
    color: #f56c6c;
    font-size: 13px;
    margin-left: 8px;
  }

  .split-wrapper {
    height: 76vh;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    overflow: hidden;
  }

  .pane-box {
    padding: 8px;
    height: 100%;
  }
}
</style>
