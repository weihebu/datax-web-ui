<template>
  <el-row :gutter="40" class="panel-group">
    <el-col :xs="24" :sm="8" :lg="8" class="card-panel-col">
      <div class="card-panel" @click="emit('select', 'chartInfo')">
        <div class="card-panel-icon-wrapper icon-success">
          <svg-icon icon-class="success" class-name="card-panel-icon" />
        </div>
        <div class="card-panel-description">
          <div class="card-panel-text">成功</div>
          <CountTo :start-val="0" :end-val="successCount" :duration="1800" class="card-panel-num" />
        </div>
      </div>
    </el-col>
    <el-col :xs="24" :sm="8" :lg="8" class="card-panel-col">
      <div class="card-panel">
        <div class="card-panel-icon-wrapper icon-fail">
          <svg-icon icon-class="fail" class-name="card-panel-icon" />
        </div>
        <div class="card-panel-description">
          <div class="card-panel-text">失败</div>
          <CountTo :start-val="0" :end-val="failCount" :duration="2000" class="card-panel-num" />
        </div>
      </div>
    </el-col>
    <el-col :xs="24" :sm="8" :lg="8" class="card-panel-col">
      <div class="card-panel">
        <div class="card-panel-icon-wrapper icon-running">
          <svg-icon icon-class="running" class-name="card-panel-icon" />
        </div>
        <div class="card-panel-description">
          <div class="card-panel-text">执行中</div>
          <CountTo :start-val="0" :end-val="runningCount" :duration="2200" class="card-panel-num" />
        </div>
      </div>
    </el-col>
  </el-row>
</template>

<script setup lang="ts">
import CountTo from '@/components/CountTo/index.vue'

defineOptions({ name: 'PanelGroup' })

withDefaults(
  defineProps<{
    successCount?: number
    failCount?: number
    runningCount?: number
  }>(),
  {
    successCount: 0,
    failCount: 0,
    runningCount: 0
  }
)

const emit = defineEmits<{
  (e: 'select', type: string): void
}>()
</script>

<style lang="scss" scoped>
.panel-group {
  margin-top: 18px;

  .card-panel-col {
    margin-bottom: 32px;
  }

  .card-panel {
    height: 108px;
    cursor: pointer;
    font-size: 12px;
    position: relative;
    overflow: hidden;
    color: #666;
    background: #fff;
    box-shadow: 4px 4px 40px rgba(0, 0, 0, 0.05);
    border-radius: 6px;

    &:hover {
      .card-panel-icon-wrapper {
        color: #fff;
      }

      .icon-success {
        background: #40c9c6;
      }

      .icon-fail {
        background: #f4516c;
      }

      .icon-running {
        background: #36a3f7;
      }
    }

    .icon-success {
      color: #40c9c6;
    }

    .icon-fail {
      color: #f4516c;
    }

    .icon-running {
      color: #36a3f7;
    }

    .card-panel-icon-wrapper {
      float: left;
      margin: 14px 0 0 14px;
      padding: 16px;
      transition: all 0.38s ease-out;
      border-radius: 6px;
    }

    .card-panel-icon {
      float: left;
      font-size: 48px;
    }

    .card-panel-description {
      float: right;
      font-weight: bold;
      margin: 26px;
      margin-left: 0;

      .card-panel-text {
        line-height: 18px;
        color: rgba(0, 0, 0, 0.45);
        font-size: 16px;
        margin-bottom: 12px;
      }

      .card-panel-num {
        font-size: 20px;
      }
    }
  }
}
</style>
