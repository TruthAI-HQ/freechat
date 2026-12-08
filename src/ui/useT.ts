import { useMemo } from 'react'
import { useApp } from '@/state/store'
import { makeT, type Key, type Vars } from '@/lib/i18n'

/**
 * 取当前界面语言的翻译函数。
 *
 * 订阅 settings.language —— 一改语言，用到它的组件就跟着重渲染。
 * 不引 store 到 lib/i18n.ts 里去，是为了让 lib 层（api、db、导出）
 * 能用 tr() 而不至于和 store 形成循环引用。
 */
export function useT(): (key: Key, vars?: Vars) => string {
  const lang = useApp((s) => s.settings.language)
  return useMemo(() => makeT(lang), [lang])
}
