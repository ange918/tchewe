import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

type Tone = 'brand' | 'matcha' | 'ube' | 'ink' | 'neutral' | 'success' | 'warning' | 'danger' | 'outline'

const tones: Record<Tone, string> = {
  brand: 'bg-brand-600 text-white ring-brand-600',
  matcha: 'bg-matcha-300 text-ink-900 ring-matcha-300',
  ube: 'bg-brand-100 text-ink-900 ring-brand-100',
  ink: 'bg-ink-900 text-white ring-ink-900',
  neutral: 'bg-ink-100 text-ink-700 ring-ink-200',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200',
  danger: 'bg-rose-50 text-rose-700 ring-rose-200',
  outline: 'bg-white text-ink-800 ring-ink-200',
}

export function Badge({
  tone = 'brand',
  className,
  children,
}: {
  tone?: Tone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap shrink-0 ring-1 ring-inset',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
