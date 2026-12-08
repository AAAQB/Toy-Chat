import { Link } from 'react-router-dom'
import { GlassButton, GlassCard } from '@/components/liquid-glass'
import { CAREERS } from '@/data/careers'
import { stripTags, useI18n } from '@/i18n'

const STEPS = [
  { title:'step1.title',desc:'step1.desc',color:'bg-sun' },
  { title:'step2.title',desc:'step2.desc',color:'bg-teal' },
  { title:'step3.title',desc:'step3.desc',color:'bg-coral' },
  { title:'step4.title',desc:'step4.desc',color:'bg-grape' },
] as const
export default function Home() {
  const {t}=useI18n()
  const [first,second]=t('hero.title').split('<br>')
  return <main className="page-content mx-auto w-full max-w-6xl px-4 sm:px-6">
    <section className="hero-grid grid items-center gap-6 pt-8 sm:pt-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
      <div className="hero-copy text-center lg:text-left">
        <span className="inline-flex rounded-full border border-ink/10 bg-white/55 px-3.5 py-1.5 text-xs font-extrabold text-ink/75">{t('hero.badge')}</span>
        <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,4.6rem)] leading-[1.03] font-extrabold tracking-tight text-balance text-ink">{stripTags(first)}<br/><span className="text-brand">{stripTags(second??'')}</span></h1>
        <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-ink/70 sm:text-lg lg:mx-0">{t('hero.subtitle')}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2 lg:justify-start">
          <GlassButton asChild size="lg" material="tinted" className="bg-brand text-white"><Link to="/ar">{t('hero.cta')}</Link></GlassButton>
          <GlassButton asChild size="lg" tint={0.28}><Link to="/ar?mode=chat">{t('hero.chat')}</Link></GlassButton>
        </div>
      </div>
      <div className="hero-art relative isolate overflow-hidden rounded-[36px]">
        <div className="hero-ring ring-one" aria-hidden/><div className="hero-ring ring-two" aria-hidden/>
        <div className="hero-spark spark-one" aria-hidden>✦</div><div className="hero-spark spark-two" aria-hidden>✧</div>
        <img src="/assets/characters/char-teacher.webp" alt="" aria-hidden className="hero-character character-left" fetchPriority="high"/>
        <img src="/assets/characters/char-astronaut.webp" alt="" aria-hidden className="hero-character character-right" fetchPriority="high"/>
        <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2 sm:inset-x-6 sm:bottom-6">
          <GlassCard tint={0.18} blur={1} optics={{borderAlpha:0.18,dark:{tintColor:'#ffffff',tint:0.18}}} className="flex min-w-0 items-center rounded-[24px] px-4 py-3.5">
            <div className="min-w-0 pl-2 font-display text-sm font-extrabold text-ink sm:text-lg">{t('section.heroes')}</div>
          </GlassCard>
          <GlassButton asChild size="lg" tint={0.28} className="!px-4"><Link to="/careers">{t('nav.careers')} →</Link></GlassButton>
        </div>
      </div>
    </section>
    <section className="mt-12 sm:mt-16"><h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">{t('section.how')}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{STEPS.map((s,i)=><article key={s.title} className="content-panel flex items-start gap-3 p-4 lg:flex-col lg:p-5"><span className={`grid size-11 shrink-0 place-items-center rounded-2xl font-display text-xl font-extrabold text-ink ${s.color}`}>{i+1}</span><div><h3 className="font-display text-base font-bold text-ink">{t(s.title)}</h3><p className="mt-1 text-[13px] leading-snug text-ink/70">{t(s.desc)}</p></div></article>)}</div>
    </section>
    <section className="mt-12 sm:mt-16"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">{t('section.heroes')}</h2><GlassButton asChild size="md" tint={0.32}><Link to="/careers">{t('btn.explore')}</Link></GlassButton></div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{CAREERS.map(career=><Link key={career.id} to={`/career/${career.id}`} className="hero-mini group relative flex min-w-0 flex-col items-center overflow-hidden rounded-[24px] p-3 text-center outline-none focus-visible:ring-2 focus-visible:ring-sky" style={{backgroundColor:career.tile}}><span aria-hidden className="mini-orb" style={{backgroundColor:career.accent}}/><img src={career.img} alt="" loading="lazy" decoding="async" className="relative h-28 w-full object-contain transition-transform group-hover:scale-105 sm:h-32"/><span className="relative mt-2 text-sm font-extrabold text-ink">{t(`career.mini.${career.id}`)}</span></Link>)}</div>
    </section>
    <footer className="mt-12 pb-6 text-center text-xs font-semibold text-ink/60">{t('footer')}</footer>
  </main>
}
