import { ArrowDown } from '@phosphor-icons/react'
import { useT } from './useT'

interface Props {
  visible: boolean
  unread: number
  onClick: () => void
}

export function ScrollToBottom({ visible, unread, onClick }: Props): React.ReactElement | null {
  // hook 得在提前 return 之前调 —— 否则可见性一变，hooks 数量就变了
  const t = useT()
  if (!visible) return null
  return (
    <button type="button" onClick={onClick} className="fab" aria-label={t('msg.scrollBottom')}>
      <ArrowDown size={14} weight="bold" />
      {unread > 0 && <span className="font-mono text-[11px] text-muted">+{unread}</span>}
    </button>
  )
}
