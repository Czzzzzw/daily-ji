// 本地存储层：演示数据生成与读写（与小程序版本数据完全一致）
import type { AppData, Habit, CheckIn, Mood, MoodConfig } from '@/types'
import { formatDate, offsetDate, pad } from './date'

// v2: 旧版(v1)会自动预置演示数据写入本地存储。升级 key 让旧数据自动失效，
// 保证首次打开是空数据。旧数据仍留在浏览器中，不主动删除，需要时可在控制台清理。
export const STORAGE_KEY = 'strong_mood_data_v2'

export const MOODS: MoodConfig[] = [
  { level: 5, name: '开心', emoji: '😊', color: '#FFB74D', soft: '#FFF3E0' },
  { level: 4, name: '平静', emoji: '🙂', color: '#81C784', soft: '#E8F5E9' },
  { level: 3, name: '疲惫', emoji: '😔', color: '#90A4AE', soft: '#ECEFF1' },
  { level: 2, name: '低落', emoji: '😞', color: '#7986CB', soft: '#E8EAF6' },
  { level: 1, name: '焦虑', emoji: '😖', color: '#E57373', soft: '#FFEBEE' }
]

export const ICON_OPTIONS = ['📖', '💪', '💧', '🌙', '🍃', '☀️', '✏️', '🏃', '🎵', '❤️']
export const COLOR_OPTIONS = ['#4CAF93', '#FFB74D', '#64B5F6', '#7986CB', '#81C784', '#E57373', '#90A4AE', '#BA68C8']

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function makeRandom(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function pick(arr: number[], count: number, rand: () => number): number[] {
  const copy = arr.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const t = copy[i]; copy[i] = copy[j]; copy[j] = t
  }
  return copy.slice(0, count)
}

function range(start: number, end: number): number[] {
  const arr: number[] = []
  for (let i = start; i < end; i++) arr.push(i)
  return arr
}

// 生成与原型一致的演示数据
export function buildDemoData(): AppData {
  const now = Date.now()
  const rand = makeRandom(20261210)
  const habits: Habit[] = [
    { id: 'h1', name: '晨间阅读 20 分钟', icon: '📖', color: '#4CAF93', status: 1, createTime: now - 60 * 86400000, updateTime: now },
    { id: 'h2', name: '运动 30 分钟', icon: '💪', color: '#FFB74D', status: 1, createTime: now - 60 * 86400000, updateTime: now },
    { id: 'h3', name: '喝满 8 杯水', icon: '💧', color: '#64B5F6', status: 1, createTime: now - 60 * 86400000, updateTime: now },
    { id: 'h4', name: '23:30 前入睡', icon: '🌙', color: '#7986CB', status: 1, createTime: now - 60 * 86400000, updateTime: now },
    { id: 'h5', name: '冥想 10 分钟', icon: '🍃', color: '#81C784', status: 1, createTime: now - 60 * 86400000, updateTime: now }
  ]

  const checkIns: CheckIn[] = []
  function addCheckIns(habitId: string, indices: number[]) {
    indices.forEach((i) => {
      checkIns.push({
        id: uid(), habitId, date: offsetDate(-i),
        createTime: now - i * 86400000, updateTime: now - i * 86400000
      })
    })
  }

  const readIdx = [0,1,2,3,4,5,6,7,8,9,10,11,12].concat(pick(range(13, 46), 28, rand))
  const waterIdx = [0,1,2,3,5,7].concat(pick(range(10, 46), 25, rand))
  const sportIdx = [2,5,8].concat(pick(range(10, 46), 18, rand))
  const sleepIdx = [1,2,4,5,7,9].concat(pick(range(10, 46), 24, rand))
  const meditateIdx = [3,4,6,8].concat(pick(range(10, 46), 20, rand))

  addCheckIns('h1', readIdx)
  addCheckIns('h2', sportIdx)
  addCheckIns('h3', waterIdx)
  addCheckIns('h4', sleepIdx)
  addCheckIns('h5', meditateIdx)

  const moods: Mood[] = []
  function addMood(index: number, level: number, remark = '') {
    moods.push({
      id: uid(), date: offsetDate(-index), level, remark,
      createTime: now - index * 86400000, updateTime: now - index * 86400000
    })
  }
  addMood(9, 5, '月初状态不错')
  addMood(8, 1, '')
  addMood(7, 2, '有点累')
  addMood(5, 5, '')
  addMood(4, 5, '周末放松')
  addMood(3, 3, '')
  addMood(2, 5, '')
  addMood(1, 4, '')
  pick(range(10, 46), 29, rand).forEach((i) => addMood(i, 1 + Math.floor(rand() * 5), ''))

  return {
    habits, checkIns, moods,
    account: { loggedIn: false, email: '' },
    settings: { darkMode: false },
    demo: true, version: 1
  }
}

export function readData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppData
      if (parsed && Array.isArray(parsed.habits)) return parsed
    }
  } catch (e) { /* ignore */ }
  // 首次访问：空数据启动，不预置任何演示数据
  const data = emptyData()
  writeData(data)
  return data
}

export function emptyData(): AppData {
  return {
    habits: [], checkIns: [], moods: [],
    account: { loggedIn: false, email: '' },
    settings: { darkMode: false },
    demo: false, version: 1
  }
}

export function writeData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (e) { /* ignore */ }
}

// 统计方法
export function isChecked(data: AppData, habitId: string, date: string): boolean {
  return data.checkIns.some((c) => c.habitId === habitId && c.date === date)
}

export function streakOf(data: AppData, habitId: string): number {
  const dates: Record<string, boolean> = {}
  data.checkIns.forEach((c) => { if (c.habitId === habitId) dates[c.date] = true })
  let cursor = formatDate(new Date())
  if (!dates[cursor]) return 0
  let streak = 0
  while (dates[cursor]) {
    streak++
    cursor = offsetDate(-1, cursor)
  }
  return streak
}

export function totalOf(data: AppData, habitId: string): number {
  return data.checkIns.filter((c) => c.habitId === habitId).length
}

export function monthRate(data: AppData, habitId: string): { done: number; total: number } {
  const now = new Date()
  const prefix = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-'
  const done = data.checkIns.filter((c) => c.habitId === habitId && c.date.startsWith(prefix)).length
  const total = now.getDate()
  return { done: Math.min(done, total), total }
}

export function totalCheckInDays(data: AppData): number {
  const set: Record<string, boolean> = {}
  data.checkIns.forEach((c) => { set[c.date] = true })
  return Object.keys(set).length
}

export function enabledHabits(data: AppData): Habit[] {
  return data.habits.filter((h) => h.status === 1)
}

export function getMood(data: AppData, date: string): Mood | null {
  return data.moods.find((m) => m.date === date) || null
}
