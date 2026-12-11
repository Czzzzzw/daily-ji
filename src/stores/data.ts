import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { AppData, Habit, Mood } from '@/types'
import {
  readData, writeData, uid, isChecked, streakOf, totalOf, monthRate,
  totalCheckInDays, enabledHabits, getMood, buildDemoData
} from '@/utils/storage'
import { formatDate } from '@/utils/date'

export const useDataStore = defineStore('data', () => {
  const data = ref<AppData>(readData())

  function persist() {
    writeData(data.value)
  }

  // 强制刷新（从 localStorage 重读）
  function reload() {
    data.value = readData()
  }

  const habits = computed(() => enabledHabits(data.value))
  const allHabits = computed(() => data.value.habits)
  const today = computed(() => formatDate(new Date()))

  function toggleCheckIn(habitId: string, date: string) {
    const idx = data.value.checkIns.findIndex((c) => c.habitId === habitId && c.date === date)
    const now = Date.now()
    if (idx >= 0) {
      data.value.checkIns.splice(idx, 1)
    } else {
      data.value.checkIns.push({ id: uid(), habitId, date, createTime: now, updateTime: now })
    }
    persist()
  }

  function checked(habitId: string, date: string): boolean {
    return isChecked(data.value, habitId, date)
  }

  function setMood(date: string, level: number, remark: string) {
    const idx = data.value.moods.findIndex((m) => m.date === date)
    const now = Date.now()
    if (idx >= 0) {
      data.value.moods[idx].level = level
      data.value.moods[idx].remark = remark
      data.value.moods[idx].updateTime = now
    } else {
      data.value.moods.push({ id: uid(), date, level, remark, createTime: now, updateTime: now })
    }
    persist()
  }

  function removeMood(date: string) {
    data.value.moods = data.value.moods.filter((m) => m.date !== date)
    persist()
  }

  function moodOf(date: string): Mood | null {
    return getMood(data.value, date)
  }

  function streak(habitId: string): number {
    return streakOf(data.value, habitId)
  }

  function total(habitId: string): number {
    return totalOf(data.value, habitId)
  }

  function rate(habitId: string): { done: number; total: number } {
    return monthRate(data.value, habitId)
  }

  const totalCheckDays = computed(() => totalCheckInDays(data.value))
  const moodDays = computed(() => data.value.moods.length)

  // 习惯增删改
  function addHabit(payload: { name: string; icon: string; color: string }) {
    const now = Date.now()
    data.value.habits.push({
      id: uid(), name: payload.name, icon: payload.icon, color: payload.color,
      status: 1, createTime: now, updateTime: now
    })
    persist()
  }

  function updateHabit(id: string, payload: { name: string; icon: string; color: string }) {
    const h = data.value.habits.find((x) => x.id === id)
    if (h) {
      h.name = payload.name
      h.icon = payload.icon
      h.color = payload.color
      h.updateTime = Date.now()
      persist()
    }
  }

  function toggleHabitStatus(id: string) {
    const h = data.value.habits.find((x) => x.id === id)
    if (h) {
      h.status = h.status === 1 ? 0 : 1
      h.updateTime = Date.now()
      persist()
    }
  }

  function deleteHabit(id: string) {
    data.value.habits = data.value.habits.filter((h) => h.id !== id)
    data.value.checkIns = data.value.checkIns.filter((c) => c.habitId !== id)
    persist()
  }

  function login(email: string) {
    data.value.account = { loggedIn: true, email }
    persist()
  }

  function logout() {
    data.value.account = { loggedIn: false, email: '' }
    persist()
  }

  function setDarkMode(on: boolean) {
    data.value.settings.darkMode = on
    persist()
    applyDarkMode()
  }

  function applyDarkMode() {
    const dark = data.value.settings.darkMode
    document.documentElement.classList.toggle('dark', dark)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', dark ? '#1A1A1A' : '#4CAF93')
  }

  function clearAll() {
    data.value = {
      habits: [], checkIns: [], moods: [],
      account: { loggedIn: false, email: '' },
      settings: { darkMode: data.value.settings.darkMode },
      demo: false, version: 1
    }
    persist()
  }

  function resetDemo() {
    const demo = buildDemoData()
    demo.settings.darkMode = data.value.settings.darkMode
    data.value = demo
    persist()
  }

  function importData(payload: AppData) {
    data.value = payload
    persist()
    applyDarkMode()
  }

  function toggleDemoFlag() {
    data.value.demo = !data.value.demo
    persist()
  }

  return {
    data, habits, allHabits, today, totalCheckDays, moodDays,
    reload, toggleCheckIn, checked, setMood, removeMood, moodOf,
    streak, total, rate,
    addHabit, updateHabit, toggleHabitStatus, deleteHabit,
    login, logout, setDarkMode, applyDarkMode,
    clearAll, resetDemo, importData, toggleDemoFlag
  }
})
