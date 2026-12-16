import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { CareerPicker } from '@/components/CareerPicker'
import { ChatBox } from '@/components/ChatBox'
import { sweepPage } from '@/components/liquid-glass/glass-sweep'
import { flushSync } from 'react-dom'
import { GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassCard } from '@/components/liquid-glass'
import { CAREERS, getCareer, type Career } from '@/data/careers'
import { useI18n } from '@/i18n'
import { initAudio, initParticles } from '@/lib/effects'
import { useChat } from '@/lib/useChat'

const scriptLoads = new Map<string, Promise<void>>()
const AFRAME_SRC = 'https://aframe.io/releases/1.4.0/aframe.min.js'
const MINDAR_SRC = 'https://cdn.jsdelivr.net/npm/mind-ar@1.2.2/dist/mindar-image-aframe.prod.js'

const TARGETS = CAREERS.map(
  (career) => `
      <a-entity mindar-image-target="targetIndex: ${career.targetIndex}" id="ar-target-${career.targetIndex}">
        <a-image src="${career.img}"
          position="0 0.5 0" width="1" height="1.5"
          animation__bob="property: position; from: 0 0.5 0; to: 0 0.65 0; dur: ${1800 + career.targetIndex * 150}; dir: alternate; loop: true; easing: easeInOutSine"
          animation__scale="property: scale; from: 0 0 0; to: 1 1 1; dur: 500; easing: easeOutBack">
        </a-image>
        <a-circle position="0 0.01 0" rotation="-90 0 0"
          radius="0.4" color="#000000" opacity="0.2"
          scale="1 0.6 1"
          animation__shadow="property: scale; from: 0 0 0; to: 1 0.6 1; dur: 500; easing: easeOutBack">
        </a-circle>
      </a-entity>`,
).join('')

const SCENE_HTML = `
    <a-scene
      mindar-image="imageTargetSrc: /assets/targets.mind; filterMinCF: 0.001; filterBeta: 0.01; warmupTolerance: 5; missTolerance: 999999"
      embedded
      vr-mode-ui="enabled: false"
      renderer="colorManagement: true"
      device-orientation-permission-ui="enabled: false"
    >${TARGETS}
      <a-camera position="0 0 0"></a-camera>
    </a-scene>`

function loadScript(src: string) {
  const pending = scriptLoads.get(src)
  if (pending) return pending
  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => { script.remove(); scriptLoads.delete(src); reject(new Error(`Could not load ${src}`)) }
    document.head.appendChild(script)
  })
  scriptLoads.set(src, promise)
  return promise
}

export default function ArScanner() {
  const { t } = useI18n()
  const [params] = useSearchParams()
  const chatOnly = params.get('mode') === 'chat'
  const initialHero = chatOnly ? getCareer(params.get('hero') ?? undefined) ?? null : null
  const [pickerOpen, setPickerOpen] = useState(chatOnly && !initialHero)
  const [career, setCareer] = useState<Career | null>(initialHero)
  const [expanded, setExpanded] = useState(!!initialHero)
  const [arState, setArState] = useState<'loading' | 'ready' | 'failed'>('loading')

  const sceneHost = useRef<HTMLDivElement>(null)
  const chat = useChat(career, t)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    document.title = 'Scan your toy — Brighten'
    const stopParticles = initParticles()
    initAudio()

    return () => {
      document.body.style.overflow = ''
      document.title = 'Brighten — For Bright Futures'
      stopParticles()
    }
  }, [t])

  useEffect(() => {
    if (chatOnly) return
    let cancelled = false
    const timeout = window.setTimeout(() => { if (!cancelled) setArState(state => state === 'loading' ? 'failed' : state) }, 15000)
    let observer: MutationObserver | undefined

    const host = sceneHost.current
    const attach = (scene: Element) => {
      if (cancelled) return
      for (const hero of CAREERS) {
        const target = scene.querySelector(`#ar-target-${hero.targetIndex}`)
        target?.addEventListener('targetFound', () => {
          if (!cancelled) setCareer(current => current ?? hero)
        })
      }

      // MindAR shows its "device not supported / camera failed" overlay instead of scanning.
      const compat = document.querySelector('.mindar-ui-compatibility')
      if (compat) {
        const check = () => {
          if (!compat.classList.contains('hidden') && !cancelled) setArState('failed')
        }
        check()
        observer = new MutationObserver(check)
        observer.observe(compat, { attributes: true, attributeFilter: ['class'] })
      }

      scene.addEventListener('arReady', () => { if (!cancelled) setArState('ready') }, { once: true })
      scene.addEventListener('arError', () => { if (!cancelled) setArState('failed') }, { once: true })
    }

    const start = async () => {
      try {
        await loadScript(AFRAME_SRC)
        await loadScript(MINDAR_SRC)
        if (cancelled || !sceneHost.current) return

        sceneHost.current.innerHTML = SCENE_HTML
        const scene = sceneHost.current.querySelector('a-scene')
        if (!scene) throw new Error('a-scene missing')

        scene.addEventListener('loaded', () => attach(scene), { once: true })

      } catch (error) {
        console.error('AR failed to start:', error)
        if (!cancelled) setArState('failed')
      }
    }

    void start()

    return () => {
      cancelled = true
      window.clearTimeout(timeout)
      observer?.disconnect()

      const scene = host?.querySelector('a-scene') as
        | (HTMLElement & { systems?: Record<string, { stop?: () => void } | undefined> })
        | null
      try {
        scene?.systems?.['mindar-image-system']?.stop?.()
      } catch {
        // MindAR already tore itself down.
      }
      if (host) host.innerHTML = ''
    }
  }, [chatOnly])

  useEffect(() => {
    if (!career) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (expanded && !chatOnly) setExpanded(false)
      else closeChat()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [career, expanded, chatOnly])

  const closeChat = () => {
    chat.reset()
    setExpanded(false)
    setCareer(null)
  }

  const pickCareer = (hero: Career) => {
    const change = () => flushSync(() => { setCareer(hero); setExpanded(true) })
    // Switch immediately if WebGL is unavailable or the user prefers reduced motion.
    if (!sweepPage({ at: { x: window.innerWidth / 2, y: window.innerHeight / 2 }, from: 'center', work: Promise.resolve(), change })) change()
  }

  return (
    <div className={`fixed inset-0 overflow-hidden ${chatOnly ? 'chat-world text-ink' : 'bg-black text-white'}`}>
      {!chatOnly && <div ref={sceneHost} className="absolute inset-0 z-0 [&_a-scene]:h-full [&_a-scene]:w-full [&_video]:object-cover" />}

      <div className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 p-2.5 pt-[max(0.625rem,env(safe-area-inset-top))]">
        <GlassButton asChild size="md" tint={0.35}>
          <Link to="/">{t('nav.home_arrow')}</Link>
        </GlassButton>

        <img src="/assets/Brighten-logo.png" alt="Brighten" className="hidden h-8 w-auto sm:block drop-shadow-[0_2px_8px_rgb(0_0_0/0.6)]" />

        <GlassButtonGroup material="clear" tint={0.35} size="md" aria-label={t('nav.navigation')}>
          <GlassButtonGroupItem onClick={() => setPickerOpen(true)}>
            {t('ar.test_btn')}
          </GlassButtonGroupItem>
          <GlassButtonGroupItem asChild><Link to="/careers">{t('nav.careers')}</Link></GlassButtonGroupItem>
        </GlassButtonGroup>
      </div>

      {!chatOnly && !career && arState !== 'failed' && (
        <div className="pointer-events-none fixed top-[4.6rem] left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/20 bg-black/55 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white backdrop-blur">
          {arState === 'loading' ? '…' : t('ar.hint')}
        </div>
      )}

      {!chatOnly && arState === 'failed' && !career && (
        <div className="fixed inset-0 z-20 grid place-items-center px-6">
          <GlassCard tint={0.35} blur={3} className="w-full max-w-sm p-6 text-center">
            <p className="text-3xl">📷</p>
            <h2 className="mt-2 font-display text-xl font-extrabold text-white">{t('ar.camera_unavailable')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              {t('ar.camera_help')}
            </p>
            <div className="mt-5 flex flex-col items-center gap-2">
              <GlassButton material="tinted" className="bg-brand text-white" onClick={() => setPickerOpen(true)} icon={<span aria-hidden>💬</span>}>
                {t('ar.test_btn').replace('💬 ', '')}
              </GlassButton>
              <GlassButton asChild size="sm">
                <Link to="/careers">{t('nav.careers')}</Link>
              </GlassButton>
            </div>
          </GlassCard>
        </div>
      )}

      {chatOnly && !career && !pickerOpen && <main className="absolute inset-0 grid place-items-center px-6"><GlassCard tint={0.4} blur={2} className="max-w-sm p-7 text-center"><h1 className="font-display text-2xl font-extrabold">{t('ar.choose_hero')}</h1><div className="mt-4 flex flex-wrap justify-center gap-2"><GlassButton onClick={() => setPickerOpen(true)} size="lg" material="tinted" className="bg-brand text-white">{t('ar.test_btn')}</GlassButton><GlassButton asChild size="lg" tint={0.3}><Link to="/ar">{t('nav.scan')}</Link></GlassButton></div></GlassCard></main>}
      {career && (
        <div
          className={
            expanded
              ? 'fixed inset-0 z-40'
              : 'fixed inset-x-0 bottom-0 z-30 h-[54dvh] pb-[env(safe-area-inset-bottom)]'
          }
        >
          <section className={`chat-surface relative h-full overflow-hidden ${expanded ? '' : 'rounded-t-[32px]'}`} style={{backgroundColor: career.tile}}>
            <img aria-hidden alt="" src={career.img} className="chat-watermark pointer-events-none absolute" />
            <div className="relative h-full">
            <ChatBox
              career={career}
              chat={chat}
              variant={expanded ? 'full' : 'sheet'}
              onClose={closeChat}
              onExpand={() => setExpanded(true)}
              onCollapse={chatOnly ? undefined : () => setExpanded(false)}
            />
            </div>
          </section>
        </div>
      )}

      <CareerPicker open={pickerOpen} onOpenChange={setPickerOpen} onPick={pickCareer} />

    </div>
  )
}
