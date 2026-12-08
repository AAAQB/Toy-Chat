import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionList,
  GlassAccordionTrigger,
} from '@/components/liquid-glass/glass-accordion'
import { GlassButton, GlassCard, GlassSlideToConfirm } from '@/components/liquid-glass'
import { CAREER_ICONS, getCareer } from '@/data/careers'
import { useI18n } from '@/i18n'

export default function CareerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t, locale } = useI18n()
  const career = getCareer(id)

  useEffect(() => {
    if (career) document.title = `${t(`career.${career.id}`)} — Brighten`
    return () => {
      document.title = 'Brighten — For Bright Futures'
    }
  }, [career, t])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [locale])

  if (!career) {
    return (
      <main className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 pt-20 text-center">
        <GlassCard className="p-8">
          <h1 className="font-display text-2xl font-extrabold">404</h1>
          <p className="mt-2 text-ink/60">That hero does not exist.</p>
          <div className="mt-5 flex justify-center">
            <GlassButton asChild material="tinted" className="bg-sun text-ink">
              <Link to="/careers">{t('nav.careers')}</Link>
            </GlassButton>
          </div>
        </GlassCard>
      </main>
    )
  }

  const name = t(`career.${career.id}`)
  const icons = CAREER_ICONS[career.id]
  const doesHeading = t('career.does', { name }).replace(/\ba(?= [AEIOUaeiou])/, 'an')

  return (
    <main className="relative mx-auto w-full max-w-4xl page-content px-4 pb-16 sm:px-6">
      <div className="flex items-center justify-between gap-3 pt-6">
        <GlassButton asChild size="sm">
          <Link to="/careers">{t('nav.careers_arrow')}</Link>
        </GlassButton>
        <GlassButton asChild size="sm" material="tinted" className="bg-brand text-white">
          <Link to="/ar">{t('nav.scan')}</Link>
        </GlassButton>
      </div>

      <section className="content-panel mt-4 overflow-hidden p-4 sm:p-6">
        <div className="grid items-center gap-5 md:grid-cols-[minmax(0,15rem)_1fr]">
          <div
            className="relative flex h-56 items-end justify-center overflow-hidden rounded-3xl md:h-64"
            style={{ background: career.tile }}
          >
            <span
              aria-hidden
              className="absolute -top-12 -left-8 size-40 rounded-full opacity-60 blur-2xl"
              style={{ background: career.accent }}
            />
            <img
              src={career.img}
              alt={name}
              className="relative h-52 w-auto translate-y-2 object-contain drop-shadow-[0_16px_22px_rgb(26_26_46/0.22)] md:h-60"
            />
          </div>

          <div className="min-w-0">
            <span className="inline-block rounded-full border border-ink/10 bg-white/70 px-3 py-1 text-[11px] font-bold tracking-wide text-ink/70 uppercase">
              {t(career.tagKey)}
            </span>
            <h1 className="mt-2 font-display text-[clamp(2rem,5vw,2.9rem)] leading-none font-extrabold text-ink">{name}</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink/70">{t(`intro.${career.id}`)}</p>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-center font-display text-2xl font-extrabold text-ink sm:text-3xl">{doesHeading}</h2>

        <GlassAccordion className="mt-5">
          <GlassAccordionList className="w-full">
            {icons.map((icon, index) => (
              <GlassAccordionItem key={icon} value={String(index)} className="w-full sm:w-auto">
                <GlassAccordionTrigger>
                  <span className="flex items-center gap-2.5 font-display text-base font-bold text-ink">
                    <span aria-hidden className="text-xl">
                      {icon}
                    </span>
                    {t(`does.do_title.${career.id}.${index}`)}
                  </span>
                </GlassAccordionTrigger>
                <GlassAccordionContent>
                  <p className="mb-1 flex items-center gap-2 font-display text-base font-bold text-ink">
                    <span aria-hidden>{icon}</span>
                    {t(`does.do_title.${career.id}.${index}`)}
                  </p>
                  <p className="text-[15px] leading-relaxed text-ink/70">{t(`does.do_desc.${career.id}.${index}`)}</p>
                </GlassAccordionContent>
              </GlassAccordionItem>
            ))}
          </GlassAccordionList>
        </GlassAccordion>
      </section>

      <section className="mt-10">
        <h2 className="text-center font-display text-2xl font-extrabold text-ink sm:text-3xl">{t('career.facts')}</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <article key={index} className="content-panel p-4">
              <p className="text-[14px] leading-relaxed font-semibold text-ink/75">{t(`fact.${career.id}.${index}`)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="content-panel mt-10 flex flex-col items-center gap-4 px-6 py-7 text-center">
        <p className="max-w-md text-[15px] leading-relaxed font-semibold text-ink/70">{t('career.cta', { name })}</p>
        <GlassSlideToConfirm
          className="w-full max-w-sm"
          size="lg"
          shimmer
          fillClassName="bg-brand text-white"
          onConfirm={() => navigate('/ar')}
        >
          {t('career.cta_btn')}
        </GlassSlideToConfirm>
        <GlassButton asChild size="lg" tint={0.3}><Link to={`/ar?mode=chat&hero=${career.id}`}>{t('hero.chat')}</Link></GlassButton>
      </section>

      <footer className="mt-12 text-center text-[13px] font-semibold text-ink/40">{t('footer')}</footer>
    </main>
  )
}
