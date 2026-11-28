<template>
  <div class="login-container">
    <el-form
      ref="loginFormRef"
      :model="loginForm"
      :rules="loginRules"
      class="login-form"
      autocomplete="on"
      label-position="left"
    >
      <div class="title-container">
        <h3 class="title">DataX Web 登录</h3>
      </div>

      <el-form-item prop="username">
        <span class="svg-container">
          <svg-icon icon-class="user" />
        </span>
        <el-input
          ref="usernameInputRef"
          v-model="loginForm.username"
          placeholder="用户名"
          name="username"
          type="text"
          tabindex="1"
          autocomplete="username"
        />
      </el-form-item>

      <el-tooltip :visible="capsTooltip" content="大写锁定已开启" placement="right">
        <el-form-item prop="password">
          <span class="svg-container">
            <svg-icon icon-class="password" />
          </span>
          <el-input
            :key="passwordType"
            ref="passwordInputRef"
            v-model="loginForm.password"
            :type="passwordType"
            placeholder="密码"
            name="password"
            tabindex="2"
            autocomplete="current-password"
            @keyup="checkCapslock"
            @blur="capsTooltip = false"
            @keyup.enter="handleLogin"
          />
          <span class="show-pwd" @click="showPwd">
            <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'" />
          </span>
        </el-form-item>
      </el-tooltip>

      <div class="remember-row">
        <el-checkbox v-model="loginForm.rememberMe">记住我（7天免登录）</el-checkbox>
      </div>

      <el-button
        :loading="loading"
        type="primary"
        style="width: 100%; margin-bottom: 30px"
        @click.prevent="handleLogin"
      >
        登 录
      </el-button>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter, type LocationQuery } from 'vue-router'
import type { FormInstance, FormRules, InputInstance } from 'element-plus'
import { useUserStore } from '@/store/modules/user'
import { sanitizeRedirect } from '@/utils/security'

defineOptions({ name: 'Login' })

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const loginFormRef = ref<FormInstance | null>(null)
const usernameInputRef = ref<InputInstance | null>(null)
const passwordInputRef = ref<InputInstance | null>(null)

const loginForm = reactive({
  username: '',
  password: '',
  rememberMe: false
})

const loginRules: FormRules = {
  username: [{ required: true, trigger: 'blur', message: '请输入用户名' }],
  password: [
    { required: true, trigger: 'blur', message: '请输入密码' },
    { min: 6, trigger: 'blur', message: '密码长度不能少于 6 位' }
  ]
}

const passwordType = ref<'password' | 'text'>('password')
const capsTooltip = ref(false)
const loading = ref(false)
const redirect = ref<string>('/')
const otherQuery = ref<Record<string, string | string[]>>({})

function getOtherQuery(query: LocationQuery): Record<string, string | string[]> {
  const result: Record<string, string | string[]> = {}
  for (const key of Object.keys(query)) {
    if (key !== 'redirect') {
      const value = query[key]
      if (value !== null && value !== undefined) {
        result[key] = Array.isArray(value)
          ? value.filter((v): v is string => typeof v === 'string')
          : value
      }
    }
  }
  return result
}

watch(
  () => route.query,
  (query) => {
    redirect.value = sanitizeRedirect(query.redirect)
    otherQuery.value = getOtherQuery(query)
  },
  { immediate: true }
)

onMounted(() => {
  if (!loginForm.username) {
    usernameInputRef.value?.focus()
  } else if (!loginForm.password) {
    passwordInputRef.value?.focus()
  }
})

function checkCapslock(e: KeyboardEvent) {
  const { key, shiftKey } = e
  if (key && key.length === 1) {
    if ((shiftKey && key >= 'a' && key <= 'z') || (!shiftKey && key >= 'A' && key <= 'Z')) {
      capsTooltip.value = true
    } else {
      capsTooltip.value = false
    }
  }
  if (key === 'CapsLock' && capsTooltip.value) {
    capsTooltip.value = false
  }
}

function showPwd() {
  passwordType.value = passwordType.value === 'password' ? 'text' : 'password'
  nextTick(() => {
    passwordInputRef.value?.focus()
  })
}

async function handleLogin() {
  if (!loginFormRef.value) return
  const valid = await loginFormRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await userStore.login({
      username: loginForm.username,
      password: loginForm.password,
      rememberMe: loginForm.rememberMe
    })
    const safePath = sanitizeRedirect(redirect.value)
    await router.push({ path: safePath, query: otherQuery.value })
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss">
$bg: #283443;
$light_gray: #fff;
$cursor: #fff;

.login-container {
  .el-input {
    display: inline-block;
    height: 47px;
    width: 85%;

    .el-input__wrapper {
      background: transparent;
      box-shadow: none !important;
      padding: 0 5px 0 15px;
      height: 47px;
      width: 100%;
    }

    input {
      background: transparent;
      border: 0;
      border-radius: 0;
      color: $light_gray;
      height: 47px;
      caret-color: $cursor;

      &:-webkit-autofill {
        box-shadow: 0 0 0 1000px $bg inset !important;
        -webkit-text-fill-color: $cursor !important;
      }
    }
  }

  .el-form-item {
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(0, 0, 0, 0.1);
    border-radius: 5px;
    color: #454545;
  }

  .remember-row {
    margin-bottom: 18px;
    .el-checkbox__label {
      color: #bfcbd9;
    }
  }
}
</style>

<style lang="scss" scoped>
$bg: #2d3a4b;
$dark_gray: #889aa4;
$light_gray: #eee;

.login-container {
  min-height: 100%;
  width: 100%;
  background-color: $bg;
  overflow: hidden;

  .login-form {
    position: relative;
    width: 520px;
    max-width: 100%;
    padding: 160px 35px 0;
    margin: 0 auto;
    overflow: hidden;
  }

  .svg-container {
    padding: 6px 5px 6px 15px;
    color: $dark_gray;
    vertical-align: middle;
    width: 30px;
    display: inline-block;
  }

  .title-container {
    position: relative;

    .title {
      font-size: 26px;
      color: $light_gray;
      margin: 0 auto 40px auto;
      text-align: center;
      font-weight: bold;
    }
  }

  .show-pwd {
    position: absolute;
    right: 12px;
    top: 12px;
    font-size: 16px;
    color: $dark_gray;
    cursor: pointer;
    user-select: none;
  }
}
</style>
