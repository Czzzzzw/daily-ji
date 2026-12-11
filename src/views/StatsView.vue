<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDataStore } from '@/stores/data'
import { MOODS } from '@/utils/storage'
import { pad } from '@/utils/date'

const store = useDataStore()
const now = new Date()
const year = ref(now.getFullYear())
const month = ref(now.getMonth() + 1)

const habitCards = computed(() => store.habits.map((h) => {
  const r = store.rate(h.id)
  return {
    habit: h,
    streak: store.streak(h.id),
    total: store.total(h.id),
    rateDone: r.done,
    rateTotal: r.total,
    ratePercent: r.total ? Math.round(r.done / r.total * 100) : 0
  }
}).sort((a, b) => b.streak - a.streak))

const monthTitle = computed(() => `${year.value}年${month.value}月`)
const prefix = computed(() => `${year.value}-${pad(month.value)}-`)

const monthMoods = computed(() => store.data.moods.filter((m) => m.date.startsWith(prefix.value)))

const moodCounts = computed(() => MOODS.map((m) => ({
  ...m,
  count: monthMoods.value.filter((x) => x.level === m.level).length
})))

const summaryText = computed(() => {
  if (!monthMoods.value.length) return '本月暂无心情记录。'
  const max = moodCounts.value.reduce((a, b) => b.count > a.count ? b : a)
  return `本月有 ${max.count} 天心情${max.name}，${max.name}出现最多（${max.count} 天），整体状态平稳。`
})

// 折线图数据点
const chartPoints = computed(() => {
  const map: Record<string, number> = {}
  monthMoods.value.forEach((m) => { map[m.date] = m.level })
  const daysInMonth = new Date(year.value, month.value, 0).getDate()
  const points: { day: number; level: number }[] = []
  for (let d = 1; d <= daysInMonth; d++) {
    const key = prefix.value + pad(d)
    if (map[key]) points.push({ day: d, level: map[key] })
  }
  return points
})

// SVG 折线路径
const CHART_W = 300, CHART_H = 140, PAD_L = 34, PAD_R = 8, PAD_T = 12, PAD_B = 20
const linePath = computed(() => {
  const pts = chartPoints.value
  if (!pts.length) return ''
  const days = new Date(year.value, month.value, 0).getDate()
  const x = (d: number) => PAD_L + ((d - 1) / Math.max(1, days - 1)) * (CHART_W - PAD_L - PAD_R)
  const y = (lv: number) => PAD_T + (CHART_H - PAD_T - PAD_B) - ((lv - 1) / 4) * (CHART_H - PAD_T - PAD_B)
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(p.day).toFixed(1)} ${y(p.level).toFixed(1)}`).join(' ')
})
const areaPath = computed(() => {
  const pts = chartPoints.value
  if (!pts.length) return ''
  const days = new Date(year.value, month.value, 0).getDate()
  const x = (d: number) => PAD_L + ((d - 1) / Math.max(1, days - 1)) * (CHART_W - PAD_L - PAD_R)
  const y = (lv: number) => PAD_T + (CHART_H - PAD_T - PAD_B) - ((lv - 1) / 4) * (CHART_H - PAD_T - PAD_B)
  const bottom = CHART_H - PAD_B
  const start = x(pts[0].day), end = x(pts[pts.length - 1].day)
  return `${linePath.value} L ${end.toFixed(1)} ${bottom} L ${start.toFixed(1)} ${bottom} Z`
})
function pointX(day: number) {
  const days = new Date(year.value, month.value, 0).getDate()
  return PAD_L + ((day - 1) / Math.max(1, days - 1)) * (CHART_W - PAD_L - PAD_R)
}
function pointY(level: number) {
  return PAD_T + (CHART_H - PAD_T - PAD_B) - ((level - 1) / 4) * (CHART_H - PAD_T - PAD_B)
}
const gridLines = [5, 4, 3, 2, 1]

// 环形图：用 stroke-dasharray 绘制
const R = 52, C = 2 * Math.PI * R
const donutSegments = computed(() => {
  const total = monthMoods.value.length
  if (!total) return []
  let offset = 0
  return moodCounts.value.filter((m) => m.count > 0).map((m) => {
    const len = (m.count / total) * C
    const seg = { color: m.color, dash: `${len} ${C - len}`, offset: -offset }
    offset += len
    return seg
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
</script>

<template>
  <div class="stats-view">
    <header class="header">
      <div class="header-sub">数据复盘</div>
      <div class="header-title">统计</div>
    </header>

    <main class="content">
      <section class="block">
        <div class="block-head">
          <span class="section-title">习惯坚持</span>
          <span class="subtle">按连续天数排序</span>
        </div>
        <div class="habit-scroll">
          <div class="habit-cards">
            <div v-for="item in habitCards" :key="item.habit.id" class="card habit-stat-card" :style="{ borderTopColor: item.habit.color }">
              <div class="stat-card-head">
                <span class="stat-icon" :style="{ background: item.habit.color + '1A' }">{{ item.habit.icon }}</span>
                <span class="stat-name">{{ item.habit.name }}</span>
              </div>
              <div class="streak-line">
                <span class="streak-num" :style="{ color: item.habit.color }">{{ item.streak }}</span>
                <span class="streak-unit">天连续</span>
              </div>
              <div class="stat-meta">累计 {{ item.total }} 天 · 本月 {{ item.rateDone }}/{{ item.rateTotal }}</div>
              <div class="rate-track"><div class="rate-fill" :style="{ width: item.ratePercent + '%', background: item.habit.color }"></div></div>
            </div>
            <div v-if="!habitCards.length" class="no-habit">暂无习惯数据</div>
          </div>
        </div>
      </section>

      <section class="block">
        <div class="block-head">
          <span class="section-title">情绪复盘</span>
          <div class="month-switch">
            <button class="ms-btn" @click="prevMonth">‹</button>
            <span class="ms-title">{{ monthTitle }}</span>
            <button class="ms-btn" @click="nextMonth">›</button>
          </div>
        </div>

        <div class="card chart-card">
          <div class="chart-title">月度心情曲线</div>
          <svg class="line-chart" :viewBox="`0 0 ${CHART_W} ${CHART_H}`" preserveAspectRatio="none">
            <defs>
              <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#4CAF93" stop-opacity="0.28" />
                <stop offset="100%" stop-color="#4CAF93" stop-opacity="0.01" />
              </linearGradient>
            </defs>
            <g v-for="lv in gridLines" :key="lv">
              <line :x1="PAD_L" :y1="pointY(lv)" :x2="CHART_W - PAD_R" :y2="pointY(lv)" stroke="var(--border)" stroke-width="1" />
              <text :x="PAD_L - 5" :y="pointY(lv) + 4" text-anchor="end" font-size="10" fill="var(--text-3)">{{ MOODS.find(m => m.level === lv)?.name }}</text>
            </g>
            <path v-if="areaPath" :d="areaPath" fill="url(#lineGrad)" />
            <path v-if="linePath" :d="linePath" fill="none" stroke="#4CAF93" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
            <circle v-for="p in chartPoints" :key="p.day" :cx="pointX(p.day)" :cy="pointY(p.level)" r="3" fill="#4CAF93" />
            <text v-if="!chartPoints.length" :x="CHART_W / 2" :y="CHART_H / 2" text-anchor="middle" font-size="11" fill="var(--text-3)">暂无心情数据</text>
          </svg>
        </div>

        <div class="card chart-card donut-card">
          <div class="chart-title">心情占比</div>
          <div class="donut-wrap">
            <svg viewBox="0 0 140 140" class="donut">
              <circle cx="70" cy="70" :r="R" fill="none" stroke="var(--border)" :stroke-width="16" />
              <circle
                v-for="(seg, i) in donutSegments" :key="i"
                cx="70" cy="70" :r="R" fill="none"
                :stroke="seg.color" stroke-width="16"
                :stroke-dasharray="seg.dash" :stroke-dashoffset="seg.offset"
                transform="rotate(-90 70 70)"
              />
              <text x="70" y="66" text-anchor="middle" font-size="24" font-weight="700" fill="var(--text-1)">{{ monthMoods.length }}</text>
              <text x="70" y="84" text-anchor="middle" font-size="10" fill="var(--text-3)">天有记录</text>
            </svg>
          </div>
          <div class="mood-counts">
            <span v-for="m in moodCounts" :key="m.level" class="count-chip">
              <span class="chip-dot" :style="{ background: m.color }"></span>{{ m.name }} {{ m.count }} 天
            </span>
          </div>
          <div class="summary-box">{{ summaryText }}</div>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.stats-view { min-height: 100vh; background: var(--bg); padding-bottom: 70px; }
.header { padding: 16px 20px 12px; }
.header-sub { font-size: 12px; color: var(--text-3); }
.header-title { font-size: 26px; font-weight: 800; color: var(--text-1); margin-top: 2px; }
.content { padding: 4px 16px 20px; }
.block { margin-bottom: 20px; }
.block-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; padding: 0 4px; }
.section-title { font-size: 17px; font-weight: 700; color: var(--text-1); }
.subtle { font-size: 12px; color: var(--text-3); }
.habit-scroll { overflow-x: auto; }
.habit-cards { display: flex; gap: 10px; padding: 2px 4px 8px; width: max-content; }
.habit-stat-card { width: 150px; border-top: 3px solid; padding: 12px; flex-shrink: 0; }
.stat-card-head { display: flex; align-items: center; gap: 6px; overflow: hidden; }
.stat-icon { width: 24px; height: 24px; border-radius: 7px; display: flex; align-items: center; justify-content: center; font-size: 13px; flex-shrink: 0; }
.stat-name { font-size: 12px; font-weight: 600; color: var(--text-1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.streak-line { display: flex; align-items: baseline; gap: 4px; margin: 12px 0 4px; }
.streak-num { font-size: 34px; font-weight: 800; line-height: 1; }
.streak-unit { font-size: 12px; color: var(--text-3); }
.stat-meta { font-size: 10px; color: var(--text-3); }
.rate-track { height: 4px; background: var(--border); border-radius: 4px; overflow: hidden; margin-top: 8px; }
.rate-fill { height: 100%; border-radius: 4px; }
.no-habit { font-size: 13px; color: var(--text-3); padding: 20px; }
.month-switch { display: flex; align-items: center; gap: 8px; }
.ms-btn { width: 24px; height: 24px; border-radius: 7px; background: var(--card); border: none; color: var(--text-2); font-size: 18px; }
.ms-title { font-size: 12px; color: var(--text-2); min-width: 80px; text-align: center; }
.chart-card { padding: 14px; margin-bottom: 12px; }
.chart-title { font-size: 13px; font-weight: 600; color: var(--text-2); margin-bottom: 10px; }
.line-chart { width: 100%; height: 170px; }
.donut-wrap { display: flex; justify-content: center; }
.donut { width: 180px; height: 180px; }
.mood-counts { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 10px 0; }
.count-chip { display: flex; align-items: center; gap: 4px; background: var(--border); border-radius: 20px; padding: 5px 10px; font-size: 11px; color: var(--text-2); }
.chip-dot { width: 8px; height: 8px; border-radius: 50%; }
.summary-box { background: var(--primary-soft); color: var(--primary); border-radius: 10px; padding: 12px; font-size: 12px; line-height: 1.6; }
</style>
