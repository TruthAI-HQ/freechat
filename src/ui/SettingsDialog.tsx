import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { DownloadSimple, HardDrives, Trash, UploadSimple, X } from '@phosphor-icons/react'
import { useApp } from '@/state/store'
import { flushPending } from '@/state/persist'
import { requestPersist, storageInfo, type StorageInfo } from '@/lib/db'
import { backupFileName, download, formatBytes, makeBackup, parseBackup } from '@/lib/export'
import { clearDrafts } from '@/lib/storage'
import type { FontSize, SendKey, ThemeMode, UiStyle } from '@/state/types'
import type { Lang } from '@/lib/i18n'
import { SHORTCUTS, modKey } from './shortcuts'
import { useT } from './useT'

/** 自定义指令的长度上限 —— 它每一轮都会发给模型，太长就是在烧上下文 */
const MAX_INSTRUCTIONS = 2000

function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
  label: string
}): React.ReactElement {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={value === o.value ? 'segmented__item is-on' : 'segmented__item'}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Row({
  title,
  hint,
  children,
}: {
  title: string
  hint?: string
  children: React.ReactNode
}): React.ReactElement {
  return (
    <div className="settings-row">
      <div className="min-w-0">
        <div className="text-[13.5px] text-ink">{title}</div>
        {hint && <div className="mt-0.5 text-[12px] leading-[1.55] text-muted">{hint}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

export function SettingsDialog(): React.ReactElement | null {
  const open = useApp((s) => s.settingsOpen)
  const setOpen = useApp((s) => s.setSettingsOpen)
  const settings = useApp((s) => s.settings)
  const updateSettings = useApp((s) => s.updateSettings)
  const conversations = useApp((s) => s.conversations)
  const importConversations = useApp((s) => s.importConversations)
  const clearConversations = useApp((s) => s.clearConversations)
  const pushToast = useApp((s) => s.pushToast)
  const t = useT()

  const [info, setInfo] = useState<StorageInfo | null>(null)
  const [instructions, setInstructions] = useState(settings.instructions)
  const [confirmClear, setConfirmClear] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)

  const saved = conversations.filter((c) => c.messages.length > 0 || c.pinned)

  const refreshInfo = (): void => {
    void storageInfo().then(setInfo)
  }

  useEffect(() => {
    if (!open) return
    setInstructions(useApp.getState().settings.instructions)
    setConfirmClear(false)
    refreshInfo()
    requestAnimationFrame(() => panelRef.current?.focus())
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  // 「再点一次确认」过几秒自己复原 —— 别让一个误触的按钮一直待命
  useEffect(() => {
    if (!confirmClear) return
    const t = window.setTimeout(() => setConfirmClear(false), 4000)
    return () => window.clearTimeout(t)
  }, [confirmClear])

  if (!open) return null

  const commitInstructions = (): void => {
    const v = instructions.slice(0, MAX_INSTRUCTIONS)
    if (v !== settings.instructions) {
      updateSettings({ instructions: v })
      pushToast({ text: t(v.trim() ? 'settings.instructionsSaved' : 'settings.instructionsCleared'), tone: 'ok' })
    }
  }

  const onExport = async (): Promise<void> => {
    await flushPending()
    const s = useApp.getState()
    const backup = makeBackup(s.conversations, s.settings)
    download(backupFileName(), JSON.stringify(backup, null, 1), 'application/json')
    pushToast({ text: t('settings.exported', { n: backup.conversations.length }), tone: 'ok' })
  }

  const onImport = async (files: FileList | null): Promise<void> => {
    const file = files?.[0]
    if (!file) return
    try {
      const { conversations: list, skipped } = parseBackup(await file.text())
      await flushPending()
      const { added, updated } = importConversations(list)
      const parts = [t('settings.importAdded', { n: added }), t('settings.importUpdated', { n: updated })]
      const same = list.length - added - updated
      if (same > 0) parts.push(t('settings.importSame', { n: same }))
      if (skipped) parts.push(t('settings.importSkipped', { n: skipped }))
      pushToast({ text: t('settings.imported', { parts: parts.join(' · ') }), tone: 'ok' })
      refreshInfo()
    } catch (err) {
      pushToast({ text: t('settings.importFailed', { msg: err instanceof Error ? err.message : String(err) }), tone: 'error' })
    }
  }

  const onClear = async (): Promise<void> => {
    if (!confirmClear) {
      setConfirmClear(true)
      return
    }
    await flushPending()
    clearConversations()
    clearDrafts()
    setConfirmClear(false)
    pushToast({ text: t('settings.cleared'), tone: 'ok' })
    window.setTimeout(refreshInfo, 800)
  }

  const onPersist = async (): Promise<void> => {
    const ok = await requestPersist()
    pushToast({
      text: t(ok ? 'settings.persistOk' : 'settings.persistFail'),
      tone: ok ? 'ok' : 'warn',
    })
    refreshInfo()
  }

  return createPortal(
    <div className="dialog-layer" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div
        ref={panelRef}
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-label={t('common.settings')}
        tabIndex={-1}
      >
        <div className="dialog__head">
          <h2 className="font-serif text-[18px] tracking-[-0.01em] text-ink">{t('common.settings')}</h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => setOpen(false)}
            aria-label={t('common.close')}
            title={t('common.closeEsc')}
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        <div className="dialog__body">
          <section>
            <h3 className="settings-h">{t('settings.appearance')}</h3>
            <Row
              title={t('settings.language')}
              hint={t('settings.languageHint')}
            >
              <Segmented<Lang>
                label={t('settings.language')}
                value={settings.language}
                onChange={(language) => updateSettings({ language })}
                options={[
                  { value: 'en', label: t('common.english') },
                  { value: 'zh', label: t('common.chinese') },
                ]}
              />
            </Row>
            <Row
              title={t('settings.uiStyle')}
              hint={t(settings.uiStyle === 'web' ? 'settings.uiStyleWebHint' : 'settings.uiStyleTerminalHint')}
            >
              <Segmented<UiStyle>
                label={t('settings.uiStyle')}
                value={settings.uiStyle}
                onChange={(uiStyle) => updateSettings({ uiStyle })}
                options={[
                  { value: 'web', label: t('settings.uiStyleWeb') },
                  { value: 'terminal', label: t('settings.uiStyleTerminal') },
                ]}
              />
            </Row>
            <Row title={t('settings.theme')}>
              <Segmented<ThemeMode>
                label={t('settings.theme')}
                value={settings.theme}
                onChange={(theme) => updateSettings({ theme })}
                options={[
                  { value: 'light', label: t('settings.themeLight') },
                  { value: 'dark', label: t('settings.themeDark') },
                  { value: 'system', label: t('settings.themeSystem') },
                ]}
              />
            </Row>
            <Row title={t('settings.fontSize')} hint={t('settings.fontSizeHint')}>
              <Segmented<FontSize>
                label={t('settings.fontSize')}
                value={settings.fontSize}
                onChange={(fontSize) => updateSettings({ fontSize })}
                options={[
                  { value: 'sm', label: t('settings.fontSm') },
                  { value: 'md', label: t('settings.fontMd') },
                  { value: 'lg', label: t('settings.fontLg') },
                ]}
              />
            </Row>
            <Row
              title={t('settings.sendKey')}
              hint={t(settings.sendKey === 'enter' ? 'settings.sendKeyHintEnter' : 'settings.sendKeyHintMod')}
            >
              <Segmented<SendKey>
                label={t('settings.sendKey')}
                value={settings.sendKey}
                onChange={(sendKey) => updateSettings({ sendKey })}
                options={[
                  { value: 'enter', label: 'Enter' },
                  { value: 'mod-enter', label: `${modKey}Enter` },
                ]}
              />
            </Row>
          </section>

          <section>
            <h3 className="settings-h">{t('settings.instructions')}</h3>
            <p className="mb-2 text-[12px] leading-[1.6] text-muted">{t('settings.instructionsHint')}</p>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value.slice(0, MAX_INSTRUCTIONS))}
              onBlur={commitInstructions}
              rows={4}
              placeholder={t('settings.instructionsPlaceholder')}
              className="settings-textarea"
              aria-label={t('settings.instructionsAria')}
            />
            <div className="mt-1 flex items-center justify-between text-[11px] text-faint">
              <span>{t('settings.instructionsSavedHint')}</span>
              <span>
                {instructions.length} / {MAX_INSTRUCTIONS}
              </span>
            </div>
          </section>

          <section>
            <h3 className="settings-h">{t('settings.data')}</h3>
            <p className="mb-2 text-[12px] leading-[1.6] text-muted">{t('settings.dataHint')}</p>
            <div className="storage-meter">
              <HardDrives size={16} weight="bold" className="shrink-0 text-muted" />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] text-ink">
                  {t('settings.storageUsage', {
                    n: saved.length,
                    used: formatBytes(info?.usage ?? null),
                  })}
                  {info?.quota ? (
                    <span className="text-muted">{t('settings.storageQuota', { quota: formatBytes(info.quota) })}</span>
                  ) : null}
                </div>
                {info?.usage != null && info.quota ? (
                  <div className="storage-meter__bar" aria-hidden="true">
                    <span style={{ width: `${Math.max(1, Math.min(100, (info.usage / info.quota) * 100))}%` }} />
                  </div>
                ) : null}
                <div className="mt-1 text-[12px] text-muted">
                  {info?.persisted
                    ? t('settings.persistOn')
                    : info?.persisted === false
                      ? t('settings.persistOff')
                      : t('settings.persistUnknown')}
                </div>
              </div>
              {info?.persisted === false && (
                <button type="button" className="btn btn-ghost h-8 shrink-0 px-2.5 text-[12.5px]" onClick={() => void onPersist()}>
                  {t('settings.requestPersist')}
                </button>
              )}
            </div>

            <Row title={t('settings.exportReasoning')} hint={t('settings.exportReasoningHint')}>
              <button
                type="button"
                role="switch"
                aria-checked={settings.exportReasoning}
                className={settings.exportReasoning ? 'switch is-on' : 'switch'}
                onClick={() => updateSettings({ exportReasoning: !settings.exportReasoning })}
              >
                <span />
              </button>
            </Row>

            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn btn-ghost settings-btn" onClick={() => void onExport()}>
                <DownloadSimple size={14} weight="bold" />
                {t('settings.exportAll')}
              </button>
              <button type="button" className="btn btn-ghost settings-btn" onClick={() => fileRef.current?.click()}>
                <UploadSimple size={14} weight="bold" />
                {t('settings.import')}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  void onImport(e.target.files)
                  e.target.value = ''
                }}
              />
              <button
                type="button"
                className={confirmClear ? 'btn settings-btn settings-btn--danger is-armed' : 'btn btn-ghost settings-btn settings-btn--danger'}
                onClick={() => void onClear()}
              >
                <Trash size={14} weight="bold" />
                {t(confirmClear ? 'settings.clearConfirm' : 'settings.clearAll')}
              </button>
            </div>
          </section>

          <section>
            <h3 className="settings-h">{t('settings.shortcuts')}</h3>
            <dl className="shortcut-list">
              {SHORTCUTS.map((s) => (
                <div key={s.keys}>
                  <dt>{t(s.what)}</dt>
                  <dd>
                    <kbd className="kbd">{s.keys}</kbd>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </div>,
    document.body,
  )
}
