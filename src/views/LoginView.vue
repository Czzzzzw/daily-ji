<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'

const store = useDataStore()
const router = useRouter()

const email = ref('')
const code = ref('')
const countdown = ref(0)
let timer: number | null = null

onUnmounted(() => { if (timer) clearInterval(timer) })

function sendCode() {
  if (!email.value.includes('@')) { alert('请输入有效邮箱'); return }
  countdown.value = 60
  alert('验证码已发送（模拟）：123456')
  timer = window.setInterval(() => {
    countdown.value--
    if (countdown.value <= 0 && timer) { clearInterval(timer); timer = null }
  }, 1000)
}

function doLogin() {
  if (!email.value.includes('@')) { alert('请输入有效邮箱'); return }
  if (!code.value) { alert('请输入验证码'); return }
  store.login(email.value)
  alert('登录成功（模拟）')
  router.back()
}
</script>

<template>
  <div class="login-view">
    <div class="login-box">
      <div class="login-logo">🌿</div>
      <div class="login-title">登录同步数据</div>
      <div class="login-sub">邮箱验证码登录，无需密码（模拟）</div>

      <div class="field">
        <div class="field-label">邮箱地址</div>
        <input v-model="email" class="input" type="text" placeholder="your@email.com" />
      </div>
      <div class="field">
        <div class="field-label">验证码</div>
        <div class="code-row">
          <input v-model="code" class="input code-input" type="number" placeholder="请输入 6 位验证码" />
          <button class="code-btn" @click="sendCode">{{ countdown > 0 ? countdown + 's' : '获取验证码' }}</button>
        </div>
      </div>

      <button class="login-btn" @click="doLogin">登录</button>
      <div class="tip">演示版：点击获取验证码会提示模拟验证码，输入任意 6 位数字即可登录。本页面不连接真实后端，数据仅存本地。</div>
    </div>
  </div>
</template>

<style scoped>
.login-view { min-height: 100vh; background: var(--bg); }
.login-box { padding: 60px 28px; }
.login-logo { font-size: 52px; text-align: center; }
.login-title { font-size: 22px; font-weight: 800; color: var(--text-1); text-align: center; margin-top: 12px; }
.login-sub { font-size: 12px; color: var(--text-3); text-align: center; margin-top: 6px; margin-bottom: 40px; }
.field { margin-bottom: 18px; }
.field-label { font-size: 13px; color: var(--text-2); margin-bottom: 7px; }
.input { width: 100%; height: 46px; background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 0 14px; font-size: 14px; color: var(--text-1); outline: none; }
.code-row { display: flex; gap: 8px; }
.code-input { flex: 1; }
.code-btn { width: 110px; height: 46px; border-radius: 10px; background: var(--primary-soft); color: var(--primary); border: none; font-size: 13px; flex-shrink: 0; }
.login-btn { width: 100%; height: 48px; background: var(--primary); color: #fff; font-size: 15px; font-weight: 600; border: none; border-radius: 12px; margin-top: 10px; }
.tip { font-size: 11px; color: var(--text-3); line-height: 1.6; margin-top: 20px; text-align: center; }
</style>
