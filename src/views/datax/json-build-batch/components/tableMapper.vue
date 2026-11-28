<template>
  <div class="app-container">
    <el-form label-position="left" label-width="90px">
      <el-form-item label="源端表">
        <el-checkbox
          v-model="lcheckAll"
          :indeterminate="lIsIndeterminate"
          @change="lHandleCheckAllChange"
        >
          全选
        </el-checkbox>
        <div style="margin: 12px 0" />
        <el-checkbox-group v-model="ltables" @change="lHandleCheckedChange">
          <el-checkbox v-for="c in fromTablesList" :key="c" :value="c">{{ c }}</el-checkbox>
        </el-checkbox-group>
      </el-form-item>

      <el-form-item label="目标表">
        <el-checkbox
          v-model="rcheckAll"
          :indeterminate="rIsIndeterminate"
          @change="rHandleCheckAllChange"
        >
          全选
        </el-checkbox>
        <div style="margin: 12px 0" />
        <el-checkbox-group v-model="rtables" @change="rHandleCheckedChange">
          <el-checkbox v-for="c in toTablesList" :key="c" :value="c">{{ c }}</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CheckboxValueType } from 'element-plus'

defineOptions({ name: 'TableMapper' })

const fromTablesList = ref<string[]>([])
const toTablesList = ref<string[]>([])
const ltables = ref<string[]>([])
const rtables = ref<string[]>([])
const lcheckAll = ref(false)
const rcheckAll = ref(false)
const lIsIndeterminate = ref(false)
const rIsIndeterminate = ref(false)

function setTables(fromTables: string[], toTables: string[]) {
  fromTablesList.value = [...(fromTables || [])]
  toTablesList.value = [...(toTables || [])]
  ltables.value = [...fromTablesList.value]
  rtables.value = [...toTablesList.value]
  lcheckAll.value = fromTablesList.value.length > 0
  rcheckAll.value = toTablesList.value.length > 0
  lIsIndeterminate.value = false
  rIsIndeterminate.value = false
}

function lHandleCheckAllChange(val: CheckboxValueType) {
  ltables.value = val ? [...fromTablesList.value] : []
  lIsIndeterminate.value = false
}

function rHandleCheckAllChange(val: CheckboxValueType) {
  rtables.value = val ? [...toTablesList.value] : []
  rIsIndeterminate.value = false
}

function lHandleCheckedChange(value: CheckboxValueType[]) {
  const checkedCount = value.length
  lcheckAll.value = checkedCount > 0 && checkedCount === fromTablesList.value.length
  lIsIndeterminate.value = checkedCount > 0 && checkedCount < fromTablesList.value.length
}

function rHandleCheckedChange(value: CheckboxValueType[]) {
  const checkedCount = value.length
  rcheckAll.value = checkedCount > 0 && checkedCount === toTablesList.value.length
  rIsIndeterminate.value = checkedCount > 0 && checkedCount < toTablesList.value.length
}

function getLTables(): string[] {
  return ltables.value
}

function getRTables(): string[] {
  return rtables.value
}

defineExpose({
  setTables,
  getLTables,
  getRTables
})
</script>
