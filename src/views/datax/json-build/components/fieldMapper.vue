<template>
  <div class="app-container">
    <el-form label-position="left" label-width="90px">
      <el-form-item label="源端字段">
        <el-checkbox
          v-model="lcheckAll"
          :indeterminate="lIsIndeterminate"
          @change="lHandleCheckAllChange"
        >
          全选
        </el-checkbox>
        <div style="margin: 12px 0" />
        <el-checkbox-group v-model="lcolumns" @change="lHandleCheckedChange">
          <el-checkbox v-for="c in fromColumnsList" :key="c" :value="c">{{ c }}</el-checkbox>
        </el-checkbox-group>
      </el-form-item>

      <el-form-item label="目标字段">
        <el-checkbox
          v-model="rcheckAll"
          :indeterminate="rIsIndeterminate"
          @change="rHandleCheckAllChange"
        >
          全选
        </el-checkbox>
        <div style="margin: 12px 0" />
        <el-checkbox-group v-model="rcolumns" @change="rHandleCheckedChange">
          <el-checkbox v-for="c in toColumnsList" :key="c" :value="c">{{ c }}</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CheckboxValueType } from 'element-plus'

defineOptions({ name: 'FieldMapper' })

const fromColumnsList = ref<string[]>([])
const toColumnsList = ref<string[]>([])
const lcolumns = ref<string[]>([])
const rcolumns = ref<string[]>([])
const lcheckAll = ref(false)
const rcheckAll = ref(false)
const lIsIndeterminate = ref(false)
const rIsIndeterminate = ref(false)

function setColumns(fromCols: string[], toCols: string[]) {
  fromColumnsList.value = [...(fromCols || [])]
  toColumnsList.value = [...(toCols || [])]
  lcolumns.value = [...fromColumnsList.value]
  rcolumns.value = [...toColumnsList.value]
  lcheckAll.value = fromColumnsList.value.length > 0
  rcheckAll.value = toColumnsList.value.length > 0
  lIsIndeterminate.value = false
  rIsIndeterminate.value = false
}

function lHandleCheckAllChange(val: CheckboxValueType) {
  lcolumns.value = val ? [...fromColumnsList.value] : []
  lIsIndeterminate.value = false
}

function rHandleCheckAllChange(val: CheckboxValueType) {
  rcolumns.value = val ? [...toColumnsList.value] : []
  rIsIndeterminate.value = false
}

function lHandleCheckedChange(value: CheckboxValueType[]) {
  const checkedCount = value.length
  lcheckAll.value = checkedCount > 0 && checkedCount === fromColumnsList.value.length
  lIsIndeterminate.value = checkedCount > 0 && checkedCount < fromColumnsList.value.length
}

function rHandleCheckedChange(value: CheckboxValueType[]) {
  const checkedCount = value.length
  rcheckAll.value = checkedCount > 0 && checkedCount === toColumnsList.value.length
  rIsIndeterminate.value = checkedCount > 0 && checkedCount < toColumnsList.value.length
}

function getLColumns(): string[] {
  return lcolumns.value
}

function getRColumns(): string[] {
  return rcolumns.value
}

defineExpose({
  setColumns,
  getLColumns,
  getRColumns
})
</script>
