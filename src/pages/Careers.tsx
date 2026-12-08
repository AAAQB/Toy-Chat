import { Link } from 'react-router-dom'

import { GlassButton } from '@/components/liquid-glass'
import { CAREERS } from '@/data/careers'
import { useI18n } from '@/i18n'

export default function Careers() {
  const { t } = useI18n()

  return (
    <main className="relative mx-auto w-full max-w-6xl page-content px-4 pb-14 sm:px-6">
      <header className="pt-10 pb-7 text-center sm:pt-14">
        <h1 className="font-display text-[clamp(2rem,5vw,3.2rem)] font-extrabold text-balance text-ink">{t('careers.title')}</h1>
        <p className="mx-auto mt-2 max-w-md text-base text-ink/60">{t('careers.subtitle')}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CAREERS.map((career) => (
          <Link
            key={career.id}
            to={`/career/${career.id}`}
            className="group block rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-sky focus-visible:ring-offset-2"
          >
            <article className="content-panel h-full overflow-hidden transition-transform duration-300 group-hover:-translate-y-1.5">
              <div
                className="relative flex h-44 items-end justify-center overflow-hidden rounded-t-[26px]"
                style={{ background: career.tile }}
              >
                <span
                  aria-hidden
                  className="absolute -top-10 -right-6 size-28 rounded-full opacity-70 blur-2xl transition-transform duration-500 group-hover:scale-125"
                  style={{ background: career.accent }}
                />
                <img
                  src={career.img}
                  loading="lazy" decoding="async"
                  alt={t(`career.${career.id}`)}
                  className="relative h-40 w-auto translate-y-2 object-contain drop-shadow-[0_12px_16px_rgb(26_26_46/0.18)] transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>

              <div className="flex flex-col gap-1.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl leading-tight font-extrabold text-ink">{t(`career.${career.id}`)}</h2>
                  <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-items-center rounded-full text-base"
                    style={{ background: `${career.accent}22` }}
                  >
                    {career.emoji}
                  </span>
                </div>
                <p className="text-[13px] leading-snug text-ink/65">{t(`desc.${career.id}`)}</p>
                <span className="mt-1.5 w-fit rounded-full border border-ink/10 bg-white/60 px-2.5 py-1 text-[11px] font-bold tracking-wide text-ink/70 uppercase">
                  {t(career.tagKey)}
                </span>
              </div>
            </article>
          </Link>
        ))}
      </div>

      <section className="content-panel mx-auto mt-8 flex max-w-2xl flex-col items-center gap-3 px-6 py-6 text-center">
        <p className="text-[15px] leading-relaxed font-semibold text-ink/70">{t('careers.cta')}</p>
        <GlassButton asChild size="lg" material="tinted" className="bg-brand text-white">
          <Link to="/ar">{t('careers.cta_btn')}</Link>
        </GlassButton>
      </section>

      <footer className="mt-12 text-center text-[13px] font-semibold text-ink/40">{t('footer')}</footer>
    </main>
  )
}
