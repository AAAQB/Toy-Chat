import { useEffect } from 'react'
import { Link, Outlet, Route, Routes, useLocation } from 'react-router-dom'

import { Backdrop } from '@/components/Backdrop'
import { SiteNav } from '@/components/SiteNav'
import { GlassCard } from '@/components/liquid-glass'
import { useI18n } from '@/i18n'
import ArScanner from '@/pages/ArScanner'
import CareerDetail from '@/pages/CareerDetail'
import Careers from '@/pages/Careers'
import Home from '@/pages/Home'

function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  return (
    <div className="relative flex min-h-dvh flex-col">
      <Backdrop />
      <SiteNav />
      <Outlet />
    </div>
  )
}

function NotFound() {
  const { t } = useI18n()
  return (
    <main className="mx-auto grid w-full max-w-lg place-items-center px-4 pt-24">
      <GlassCard className="w-full p-8 text-center">
        <p className="font-display text-5xl font-extrabold text-coral">404</p>
        <p className="mt-2 text-ink/60">This page went exploring without us.</p>
        <Link
          to="/"
          className="mt-5 inline-block rounded-full border border-ink/10 bg-white/70 px-5 py-2 text-sm font-bold text-ink transition hover:bg-white"
        >
          {t('nav.home')}
        </Link>
      </GlassCard>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="careers" element={<Careers />} />
        <Route path="career/:id" element={<CareerDetail />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="ar" element={<ArScanner />} />
    </Routes>
  )
}
