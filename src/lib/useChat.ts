import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import type { Career } from '@/data/careers'
import type { Translate } from '@/i18n'
import { streamCompletion, systemPromptFor, type ChatMessage } from './chat'
import { EFFECTS_CONFIG, playMessageSentSound, playTypingSound, resumeAudio } from './effects'

export type UIMessage = {
  id: number
  role: 'user' | 'assistant'
  content: string
  time?: string
  typing?: boolean
}

function formatTime() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

/** One conversation with one hero: a welcome that types itself in, streamed answers, canned fallbacks. */
export function useChat(career: Career | null, t: Translate) {
  const [messages, setMessages] = useState<UIMessage[]>([])
  const [busy, setBusy] = useState(false)
  const [thinking, setThinking] = useState(false)

  const history = useRef<ChatMessage[]>([])
  const abort = useRef<AbortController | null>(null)
  const timer = useRef<number | null>(null)
  const queue = useRef('')
  const done = useRef(false)
  const activeId = useRef<number | null>(null)
  const full = useRef('')
  const tickCount = useRef(0)
  const nextId = useRef(1)
  const mounted = useRef(true)

  const stopTimer = useCallback(() => {
    if (timer.current !== null) {
      window.clearInterval(timer.current)
      timer.current = null
    }
  }, [])

  const tick = useCallback(() => {
    const id = activeId.current
    if (!mounted.current || id === null) return

    const pending = queue.current
    if (pending.length > 0) {
      const take = pending.slice(0, EFFECTS_CONFIG.streamChunkSize)
      queue.current = pending.slice(take.length)
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content: m.content + take } : m)))
      tickCount.current += 1
      if (tickCount.current % 3 === 0) playTypingSound()
      return
    }

    if (done.current) {
      stopTimer()
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, typing: false, time: formatTime() } : m)))
      activeId.current = null
      setBusy(false)
    }
  }, [stopTimer])

  const startReveal = useCallback(() => {
    if (timer.current === null) timer.current = window.setInterval(tick, EFFECTS_CONFIG.typingSpeed)
  }, [tick])

  const pushMessage = useCallback((message: Omit<UIMessage, 'id'>) => {
    const id = nextId.current++
    setMessages((prev) => [...prev, { ...message, id }])
    return id
  }, [])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      stopTimer()
      abort.current?.abort()
    }
  }, [stopTimer])

  // A new hero or a new language starts the conversation over, as the original page did.
  useEffect(() => {
    abort.current?.abort()
    abort.current = null
    stopTimer()
    queue.current = ''
    full.current = ''
    activeId.current = null
    setBusy(false)
    setThinking(false)

    if (!career) {
      history.current = []
      setMessages([])
      return
    }

    const name = t(`career.${career.id}`)
    const welcome = t('chat.welcome', { name }).replace(/\ba(?= [AEIOUaeiou])/, 'an')

    history.current = [
      { role: 'system', content: systemPromptFor(career.id, name) },
      { role: 'assistant', content: welcome },
    ]

    const id = nextId.current++
    setMessages([{ id, role: 'assistant', content: '', typing: true }])
    activeId.current = id
    done.current = true
    setBusy(true)
    queue.current = welcome
    startReveal()
  }, [career, t, startReveal, stopTimer])

  const presets = useMemo(() => {
    if (!career) return []
    const own = [0, 1, 2].map((i) => t(`preset.${career.id}.${i}`)).filter((text) => !text.startsWith('preset.'))
    if (own.length > 0) return own
    return [0, 1, 2].map((i) => t(`preset.default.${i}`)).filter((text) => !text.startsWith('preset.'))
  }, [career, t])

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim()
      if (!career || !text || busy) return

      playMessageSentSound()
      void resumeAudio()

      pushMessage({ role: 'user', content: text, time: formatTime() })
      history.current.push({ role: 'user', content: text })

      const id = pushMessage({ role: 'assistant', content: '', typing: true })
      activeId.current = id
      full.current = ''
      queue.current = ''
      done.current = false
      tickCount.current = 0
      setBusy(true)
      setThinking(true)
      startReveal()

      const controller = new AbortController()
      abort.current = controller

      try {
        const reply = await streamCompletion(history.current, {
          signal: controller.signal,
          careerId: career.id,
          locale: document.documentElement.lang,
          onDelta: (delta) => {
            full.current += delta
            queue.current += delta
            setThinking(false)
          },
        })

        if (controller.signal.aborted) return
        if (!reply.trim()) throw new Error('Empty response')
        history.current.push({ role: 'assistant', content: full.current || reply })
        if (history.current.length > 21) history.current = [history.current[0], ...history.current.slice(-20)]
        done.current = true
      } catch (error) {
        if (controller.signal.aborted) return

        console.error('Chat error:', error)
        const fallback = t('chat.offline')

        setThinking(false)
        queue.current = ''
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content: '' } : m)))
        history.current = history.current.slice(0, -1)
        queue.current = fallback
        done.current = true
      }
    },
    [busy, career, pushMessage, startReveal, t],
  )

  const reset = useCallback(() => {
    abort.current?.abort()
    abort.current = null
    stopTimer()
    queue.current = ''
    full.current = ''
    activeId.current = null
    done.current = true
    setBusy(false)
    setThinking(false)
  }, [stopTimer])

  return { messages, presets, busy, thinking, send, reset }
}

export type ChatState = ReturnType<typeof useChat>
