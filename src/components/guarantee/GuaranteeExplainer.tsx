import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { InstitutionIcon, ShieldIcon, UploadIcon, WalletIcon } from '../ui/icons'
import { GUARANTEE_FAQ, GUARANTEE_REMINDER, GUARANTEE_STEPS } from '../../lib/guarantee'
import { SectionKicker, WavyAccent } from '../ui/WavyAccent'
import { cn } from '../../lib/utils'

const ICONS = [InstitutionIcon, WalletIcon, UploadIcon] as const

/**
 * Présentation claire des 5 conditions pour obtenir le financement :
 * majorité, résidence UE, compte rendu mensuel, 15 % après 2 ans, frais de dépôt 120 €.
 */
export function GuaranteeExplainer({
  amountLabel,
  heading,
  compact = false,
  className,
}: {
  amountLabel?: string
  heading?: string
  compact?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const reduced = useReducedMotion()

  return (
    <section
      className={cn(
        'overflow-hidden rounded-3xl bg-brand-100 text-ink-900',
        compact ? 'p-5 sm:p-7' : 'p-6 sm:p-10',
        className,
      )}
      aria-label="Conditions de financement et frais de dépôt"
    >
      <div className="space-y-6">
        <div>
          <SectionKicker index="04" label="Conditions du financement" />
          {heading && (
            <h2 className="mt-5 max-w-xl text-3xl leading-[1.05] text-ink-900 sm:text-4xl">
              Des règles <WavyAccent>claires et transparentes</WavyAccent>.
            </h2>
          )}
          <p className={cn('max-w-2xl text-base leading-relaxed text-ink-800', heading ? 'mt-4' : 'mt-3')}>
            Frais de dépôt fixés à{' '}
            <strong className="font-extrabold text-ink-900">{amountLabel ?? '120 €'}</strong>,
            résidence dans l’espace UE, majorité requise, compte rendu mensuel et solidarité de
            15 % vers nos organisations sociales après 2 ans. {GUARANTEE_REMINDER}
          </p>
        </div>

        <ol className="grid gap-3.5 sm:grid-cols-3">
          {GUARANTEE_STEPS.map((step, index) => {
            const Icon = ICONS[index] ?? ShieldIcon
            const isMatcha = index === 2
            return (
              <li
                key={step.title}
                className={cn(
                  'rounded-3xl p-5',
                  isMatcha ? 'bg-matcha-300 text-ink-900' : 'bg-white text-ink-900',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink-900 text-matcha-300">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="font-mono text-sm font-bold text-ink-600 tabular-nums">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-extrabold text-ink-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{step.text}</p>
              </li>
            )
          })}
        </ol>

        <div className="rounded-3xl bg-white">
          <button
            type="button"
            className="flex w-full items-center justify-between gap-4 rounded-3xl px-5 py-4 text-left transition duration-200 active:scale-[0.99]"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="text-base font-bold text-ink-900">{GUARANTEE_FAQ.question}</span>
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition duration-200',
                open ? 'bg-ink-900 text-matcha-300' : 'bg-ink-100 text-ink-800',
              )}
              aria-hidden
            >
              {open ? '–' : '+'}
            </span>
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                animate={reduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={reduced ? { duration: 0.15 } : { type: 'spring', stiffness: 320, damping: 28 }}
                className="overflow-hidden"
              >
                <p className="px-5 pb-5 text-base leading-relaxed text-ink-700">{GUARANTEE_FAQ.answer}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
