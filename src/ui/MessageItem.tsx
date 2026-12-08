import { useEffect, useState } from 'react'
import { ArrowClockwise, Check, Copy, PencilSimple, WarningCircle } from '@phosphor-icons/react'
import type { Message, RetryNotice, TruncationKind } from '@/state/types'
import { copyText } from '@/lib/clipboard'
import { markdownToText } from '@/lib/plain'
import { CopyMenu } from './CopyMenu'
import { Markdown } from './Markdown'
import { ReasoningPanel } from './ReasoningPanel'
import { ToolCard } from './ToolCard'
import { useT } from './useT'
import type { Key } from '@/lib/i18n'

interface Props {
  message: Message
  streaming: boolean
  onRegenerate: () => void
  /** 用户消息：进入编辑模式（改写这一轮） */
  onEdit: (message: Message) => void
}

/** 截断的三种来由，各自怎么解释 —— 别让半个回答装作完整回答。 */
const TRUNCATION_NOTE: Record<TruncationKind, { title: Key; detail: Key }> = {
  length: { title: 'msg.truncLengthTitle', detail: 'msg.truncLengthDetail' },
  stream: { title: 'msg.truncStreamTitle', detail: 'msg.truncStreamDetail' },
  'content-filter': { title: 'msg.truncFilterTitle', detail: 'msg.truncFilterDetail' },
}

/**
 * 排队等重试的提示。
 *
 * 上游同时只接一个请求，被挤掉不是失败 —— 说清楚「还要等多久、第几次」，
 * 比让人盯着一句报错猜强。
 */
function QueueNotice({ notice }: { notice: RetryNotice }): React.ReactElement {
  const t = useT()
  const [left, setLeft] = useState(() =>
    Math.max(0, Math.round((notice.at - Date.now()) / 1000)),
  )

  useEffect(() => {
    const t = window.setInterval(() => {
      const s = Math.max(0, Math.round((notice.at - Date.now()) / 1000))
      setLeft(s)
      if (s === 0) window.clearInterval(t)
    }, 500)
    return () => window.clearInterval(t)
  }, [notice.at])

  return (
    <div className="flex items-start gap-2 rounded-md border border-yellow-soft bg-yellow-soft/40 px-3 py-2.5 text-[13px] text-yellow-ink">
      <WarningCircle size={16} weight="bold" className="mt-0.5 shrink-0" />
      <div>
        <div className="font-medium">{notice.message}</div>
        <div className="mt-1 opacity-90">
          {left > 0
            ? t('msg.retryIn', { s: left, n: notice.attempt, max: notice.max })
            : t('msg.retryNow', { n: notice.attempt, max: notice.max })}
        </div>
      </div>
    </div>
  )
}

export function MessageItem({
  message,
  streaming,
  onRegenerate,
  onEdit,
}: Props): React.ReactElement {
  const t = useT()
  const [copied, setCopied] = useState(false)

  const onCopyQuestion = async (): Promise<void> => {
    const ok = await copyText(message.content)
    if (!ok) return
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  if (message.role === 'user') {
    return (
      <div className="msg msg--user group flex flex-col items-end gap-1.5">
        <div className="msg-user__bubble max-w-[85%] rounded-lg border border-line bg-surface-2 px-4 py-2.5 text-[length:var(--text-body)] leading-[1.7] text-ink-2 whitespace-pre-wrap sm:max-w-[75%]">
          {message.content}
        </div>

        <div className="msg-actions flex items-center gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
          {/* 改写这一轮：删掉后面所有对话，用新问题重新问 */}
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => onEdit(message)}
            aria-label={t('msg.edit')}
            title={t('msg.editTitle')}
          >
            <PencilSimple size={15} weight="bold" />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => void onCopyQuestion()}
            aria-label={copied ? t('common.copied') : t('msg.copyQuestion')}
            title={copied ? t('common.copied') : t('msg.copyQuestion')}
          >
            {copied ? <Check size={15} weight="bold" /> : <Copy size={15} weight="bold" />}
          </button>
        </div>
      </div>
    )
  }

  const empty = !message.content.trim() && !message.reasoning.trim()
  const note = message.truncated ? TRUNCATION_NOTE[message.truncated.kind] : null
  const tools = message.tools ?? []

  return (
    <div className="msg msg--assistant group">
      {message.reasoning.trim() && (
        <div className="mb-3">
          <ReasoningPanel
            text={message.reasoning}
            /* 正文一开始，思考就算结束 —— 面板这时该收成一行摘要 */
            thinking={streaming && !message.content && tools.length === 0}
            elapsedMs={message.reasoningMs}
          />
        </div>
      )}

      {/* 工具调用：一张卡片一次调用，跑的时候卡片上写着「跑着呢…」 */}
      {tools.length > 0 && (
        <div className="mb-3 flex flex-col gap-1.5">
          {tools.map((t) => (
            <ToolCard key={t.id} record={t} />
          ))}
        </div>
      )}

      {message.toolsNote && (
        <div className="mb-3 text-[12px] text-muted">{message.toolsNote}</div>
      )}

      {message.status === 'error' ? (
        <div className="flex items-start gap-2 rounded-md border border-red-soft bg-red-soft/40 px-3 py-2.5 text-[13px] text-red-ink">
          <WarningCircle size={16} weight="bold" className="mt-0.5 shrink-0" />
          <div className="min-w-0">
            <div className="font-medium">{t('msg.failed')}</div>
            <div className="mt-1 opacity-90">{message.error?.message ?? t('msg.unknownError')}</div>
            {/* 上游原话 —— 人话看不懂的时候，翻这句 */}
            {message.error?.detail && (
              <div className="mt-1 break-words font-mono text-[11px] opacity-70">
                {message.error.detail}
              </div>
            )}
          </div>
        </div>
      ) : message.retry ? (
        <QueueNotice notice={message.retry} />
      ) : empty && streaming ? (
        <div className="msg-waiting flex items-center gap-2 text-[13px] text-muted">
          <span className="msg-waiting__dot inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-muted" />
          {t('msg.waiting')}
        </div>
      ) : (
        <div className={streaming ? 'msg-body caret' : 'msg-body'}>
          <Markdown content={message.content} />
        </div>
      )}

      {note && (
        <div className="mt-3 flex items-start gap-2 rounded-md border border-yellow-soft bg-yellow-soft/50 px-3 py-2.5 text-[13px] text-yellow-ink">
          <WarningCircle size={16} weight="bold" className="mt-0.5 shrink-0" />
          <div>
            <div className="font-medium">{t(note.title)}</div>
            <div className="mt-1 opacity-90">{t(note.detail)}</div>
          </div>
        </div>
      )}

      {message.status === 'aborted' && (
        <div className="mt-2 text-[12px] text-muted">{t('msg.stopped')}</div>
      )}

      {!streaming && message.content.trim() && (
        <div className="msg-actions mt-3 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          {/* 直接复制（纯文本）+ 复制为 Markdown */}
          <CopyMenu text={markdownToText(message.content)} markdown={message.content} label={t('msg.copyAnswer')} />
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onRegenerate}
            aria-label={t('msg.regenerate')}
            title={t('msg.regenerate')}
          >
            <ArrowClockwise size={15} weight="bold" />
          </button>
        </div>
      )}
    </div>
  )
}
