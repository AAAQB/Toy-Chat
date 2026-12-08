import { Link, useLocation } from 'react-router-dom'
import { GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassTabs } from '@/components/liquid-glass'
import type { Locale } from '@/i18n'
import { useI18n } from '@/i18n'

const LANGUAGES = [{value:'en',label:'EN','aria-label':'English'},{value:'zh',label:'中文','aria-label':'中文'},{value:'ms',label:'BM','aria-label':'Bahasa Melayu'}] as const

export function SiteNav() {
  const { locale, setLocale, t } = useI18n()
  const { pathname } = useLocation()
  return <header className="site-header sticky top-0 z-40 mx-auto w-full max-w-6xl px-4 pt-3 sm:px-6 sm:pt-5">
    <div className="site-header-inner">
      <Link to="/" className="brand-link flex min-w-0 items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sky">
        <img src="/assets/Brighten-logo.png" alt="Brighten" className="h-9 w-auto sm:h-11" />
      </Link>
      <nav className="site-dock flex min-w-0 items-center justify-center gap-2" aria-label={t('nav.navigation')}>
        <GlassButtonGroup material="clear" tint={0.32} size="lg" aria-label={t('nav.navigation')}>
          <GlassButtonGroupItem asChild className="nav-item"><Link to="/" aria-current={pathname === '/' ? 'page' : undefined}>{t('nav.home')}</Link></GlassButtonGroupItem>
          <GlassButtonGroupItem asChild className="nav-item"><Link to="/careers" aria-current={pathname.startsWith('/career') ? 'page' : undefined}>{t('nav.careers')}</Link></GlassButtonGroupItem>
        </GlassButtonGroup>
        <GlassButton asChild size="lg" material="tinted" className="bg-ink text-white !px-4"><Link to="/ar">{t('nav.scan')}</Link></GlassButton>
      </nav>
      <div className="site-language justify-self-end"><GlassTabs aria-label={t('lang.switch')} size="sm" value={locale} onValueChange={(next)=>setLocale(next as Locale)} options={LANGUAGES} highlightClassName="bg-white" /></div>
    </div>
  </header>
}
