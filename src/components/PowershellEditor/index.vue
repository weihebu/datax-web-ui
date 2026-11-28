<template>
  <CodeEditor
    ref="editorRef"
    :model-value="modelValue"
    language="powershell"
    :readonly="readonly"
    @update:model-value="emit('update:modelValue', $event)"
    @change="emit('change', $event)"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodeEditor from '@/components/CodeEditor/index.vue'

defineOptions({ name: 'PowershellEditor' })

withDefaults(
  defineProps<{
    modelValue?: string
    readonly?: boolean
  }>(),
  {
    modelValue: '',
    readonly: false
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
}>()

const editorRef = ref<InstanceType<typeof CodeEditor> | null>(null)

function getValue(): string {
  return editorRef.value?.getValue() ?? ''
}

defineExpose({ getValue })
</script>
