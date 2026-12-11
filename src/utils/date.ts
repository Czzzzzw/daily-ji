// 日期工具：统一使用本地时区
const WEEK_NAMES = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

export function pad(n: number): string {
  return n < 10 ? '0' + n : '' + n
}

export function formatDate(date: Date | number): string {
  const d = date instanceof Date ? date : new Date(date)
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

export function parseDate(str: string): Date {
  const parts = str.split('-')
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
}

export function offsetDate(days: number, base?: string): string {
  const d = base ? parseDate(base) : new Date()
  d.setDate(d.getDate() + days)
  return formatDate(d)
}

export function weekName(dateStr: string): string {
  return WEEK_NAMES[parseDate(dateStr).getDay()]
}

export function greeting(): string {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 11) return '早上好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
}

export function dateHeading(dateStr: string): string {
  const d = parseDate(dateStr)
  return (d.getMonth() + 1) + '月' + d.getDate() + '日 · ' + WEEK_NAMES[d.getDay()]
}

// 生成月历网格：周一为起点，补齐为 42 格
export interface RawCell {
  date: string
  day: number
  current: boolean
  future: boolean
}

export function buildMonthGrid(year: number, month: number): RawCell[] {
  const first = new Date(year, month - 1, 1)
  const firstWeekday = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month, 0).getDate()
  const prevDays = new Date(year, month - 1, 0).getDate()
  const cells: RawCell[] = []
  for (let i = 0; i < firstWeekday; i++) {
    cells.push({
      date: formatDate(new Date(year, month - 2, prevDays - firstWeekday + 1 + i)),
      day: prevDays - firstWeekday + 1 + i,
      current: false,
      future: false
    })
  }
  const today = formatDate(new Date())
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = formatDate(new Date(year, month - 1, d))
    cells.push({ date: ds, day: d, current: true, future: ds > today })
  }
  const nextCount = 42 - cells.length
  for (let i = 1; i <= nextCount; i++) {
    cells.push({ date: formatDate(new Date(year, month, i)), day: i, current: false, future: true })
  }
  return cells
}
