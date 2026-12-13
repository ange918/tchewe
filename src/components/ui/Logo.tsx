import { cn } from '../../lib/utils'

/** Marque INNOVA FUND : anneaux concentriques et point central (cible / impact). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn('h-7 w-7', className)}>
      <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="16" cy="16" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="16" cy="16" r="3.2" fill="currentColor" />
    </svg>
  )
}

export function Logo({
  className,
  labelClassName,
  dark = false,
}: {
  className?: string
  labelClassName?: string
  dark?: boolean
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 whitespace-nowrap shrink-0', className)}>
      <span
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
          dark ? 'bg-matcha-300 text-ink-900' : 'bg-ink-900 text-matcha-300',
        )}
      >
        <LogoMark className="h-5 w-5" />
      </span>
      <span
        className={cn(
          'text-[1.2rem] font-extrabold leading-none tracking-[-0.04em]',
          dark ? 'text-white' : 'text-ink-900',
          labelClassName,
        )}
      >
        Innova<span className={cn('font-medium', dark ? 'text-ink-300' : 'text-ink-500')}>fund</span>
      </span>
    </span>
  )
}
