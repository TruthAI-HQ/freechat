/** 会话按日期分组：今天 / 昨天 / 本周 / 更早（id 见 DateGroup，标签在 i18n 里） */

/** 分组的 id —— 标签由界面语言决定（lib/i18n.ts 里的 date.*） */
export type DateGroup = 'today' | 'yesterday' | 'thisWeek' | 'earlier'

const DAY = 24 * 60 * 60 * 1000

function startOfDay(ts: number): number {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function groupOf(ts: number, now = Date.now()): DateGroup {
  const today = startOfDay(now)
  const day = startOfDay(ts)
  const diffDays = Math.round((today - day) / DAY)
  if (diffDays <= 0) return 'today'
  if (diffDays === 1) return 'yesterday'
  if (diffDays < 7) return 'thisWeek'
  return 'earlier'
}

/** 列表用的短时间：今天显示 HH:mm，更早显示 MM-DD */
export function formatTime(ts: number, now = Date.now()): string {
  const d = new Date(ts)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  if (groupOf(ts, now) === 'today') return `${hh}:${mm}`
  const mo = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${mo}-${dd}`
}

