<template>
  <CodeEditor
    ref="editorRef"
    :model-value="modelValue"
    language="json"
    :readonly="readonly"
    :min-height="minHeight"
    @update:model-value="onUpdate"
    @change="onChange"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodeEditor from '@/components/CodeEditor/index.vue'

defineOptions({ name: 'JsonEditor' })

withDefaults(
  defineProps<{
    modelValue?: string | Record<string, unknown> | null
    readonly?: boolean
    minHeight?: string
  }>(),
  {
    modelValue: '',
    readonly: false,
    minHeight: '300px'
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
}>()

const editorRef = ref<InstanceType<typeof CodeEditor> | null>(null)

function onUpdate(val: string) {
  emit('update:modelValue', val)
}

function onChange(val: string) {
  emit('change', val)
}

function getValue(): string {
  return editorRef.value?.getValue() ?? ''
}

defineExpose({ getValue })
</script>
