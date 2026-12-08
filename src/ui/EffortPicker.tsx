import { useEffect, useRef, useState } from 'react'
import { CaretDown, Check } from '@phosphor-icons/react'
import type { ReasoningEffort } from '@/state/types'
import type { Key } from '@/lib/i18n'
import { useT } from './useT'

/** 档位的标签走 i18n，值和上游的 reasoning_effort 一一对应 */
const OPTIONS: { value: ReasoningEffort; label: Key; hint: Key }[] = [
  { value: 'off', label: 'effort.off', hint: 'effort.offHint' },
  { value: 'none', label: 'effort.none', hint: 'effort.noneHint' },
  { value: 'low', label: 'effort.low', hint: 'effort.lowHint' },
  { value: 'high', label: 'effort.high', hint: 'effort.highHint' },
  { value: 'max', label: 'effort.max', hint: 'effort.maxHint' },
]

interface Props {
  value: string
  onChange: (v: ReasoningEffort) => void
}

export function EffortPicker({ value, onChange }: Props): React.ReactElement {
  const [open, setOpen] = useState(false)
  const t = useT()
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent): void => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const current = OPTIONS.find((o) => o.value === value)

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        className="tag cursor-pointer normal-case"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {t('effort.label', { value: current ? t(current.label) : value })}
        <CaretDown size={11} weight="bold" />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute bottom-full left-0 z-30 mb-1 w-56 rounded-md border border-line bg-surface p-1 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
        >
          {OPTIONS.map((o) => {
            return (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={o.value === value}
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
                className="flex w-full items-start gap-2 rounded-xs px-2 py-1.5 text-left transition-colors hover:bg-surface-2"
              >
                <span className="mt-0.5 w-3 shrink-0">
                  {o.value === value && <Check size={12} weight="bold" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-[13px] text-ink">{t(o.label)}</span>
                  <span className="block text-[11px] text-muted">{t(o.hint)}</span>
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
