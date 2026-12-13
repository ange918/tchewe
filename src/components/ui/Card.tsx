import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

type CardTone = 'white' | 'ink' | 'matcha' | 'ube' | 'deepUbe'

const TONE_CLASSES: Record<CardTone, string> = {
  white: 'bg-white border border-ink-200/70 text-ink-900',
  ink: 'bg-ink-900 border border-ink-900 text-white',
  matcha: 'bg-matcha-300 border border-matcha-300 text-ink-900',
  ube: 'bg-brand-100 border border-brand-100 text-ink-900',
  deepUbe: 'bg-brand-600 border border-brand-600 text-white',
}

export function Card({
  className,
  tone = 'white',
  children,
}: {
  className?: string
  tone?: CardTone
  children: ReactNode
}) {
  return <div className={cn('rounded-3xl', TONE_CLASSES[tone], className)}>{children}</div>
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4 border-b border-ink-100 p-5 sm:p-6', className)}>
      <div className="space-y-1">
        <h2 className="text-lg font-extrabold tracking-[-0.025em] text-ink-900">{title}</h2>
        {description && <p className="text-sm text-ink-500">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('p-5 sm:p-6', className)}>{children}</div>
}

/** Conteneur arrondi pour visuels éditoriaux. */
export function Arch({
  className,
  flat,
  children,
}: {
  className?: string
  flat?: boolean
  children?: ReactNode
}) {
  return (
    <div className={cn('overflow-hidden', flat ? 'arch-sm' : 'arch', className)}>{children}</div>
  )
}
