// 业务类型定义（与产品设计文档 V2.0 第 5 章对应）

export interface Habit {
  id: string
  name: string
  icon: string
  color: string
  status: number // 1 启用 0 禁用
  createTime: number
  updateTime: number
}

export interface CheckIn {
  id: string
  habitId: string
  date: string // YYYY-MM-DD
  createTime: number
  updateTime: number
}

export interface Mood {
  id: string
  date: string // YYYY-MM-DD
  level: number // 1-5
  remark: string
  createTime: number
  updateTime: number
}

export interface Account {
  loggedIn: boolean
  email: string
}

export interface Settings {
  darkMode: boolean
}

export interface AppData {
  habits: Habit[]
  checkIns: CheckIn[]
  moods: Mood[]
  account: Account
  settings: Settings
  demo: boolean
  version: number
}

export interface MoodConfig {
  level: number
  name: string
  emoji: string
  color: string
  soft: string
}

export interface DayCell {
  date: string
  day: number
  current: boolean
  future: boolean
  isToday: boolean
  count: number
  dots: number[]
  extra: number
  level: number
  moodColor: string
  moodSoft: string
}
