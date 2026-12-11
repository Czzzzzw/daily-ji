<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDataStore } from '@/stores/data'
import { buildMonthGrid, formatDate } from '@/utils/date'
import { MOODS } from '@/utils/storage'
import type { DayCell } from '@/types'
import DayDetailSheet from '@/components/DayDetailSheet.vue'

const store = useDataStore()
const now = new Date()
const year = ref(now.getFullYear())
const month = ref(now.getMonth() + 1)
const weekdays = ['一', '二', '三', '四', '五', '六', '日']
const showDetail = ref(false)
const detailDate = ref('')

const title = computed(() => `${year.value}年${month.value}月`)
const isTodayMonth = computed(() => year.value === now.getFullYear() && month.value === now.getMonth() + 1)

const cells = computed<DayCell[]>(() => {
  const data = store.data
  const countMap: Record<string, number> = {}
  data.checkIns.forEach((c) => { countMap[c.date] = (countMap[c.date] || 0) + 1 })
  const moodMap: Record<string, number> = {}
  data.moods.forEach((m) => { moodMap[m.date] = m.level })
  const today = formatDate(new Date())

  return buildMonthGrid(year.value, month.value).map((c) => {
    const count = countMap[c.date] || 0
    const level = moodMap[c.date] || 0
    const mood = MOODS.find((m) => m.level === level)
    const dotCount = Math.min(3, count)
    const dots: number[] = []
    for (let i = 0; i < dotCount; i++) dots.push(i)
    return {
      date: c.date, day: c.day, current: c.current, future: c.future,
      isToday: c.date === today, count, dots, extra: count > 3 ? count - 3 : 0,
      level, moodColor: mood?.color || '', moodSoft: mood?.soft || ''
    }
  })
})

function prevMonth() {
  month.value--
  if (month.value < 1) { month.value = 12; year.value-- }
}
function nextMonth() {
  month.value++
  if (month.value > 12) { month.value = 1; year.value++ }
}
function backToToday() {
  const d = new Date()
  year.value = d.getFullYear()
  month.value = d.getMonth() + 1
}
function onDayTap(cell: DayCell) {
  if (cell.future) return
  detailDate.value = cell.date
  showDetail.value = true
}

// 左右滑动切月
let startX = 0, startY = 0
function onTouchStart(e: TouchEvent) {
  startX = e.touches[0].clientX
  startY = e.touches[0].clientY
}
function onTouchEnd(e: TouchEvent) {
  const dx = e.changedTouches[0].clientX - startX
  const dy = e.changedTouches[0].clientY - startY
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    dx < 0 ? nextMonth() : prevMonth()
  }
}
</script>

<template>
  <div class="calendar-view" @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">
    <header class="header">
      <div class="header-top">
        <span class="header-title">{{ title }}</span>
        <div class="nav-btns">
          <button class="nav-btn" aria-label="上一月" @click="prevMonth">‹</button>
          <button class="nav-btn" aria-label="下一月" @click="nextMonth">›</button>
        </div>
      </div>
      <button v-if="!isTodayMonth" class="today-link" @click="backToToday">回到今天</button>
    </header>

    <main class="content">
      <div class="card calendar-card">
        <div class="weekdays"><span v-for="w in weekdays" :key="w" class="weekday">{{ w }}</span></div>
        <div class="grid">
          <div
            v-for="cell in cells" :key="cell.date"
            class="cell"
            :class="{ other: !cell.current, future: cell.future, today: cell.isToday }"
            :style="{ background: cell.current && cell.moodSoft ? cell.moodSoft : 'transparent' }"
            @click="onDayTap(cell)"
          >
            <span class="day-num">{{ cell.day }}</span>
            <div v-if="cell.count > 0 && !cell.future" class="dots">
              <span v-for="d in cell.dots" :key="d" class="dot" :style="{ background: cell.moodColor || 'var(--primary)' }"></span>
              <span v-if="cell.extra > 0" class="more">+{{ cell.extra }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="legend">
        <div v-for="m in MOODS" :key="m.level" class="legend-item">
          <span class="legend-dot" :style="{ background: m.soft, borderColor: m.color }"></span>
          <span class="legend-text">{{ m.name }}</span>
        </div>
        <div class="legend-item">
          <span class="legend-dot check-dot"></span>
          <span class="legend-text">圆点 = 完成的习惯</span>
        </div>
      </div>

      <div class="tip">点击日期查看明细，可补卡与修改心情；左右滑动日历切换月份。</div>
    </main>

    <DayDetailSheet :show="showDetail" :date="detailDate" @close="showDetail = false" />
  </div>
</template>

<style scoped>
.calendar-view { min-height: 100vh; background: var(--bg); padding-bottom: 70px; }
.header { padding: 16px 20px 12px; background: var(--bg); }
.header-top { display: flex; align-items: center; justify-content: space-between; }
.header-title { font-size: 20px; font-weight: 800; color: var(--text-1); }
.nav-btns { display: flex; gap: 6px; }
.nav-btn { width: 34px; height: 34px; border-radius: 10px; background: var(--card); box-shadow: 0 2px 6px rgba(0,0,0,0.04); border: none; font-size: 24px; color: var(--text-2); line-height: 1; }
.today-link { display: block; margin-top: 8px; font-size: 12px; color: var(--primary); background: transparent; border: none; padding: 0; }
.content { padding: 4px 16px 20px; }
.calendar-card { padding: 12px 8px 10px; }
.weekdays { display: flex; padding: 0 4px 8px; }
.weekday { flex: 1; text-align: center; font-size: 12px; color: var(--text-3); }
.grid { display: flex; flex-wrap: wrap; }
.cell { width: calc(100% / 7); height: 54px; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 8px; position: relative; cursor: pointer; }
.cell.other .day-num { color: #D0D0D0; }
.cell.future .day-num { color: #C8CCCE; }
.cell.future { cursor: default; }
.cell.today { border: 2px solid var(--primary); }
.day-num { font-size: 14px; color: var(--text-1); }
.dots { display: flex; align-items: center; gap: 2px; margin-top: 3px; height: 8px; }
.dot { width: 5px; height: 5px; border-radius: 50%; }
.more { font-size: 9px; color: var(--text-2); }
.legend { display: flex; flex-wrap: wrap; gap: 7px 10px; padding: 12px 4px 6px; }
.legend-item { display: flex; align-items: center; gap: 3px; }
.legend-dot { width: 10px; height: 10px; border-radius: 50%; border: 1px solid; }
.legend-dot.check-dot { background: var(--primary); border-color: var(--primary); }
.legend-text { font-size: 11px; color: var(--text-3); }
.tip { font-size: 11px; color: var(--text-3); line-height: 1.6; padding: 8px 4px; }
</style>
