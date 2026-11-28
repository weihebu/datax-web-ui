<template>
  <div ref="editorContainerRef" class="code-editor-container" :style="{ minHeight }" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { EditorState, type Extension } from '@codemirror/state'
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { bracketMatching, foldGutter, indentOnInput, StreamLanguage } from '@codemirror/language'
import { json, jsonParseLinter } from '@codemirror/lang-json'
import { python } from '@codemirror/lang-python'
import { shell } from '@codemirror/legacy-modes/mode/shell'
import { powerShell } from '@codemirror/legacy-modes/mode/powershell'
import { linter, lintGutter } from '@codemirror/lint'
import { oneDark } from '@codemirror/theme-one-dark'

defineOptions({ name: 'CodeEditor' })

export type EditorLanguage = 'json' | 'shell' | 'python' | 'powershell'

const props = withDefaults(
  defineProps<{
    modelValue?: string | Record<string, unknown> | null
    language?: EditorLanguage
    readonly?: boolean
    minHeight?: string
  }>(),
  {
    modelValue: '',
    language: 'json',
    readonly: false,
    minHeight: '300px'
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
}>()

const editorContainerRef = ref<HTMLElement | null>(null)
const viewRef = shallowRef<EditorView | null>(null)

function serializeValue(val: string | Record<string, unknown> | null | undefined): string {
  if (val === null || val === undefined) return ''
  if (typeof val === 'string') return val
  try {
    return JSON.stringify(val, null, 2)
  } catch {
    return String(val)
  }
}

function getLanguageExtensions(lang: EditorLanguage): Extension[] {
  switch (lang) {
    case 'json':
      return [json(), linter(jsonParseLinter()), lintGutter()]
    case 'python':
      return [python()]
    case 'shell':
      return [StreamLanguage.define(shell)]
    case 'powershell':
      return [StreamLanguage.define(powerShell)]
    default:
      return []
  }
}

function buildExtensions(): Extension[] {
  return [
    lineNumbers(),
    highlightActiveLineGutter(),
    highlightActiveLine(),
    history(),
    foldGutter(),
    indentOnInput(),
    bracketMatching(),
    keymap.of([...defaultKeymap, ...historyKeymap]),
    oneDark,
    ...getLanguageExtensions(props.language),
    EditorView.editable.of(!props.readonly),
    EditorState.readOnly.of(props.readonly),
    EditorView.lineWrapping,
    EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        const value = update.state.doc.toString()
        emit('update:modelValue', value)
        emit('change', value)
      }
    }),
    EditorView.theme({
      '&': {
        fontSize: '13px',
        minHeight: props.minHeight,
        maxHeight: '600px'
      },
      '.cm-scroller': {
        overflow: 'auto',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
      }
    })
  ]
}

function mountEditor() {
  if (!editorContainerRef.value) return
  if (viewRef.value) {
    viewRef.value.destroy()
    viewRef.value = null
  }
  const state = EditorState.create({
    doc: serializeValue(props.modelValue),
    extensions: buildExtensions()
  })
  viewRef.value = new EditorView({
    state,
    parent: editorContainerRef.value
  })
}

watch(
  () => props.modelValue,
  (nextVal) => {
    const view = viewRef.value
    if (!view) return
    const nextDoc = serializeValue(nextVal)
    const currentDoc = view.state.doc.toString()
    if (nextDoc !== currentDoc) {
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: nextDoc }
      })
    }
  }
)

watch([() => props.language, () => props.readonly], () => {
  mountEditor()
})

function getValue(): string {
  return viewRef.value ? viewRef.value.state.doc.toString() : serializeValue(props.modelValue)
}

onMounted(mountEditor)

onBeforeUnmount(() => {
  viewRef.value?.destroy()
  viewRef.value = null
})

defineExpose({ getValue })
</script>

<style scoped>
.code-editor-container {
  position: relative;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #dcdfe6;
}
</style>
