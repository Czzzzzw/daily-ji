<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()

const sections = [
  { title: '关于日常纪', content: '日常纪是一款低负担、高隐私的个人日常记录工具，帮助你每日完成习惯打卡与心情记录。当前为演示版本。' },
  { title: '数据存储', content: '所有习惯、打卡与心情记录默认仅保存在本机浏览器中，不会上传服务器。请勿清除浏览器数据，以免数据丢失。' },
  { title: '云端同步', content: '当前版本中的登录与云端同步均为交互演示，不连接真实后端。如需多设备同步，请期待后续正式版本。' },
  { title: '隐私说明', content: '我们不收集任何个人信息，不使用数据分析或广告 SDK。导出/导入数据完全在本地完成。' }
]
</script>

<template>
  <div class="about-view">
    <header class="header">
      <button class="back-btn" @click="router.back()">‹</button>
      <span class="header-title">关于与隐私说明</span>
    </header>
    <main class="content">
      <div class="brand">
        <div class="brand-logo">🌿</div>
        <div class="brand-name">日常纪</div>
        <div class="brand-ver">版本 1.0 · 演示版</div>
      </div>
      <div v-for="s in sections" :key="s.title" class="card section">
        <div class="section-title">{{ s.title }}</div>
        <div class="section-content">{{ s.content }}</div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.about-view { min-height: 100vh; background: var(--bg); }
.header { display: flex; align-items: center; gap: 10px; padding: 14px 16px; background: var(--card); border-bottom: 1px solid var(--border); }
.back-btn { background: transparent; border: none; font-size: 26px; color: var(--text-2); padding: 0 4px; }
.header-title { font-size: 17px; font-weight: 700; color: var(--text-1); }
.content { padding: 24px 16px; }
.brand { text-align: center; margin-bottom: 24px; }
.brand-logo { font-size: 46px; }
.brand-name { font-size: 20px; font-weight: 800; color: var(--text-1); margin-top: 8px; }
.brand-ver { font-size: 11px; color: var(--text-3); margin-top: 4px; }
.section { padding: 16px; margin-bottom: 10px; }
.section-title { font-size: 14px; font-weight: 700; color: var(--text-1); margin-bottom: 7px; }
.section-content { font-size: 13px; color: var(--text-2); line-height: 1.7; }
</style>
