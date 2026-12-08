import { useEffect, useRef, useState } from 'react'

import { ChatText } from '@/components/ChatText'
import { GlassButton, GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import type { Career } from '@/data/careers'
import { useI18n } from '@/i18n'
import type { ChatState } from '@/lib/useChat'

type Props = {
  career: Career
  chat: ChatState
  variant: 'sheet' | 'full'
  onClose: () => void
  onExpand?: () => void
  onCollapse?: () => void
}

export function ChatBox({ career, chat, variant, onClose, onExpand, onCollapse }: Props) {
  const { t } = useI18n()
  const [draft, setDraft] = useState('')
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = scroller.current
    if (node) node.scrollTo({ top: node.scrollHeight, behavior: 'instant' })
  }, [chat.messages])

  const submit = () => {
    if (chat.busy || !draft.trim()) return
    chat.send(draft)
    setDraft('')
  }

  const name = t(`career.${career.id}`)

  return (
    <div className={variant === 'full' ? 'mx-auto flex h-full w-full max-w-3xl flex-col gap-3 p-4 sm:p-6' : 'flex h-full flex-col gap-2.5 p-3.5 sm:p-4'}>
      <div className="flex items-center gap-3 rounded-[26px] p-2.5">
        <span className="relative shrink-0">
          <img
            src={career.img}
            alt=""
            className="size-11 rounded-full object-cover object-top ring-2 ring-white/80 sm:size-12"
            style={{ backgroundColor: career.tile }}
          />
          <span className="live-dot absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-white bg-grass" />
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-lg leading-tight font-extrabold text-ink">{name}</h2>
          <p className="truncate text-xs font-semibold text-ink/60">{t('chat.ready')}</p>
        </div>

        <GlassButtonGroup size="lg" material="clear" tint={0.38} aria-label={t('chat.close')}>
          {variant === 'sheet' && onExpand && <GlassButtonGroupItem aria-label={t('chat.expand')} onClick={onExpand}>↗</GlassButtonGroupItem>}
          {variant === 'full' && onCollapse && <GlassButtonGroupItem aria-label={t('chat.shrink')} onClick={onCollapse}>↘</GlassButtonGroupItem>}
          <GlassButtonGroupItem aria-label={t('chat.close')} onClick={onClose}>✕</GlassButtonGroupItem>
        </GlassButtonGroup>
      </div>

      <div
        ref={scroller}
        className="thin-scrollbar flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-0.5 py-1"
        aria-live="polite"
      >
        {chat.messages.map((message) => {
          const isUser = message.role === 'user'
          return (
            <div
              key={message.id}
              className={`msg-in max-w-[85%] rounded-[22px] px-4 py-2.5 text-[15px] leading-relaxed ${
                isUser
                  ? 'self-end rounded-br-md border border-white/40 bg-brand text-white shadow-[0_6px_18px_rgb(255_107_107/0.35)]'
                  : 'self-start rounded-bl-md border border-ink/10 bg-white text-ink shadow-[0_4px_14px_rgb(0_0_0/0.08)]'
              }`}
            >
              {message.content ? (
                <>
                  <ChatText text={message.content} />
                  {message.typing && <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-current align-middle" />}
                </>
              ) : (
                <span className="flex items-center gap-1.5 py-1" aria-label="typing">
                  <span className="typing-dot size-2 rounded-full bg-ink/50" />
                  <span className="typing-dot size-2 rounded-full bg-ink/50" style={{ animationDelay: '0.2s' }} />
                  <span className="typing-dot size-2 rounded-full bg-ink/50" style={{ animationDelay: '0.4s' }} />
                </span>
              )}
              {message.time && !isUser && <div className="mt-1 text-[10px] font-semibold text-ink/35">{message.time}</div>}
            </div>
          )
        })}
      </div>

      <div className="no-scrollbar -mx-0.5 flex gap-1.5 overflow-x-auto px-0.5 py-0.5">
        {chat.presets.map((preset) => (
          <button
            key={preset}
            type="button"
            disabled={chat.busy}
            onClick={() => chat.send(preset)}
            className="shrink-0 cursor-pointer rounded-full border border-ink/10 bg-white/80 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-ink/80 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
          >
            {preset}
          </button>
        ))}
      </div>

      <p className="px-2 text-[11px] leading-snug text-ink/65">{t('chat.privacy')}</p>
      <div className="flex items-center gap-2 pb-[env(safe-area-inset-bottom)]">
        <GlassInput
          size={variant === 'full' ? 'lg' : 'md'}
          material="clear"
          tint={0.42} blur={2}
          className="min-w-0 flex-1 !w-auto"
          value={draft}
          onValueChange={(next: string) => setDraft(next)}
          maxLength={1000}
          disabled={chat.busy}
          placeholder={t('chat.placeholder')}
          clearLabel={t('chat.clear')}
          aria-label={t('chat.placeholder')}
          onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
              event.preventDefault()
              submit()
            }
          }}
        />
        <GlassButton
          material="tinted"
          className="bg-brand text-white"
          size={variant === 'full' ? 'lg' : 'md'}
          disabled={chat.busy || !draft.trim()}
          onClick={submit}
          icon={<span aria-hidden>➤</span>}
        >
          {t('chat.send')}
        </GlassButton>
      </div>
    </div>
  )
}
