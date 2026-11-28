<template>
  <div class="errPage-container">
    <el-button :icon="ArrowLeft" class="pan-back-btn" @click="back">
      返回
    </el-button>
    <el-row>
      <el-col :span="12">
        <h1 class="text-jumbo">Oops!</h1>
        <h2>你没有权限访问该页面</h2>
        <h6>如有疑问请联系系统管理员</h6>
        <ul class="list-unstyled">
          <li>或者你可以：</li>
          <li class="link-type">
            <router-link to="/dashboard">返回首页</router-link>
          </li>
        </ul>
      </el-col>
      <el-col :span="12">
        <img :src="errGif" width="313" height="428" alt="401 Unauthorized" />
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import errGifAsset from '@/assets/401_images/401.gif'

defineOptions({ name: 'Page401' })

const route = useRoute()
const router = useRouter()
const errGif = `${errGifAsset}?t=${Date.now()}`

function back() {
  if (route.query.noGoBack) {
    void router.push({ path: '/dashboard' })
  } else {
    router.go(-1)
  }
}
</script>

<style lang="scss" scoped>
.errPage-container {
  width: 800px;
  max-width: 100%;
  margin: 100px auto;

  .pan-back-btn {
    background: #008489;
    color: #fff;
    border: none !important;
  }

  .text-jumbo {
    font-size: 60px;
    font-weight: 700;
    color: #484848;
  }

  .list-unstyled {
    font-size: 14px;
    padding-left: 18px;

    li {
      padding-bottom: 6px;
    }

    a {
      color: #008489;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}
</style>
