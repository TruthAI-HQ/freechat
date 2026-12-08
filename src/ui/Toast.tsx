import { useEffect } from 'react'
import { WarningCircle, CheckCircle, Info, X } from '@phosphor-icons/react'
import { useApp } from '@/state/store'
import { useT } from './useT'

export function Toast(): React.ReactElement | null {
  const toasts = useApp((s) => s.toasts)
  const dismiss = useApp((s) => s.dismissToast)
  const t = useT()

  useEffect(() => {
    if (toasts.length === 0) return
    const timers = toasts.map((t) =>
      window.setTimeout(() => dismiss(t.id), t.tone === 'error' ? 8000 : 4000),
    )
    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [toasts, dismiss])

  if (toasts.length === 0) return null

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[70] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
      {toasts.map((item) => (
        <div
          key={item.id}
          className="panel pointer-events-auto flex items-start gap-2 px-3 py-2.5 text-[13px] text-ink-2"
        >
          <span className="mt-0.5 shrink-0">
            {item.tone === 'ok' ? (
              <CheckCircle size={16} weight="fill" className="text-green-ink" />
            ) : item.tone === 'error' ? (
              <WarningCircle size={16} weight="fill" className="text-red-ink" />
            ) : item.tone === 'warn' ? (
              <WarningCircle size={16} weight="fill" className="text-yellow-ink" />
            ) : (
              <Info size={16} weight="fill" className="text-blue-ink" />
            )}
          </span>
          <span className="min-w-0 flex-1">{item.text}</span>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => dismiss(item.id)}
            aria-label={t('common.close')}
          >
            <X size={13} weight="bold" />
          </button>
        </div>
      ))}
    </div>
  )
}