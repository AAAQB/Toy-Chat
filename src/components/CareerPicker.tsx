import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
import { CAREERS, type Career } from '@/data/careers'
import { useI18n } from '@/i18n'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPick: (career: Career) => void
}

export function CareerPicker({ open, onOpenChange, onPick }: Props) {
  const { t } = useI18n()

  return (
    <GlassDialog open={open} onOpenChange={onOpenChange}>
      <GlassDialogContent
        className="w-[min(27rem,calc(100vw-2rem))] p-5 sm:p-6"
        optics={{ dark: { tintColor: '#FFF8F0', tint: 0.78 } }}
      >
        <GlassDialogTitle className="font-display text-center text-2xl font-extrabold">{t('ar.test_title')}</GlassDialogTitle>
        <GlassDialogDescription className="text-center">{t('ar.test_hint')}</GlassDialogDescription>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {CAREERS.map((career) => (
            <button
              key={career.id}
              type="button"
              onClick={() => {
                onOpenChange(false)
                onPick(career)
              }}
              className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border border-ink/10 bg-white/70 px-2 py-3 text-ink shadow-[0_3px_0_rgb(26_26_46/0.12)] transition hover:-translate-y-0.5 hover:bg-white focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:outline-none active:translate-y-0.5"
            >
              <img src={career.img} alt="" className="h-16 w-full object-contain transition-transform group-hover:scale-105" />
              <span className="text-[13px] leading-tight font-bold text-balance">{t(`career.${career.id}`)}</span>
            </button>
          ))}
        </div>

        <GlassDialogFooter className="mt-4">
          <GlassDialogClose>{t('ar.cancel')}</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
