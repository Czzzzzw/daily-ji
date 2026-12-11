<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import { dateHeading, greeting } from '@/utils/date'
import { MOODS } from '@/utils/storage'
import HabitItem from '@/components/HabitItem.vue'
import MoodPicker from '@/components/MoodPicker.vue'

const store = useDataStore()
const router = useRouter()

// 心情与备注用本地状态，避免「先打字后选心情」时文字被 store 空值覆盖
const moodLevel = ref(store.moodOf(store.today)?.level || 0)
const remark = ref(store.moodOf(store.today)?.remark || '')

function onMoodChange(level: number) {
  moodLevel.value = level
  if (level === 0) store.removeMood(store.today)
  else store.setMood(store.today, level, remark.value)
}

function onRemarkChange(value: string) {
  remark.value = value
  // 未选心情时先保留在输入框，选中后再一并保存
  if (moodLevel.value > 0) store.setMood(store.today, moodLevel.value, value)
}

const habitList = computed(() => store.habits.map((h) => {
  const checked = store.checked(h.id, store.today)
  const streak = store.streak(h.id)
  return {
    habit: h,
    checked,
    subtitle: streak > 0 ? `已连续 ${streak} 天` : '今天还没打卡'
  }
}))

const doneCount = computed(() => habitList.value.filter((h) => h.checked).length)
const totalCount = computed(() => habitList.value.length)
const progress = computed(() => totalCount.value ? Math.round(doneCount.value / totalCount.value * 100) : 0)
const longestStreak = computed(() => Math.max(0, ...store.habits.map((h) => store.streak(h.id))))
const summaryText = computed(() => {
  if (totalCount.value === 0) return '从添加第一个习惯开始吧。'
  if (doneCount.value === 0) return '新的一天，从一项小习惯开始。'
  if (doneCount.value === totalCount.value) return '今日全部完成，太棒了！'
  return `已经完成 ${doneCount.value} 项，保持这个节奏。`
})

// 下拉刷新
const pullY = ref(0)
const refreshing = ref(false)
let startY = 0
function onTouchStart(e: TouchEvent) {
  if (window.scrollY > 0) return
  startY = e.touches[0].clientY
}
function onTouchMove(e: TouchEvent) {
  if (startY === 0) return
  const delta = e.touches[0].clientY - startY
  if (delta > 0) pullY.value = Math.min(70, delta * 0.4)
}
function onTouchEnd() {
  if (pullY.value > 40) {
    refreshing.value = true
    store.reload()
    setTimeout(() => { refreshing.value = false; pullY.value = 0; startY = 0 }, 500)
  } else {
    pullY.value = 0
    startY = 0
  }
}
</script>

<template>
  <div class="today-view" @touchstart.passive="onTouchStart" @touchmove.passive="onTouchMove" @touchend.passive="onTouchEnd">
    <div class="pull-hint" :style="{ height: pullY + 'px', opacity: pullY / 70 }">
      {{ refreshing ? '刷新中…' : '下拉刷新' }}
    </div>

    <header class="header">
      <div class="header-top">
        <div class="date-line">
          <span class="date-text">{{ dateHeading(store.today) }}</span>
          <span v-if="store.data.demo" class="demo-tag">演示数据</span>
        </div>
        <button class="add-btn" aria-label="新增习惯" @click="router.push('/habit-manage')">＋</button>
      </div>
      <div class="greeting">{{ greeting() }}</div>
      <div class="mode-line"><span>▢</span> 本地模式</div>
    </header>

    <main class="content">
      <section class="block">
        <div class="block-head">
          <span class="section-title">今日习惯</span>
          <span class="progress-count">{{ doneCount }}/{{ totalCount }}</span>
        </div>
        <div class="card habit-card">
          <div class="progress-track"><div class="progress-fill" :style="{ width: progress + '%' }"></div></div>
          <template v-if="habitList.length">
            <HabitItem
              v-for="item in habitList" :key="item.habit.id"
              :habit="item.habit" :checked="item.checked" :subtitle="item.subtitle"
              @toggle="store.toggleCheckIn(item.habit.id, store.today)"
            />
          </template>
          <div v-else class="empty-habit">
            <span class="empty-emoji">🌱</span>
            <span class="empty-text">还没有习惯，添加第一个开始吧</span>
            <button class="empty-btn" @click="router.push('/habit-manage')">添加第一个习惯</button>
          </div>
        </div>
      </section>

      <section class="block">
        <div class="block-head">
          <span class="section-title">今日心情</span>
          <span class="subtle">选一个最接近的</span>
        </div>
        <div class="card mood-card">
          <MoodPicker
            :model-value="moodLevel" :remark="remark"
            @update:model-value="onMoodChange" @update:remark="onRemarkChange"
          />
        </div>
      </section>

      <section class="block">
        <div class="block-head"><span class="section-title">今日小结</span></div>
        <div class="card summary-card">
          <div class="summary-stats">
            <div class="stat"><span class="stat-num primary">{{ doneCount }}</span><span class="stat-label">今日完成</span></div>
            <div class="stat-divider"></div>
            <div class="stat"><span class="stat-num primary">{{ longestStreak }}</span><span class="stat-label">最长连续</span></div>
            <div class="stat-divider"></div>
            <div class="stat summary-note"><span class="note-text">{{ summaryText }}</span></div>
          </div>
        </div>
      </section>

      <div class="footer-tip">记录每一天，慢慢变更好</div>
    </main>
  </div>
</template>

<style scoped>
.today-view { min-height: 100vh; background: var(--bg); padding-bottom: 70px; }
.pull-hint { display: flex; align-items: center; justify-content: center; overflow: hidden; font-size: 12px; color: var(--text-3); transition: height 0.1s; }
.header { padding: 16px 20px 12px; background: var(--bg); }
.header-top { display: flex; align-items: center; justify-content: space-between; }
.date-line { display: flex; align-items: center; gap: 8px; }
.date-text { font-size: 12px; color: var(--text-3); }
.demo-tag { font-size: 10px; color: var(--primary); background: var(--primary-soft); padding: 2px 7px; border-radius: 5px; }
.add-btn { width: 36px; height: 36px; border-radius: 11px; background: var(--card); box-shadow: 0 2px 8px rgba(0,0,0,0.05); border: none; font-size: 22px; color: var(--text-2); }
.greeting { font-size: 26px; font-weight: 800; color: var(--text-1); margin-top: 8px; }
.mode-line { display: flex; align-items: center; gap: 4px; color: var(--text-3); font-size: 12px; margin-top: 4px; }
.content { padding: 4px 16px 20px; }
.block { margin-bottom: 20px; }
.block-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; padding: 0 4px; }
.section-title { font-size: 17px; font-weight: 700; color: var(--text-1); }
.progress-count { font-size: 13px; color: var(--text-3); }
.subtle { color: var(--text-3); font-size: 12px; }
.habit-card { padding: 14px 16px; }
.progress-track { height: 5px; background: var(--border); border-radius: 5px; overflow: hidden; margin-bottom: 4px; }
.progress-fill { height: 100%; background: var(--primary); border-radius: 5px; transition: width 0.3s; }
.empty-habit { display: flex; flex-direction: column; align-items: center; padding: 30px 0 18px; }
.empty-emoji { font-size: 40px; margin-bottom: 10px; }
.empty-text { font-size: 13px; color: var(--text-3); margin-bottom: 14px; }
.empty-btn { background: var(--primary); color: #fff; font-size: 13px; border: none; border-radius: 10px; padding: 0 22px; height: 36px; }
.mood-card { padding: 14px; }
.summary-card { padding: 16px 12px; }
.summary-stats { display: flex; align-items: center; }
.stat { display: flex; flex-direction: column; align-items: center; min-width: 74px; }
.stat-num { font-size: 30px; font-weight: 800; line-height: 1.1; }
.primary { color: var(--primary); }
.stat-label { font-size: 11px; color: var(--text-3); margin-top: 3px; }
.stat-divider { width: 1px; height: 34px; background: var(--border); margin: 0 6px; }
.summary-note { flex: 1; align-items: flex-start; padding-left: 8px; }
.note-text { font-size: 13px; color: var(--text-2); line-height: 1.5; }
.footer-tip { text-align: center; font-size: 11px; color: var(--text-3); padding: 12px 0 20px; }
</style>
