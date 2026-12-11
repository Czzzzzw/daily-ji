<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const store = useDataStore()
const router = useRouter()

const loggedIn = computed(() => store.data.account.loggedIn)
const email = computed(() => store.data.account.email)

const confirmShow = ref(false)
const confirmTitle = ref('')
const confirmContent = ref('')
const confirmText = ref('确认')
const confirmDanger = ref(false)
const pendingAction = ref('')
const pendingPayload = ref<any>(null)

function askConfirm(title: string, content: string, text: string, danger: boolean, action: string, payload?: any) {
  confirmTitle.value = title
  confirmContent.value = content
  confirmText.value = text
  confirmDanger.value = danger
  pendingAction.value = action
  pendingPayload.value = payload || null
  confirmShow.value = true
}

function onAccountTap() {
  if (loggedIn.value) {
    if (confirm('退出登录？本地数据不会清除。')) store.logout()
  } else {
    router.push('/login')
  }
}

function simulateSync(title: string, msg: string) {
  // 模拟同步：短暂延时后提示
  setTimeout(() => alert(msg), 100)
}

function exportJson() {
  const content = JSON.stringify(store.data, null, 2)
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = '日常纪备份.json'
  a.click()
  URL.revokeObjectURL(url)
}

function importJson() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json,application/json'
  input.onchange = () => {
    const file = input.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string)
        if (!parsed || !Array.isArray(parsed.habits) || !Array.isArray(parsed.checkIns) || !Array.isArray(parsed.moods)) {
          throw new Error('invalid')
        }
        askConfirm('导入并覆盖现有数据？', '导入将全量替换本地所有习惯、打卡与心情记录，此操作不可恢复。', '导入覆盖', true, 'import', parsed)
      } catch (e) {
        alert('文件格式不正确')
      }
    }
    reader.readAsText(file)
  }
  input.click()
}

function onMenu(key: string) {
  switch (key) {
    case 'habit': router.push('/habit-manage'); break
    case 'syncNow': simulateSync('立即同步', '数据已同步（模拟）'); break
    case 'cloudRestore': simulateSync('从云端恢复', '已恢复到最近一次云端状态（模拟）'); break
    case 'uploadLocal': simulateSync('上传本地数据', '本地数据已上传（模拟）'); break
    case 'export': exportJson(); break
    case 'import': importJson(); break
    case 'clear': askConfirm('清空所有数据？', '所有习惯、打卡与心情记录将被清除，此操作不可恢复。', '清空', true, 'clear'); break
    case 'demo': askConfirm('载入演示数据？', '将载入 5 个示例习惯及历史打卡、心情记录，并覆盖当前本地数据。', '载入', false, 'demo'); break
    case 'about': router.push('/about'); break
    case 'desktop': alert('在浏览器中通过菜单「安装应用 / 添加到主屏幕」即可快速访问。'); break
  }
}

function onDarkChange(e: Event) {
  store.setDarkMode((e.target as HTMLInputElement).checked)
}

function onConfirm() {
  if (pendingAction.value === 'clear') store.clearAll()
  else if (pendingAction.value === 'import') store.importData(pendingPayload.value)
  else if (pendingAction.value === 'demo') store.resetDemo()
  confirmShow.value = false
}
</script>

<template>
  <div class="mine-view">
    <main class="content">
      <div class="card account-card" @click="onAccountTap">
        <div class="avatar">👤</div>
        <div class="account-info">
          <div class="account-name">{{ loggedIn ? email : '登录同步数据到云端' }}</div>
          <div class="account-desc">{{ loggedIn ? '已同步 · 点击退出登录' : '数据当前仅保存在本地' }}</div>
        </div>
        <span class="chevron">›</span>
      </div>

      <div class="card overview-card">
        <div class="overview-item"><span class="ov-num">{{ store.totalCheckDays }}</span><span class="ov-label">累计打卡天数</span></div>
        <div class="overview-item"><span class="ov-num">{{ store.allHabits.length }}</span><span class="ov-label">习惯总数</span></div>
        <div class="overview-item"><span class="ov-num">{{ store.moodDays }}</span><span class="ov-label">记录心情天数</span></div>
      </div>

      <div v-if="store.data.demo" class="demo-note">当前包含预置的演示数据（虚拟示例），可在「数据备份 · 清空所有数据」中清除后从零体验。</div>

      <div class="group">
        <div class="group-title">功能</div>
        <div class="card menu-card">
          <div class="menu-row" @click="onMenu('habit')">
            <span class="menu-icon green">📋</span><span class="menu-text">习惯管理</span>
            <span class="menu-hint">{{ store.allHabits.length }} 个</span><span class="chevron">›</span>
          </div>
        </div>
      </div>

      <div class="group">
        <div class="group-title">数据同步 <span class="sim-tag">模拟</span></div>
        <div class="card menu-card">
          <div class="menu-row" @click="onMenu('syncNow')"><span class="menu-icon blue">🔄</span><span class="menu-text">立即同步</span><span class="chevron">›</span></div>
          <div class="menu-row" @click="onMenu('cloudRestore')"><span class="menu-icon blue">☁️</span><span class="menu-text">从云端恢复</span><span class="chevron">›</span></div>
          <div class="menu-row" @click="onMenu('uploadLocal')"><span class="menu-icon purple">⬆️</span><span class="menu-text">上传本地数据到云端</span><span class="chevron">›</span></div>
        </div>
      </div>

      <div class="group">
        <div class="group-title">数据备份</div>
        <div class="card menu-card">
          <div class="menu-row" @click="onMenu('export')"><span class="menu-icon blue">⬇️</span><span class="menu-text">导出 JSON</span><span class="chevron">›</span></div>
          <div class="menu-row" @click="onMenu('import')"><span class="menu-icon orange">📥</span><span class="menu-text">导入 JSON</span><span class="menu-hint">全量覆盖</span><span class="chevron">›</span></div>
          <div class="menu-row" @click="onMenu('demo')"><span class="menu-icon green">✨</span><span class="menu-text">载入演示数据</span><span class="menu-hint">示例数据</span><span class="chevron">›</span></div>
          <div class="menu-row" @click="onMenu('clear')"><span class="menu-icon red">🗑️</span><span class="menu-text danger-text">清空所有数据</span><span class="chevron">›</span></div>
        </div>
      </div>

      <div class="group">
        <div class="group-title">通用设置</div>
        <div class="card menu-card">
          <div class="menu-row">
            <span class="menu-icon purple">🌙</span><span class="menu-text">深色模式</span>
            <input type="checkbox" class="switch" :checked="store.data.settings.darkMode" @change="onDarkChange" />
          </div>
          <div class="menu-row" @click="onMenu('desktop')"><span class="menu-icon gray">▢</span><span class="menu-text">添加到桌面</span><span class="menu-hint">PWA 引导</span><span class="chevron">›</span></div>
          <div class="menu-row" @click="onMenu('about')"><span class="menu-icon gray">ⓘ</span><span class="menu-text">关于与隐私说明</span><span class="chevron">›</span></div>
        </div>
      </div>

      <div class="footer-tip">数据仅保存在本机浏览器 · 请勿清除浏览器数据</div>
    </main>

    <ConfirmDialog
      :show="confirmShow" :title="confirmTitle" :content="confirmContent"
      :confirm-text="confirmText" :danger="confirmDanger"
      @cancel="confirmShow = false" @confirm="onConfirm"
    />
  </div>
</template>

<style scoped>
.mine-view { min-height: 100vh; background: var(--bg); padding-bottom: 70px; }
.content { padding: 16px 16px 20px; }
.account-card { display: flex; align-items: center; padding: 16px 14px; margin-bottom: 10px; cursor: pointer; }
.avatar { width: 46px; height: 46px; border-radius: 50%; background: var(--primary-soft); display: flex; align-items: center; justify-content: center; font-size: 22px; margin-right: 12px; flex-shrink: 0; }
.account-info { flex: 1; min-width: 0; }
.account-name { font-size: 15px; font-weight: 700; color: var(--text-1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.account-desc { font-size: 12px; color: var(--text-3); margin-top: 3px; }
.chevron { color: var(--text-3); font-size: 20px; margin-left: 6px; }
.overview-card { display: flex; padding: 16px 0; margin-bottom: 8px; }
.overview-item { flex: 1; display: flex; flex-direction: column; align-items: center; border-right: 1px solid var(--border); }
.overview-item:last-child { border-right: none; }
.ov-num { font-size: 22px; font-weight: 800; color: var(--text-1); line-height: 1.1; }
.ov-label { font-size: 10px; color: var(--text-3); margin-top: 4px; }
.demo-note { font-size: 11px; color: var(--text-3); line-height: 1.6; padding: 4px 6px 14px; }
.group { margin-bottom: 16px; }
.group-title { font-size: 12px; color: var(--text-3); padding: 0 4px 6px; }
.sim-tag { font-size: 9px; color: #FFB74D; background: #FFF3E0; padding: 1px 6px; border-radius: 4px; margin-left: 4px; }
.menu-card { overflow: hidden; }
.menu-row { display: flex; align-items: center; padding: 13px 14px; border-bottom: 1px solid var(--border); cursor: pointer; }
.menu-row:last-child { border-bottom: none; }
.menu-row:active { background: var(--bg); }
.menu-icon { width: 32px; height: 32px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 16px; margin-right: 11px; flex-shrink: 0; }
.menu-icon.green { background: #E8F5F0; } .menu-icon.blue { background: #E3F2FD; }
.menu-icon.purple { background: #EDE7F6; } .menu-icon.orange { background: #FFF3E0; }
.menu-icon.red { background: #FFEBEE; } .menu-icon.gray { background: var(--border); }
.menu-text { flex: 1; font-size: 14px; color: var(--text-1); }
.danger-text { color: #E57373; }
.menu-hint { font-size: 11px; color: var(--text-3); margin-right: 4px; }
.footer-tip { text-align: center; font-size: 11px; color: var(--text-3); padding: 12px 0 20px; }
.switch { appearance: none; width: 40px; height: 22px; border-radius: 11px; background: #ccc; position: relative; cursor: pointer; transition: background 0.2s; }
.switch:checked { background: var(--primary); }
.switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
.switch:checked::after { transform: translateX(18px); }
</style>
