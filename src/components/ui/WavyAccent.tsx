import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

/**
 * Mot mis en valeur en Ube profond (#8A57C4) souligné par le ruban ondulé lilas,
 * motif signature de la direction artistique.
 */
export function WavyAccent({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span className={cn('relative inline-block text-brand-600', className)}>
      <span className="relative z-10">{children}</span>
      <svg
        viewBox="0 0 180 14"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 left-0 h-3 w-full text-brand-200"
      >
        <path
          d="M2 8.5 Q 16 2, 30 8.5 T 58 8.5 T 86 8.5 T 114 8.5 T 142 8.5 T 178 8.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

/**
 * En-tête de section éditorial numéroté (ex. « 01 · Le concept »),
 * fidèle à la cartouche sobre des planches de référence.
 */
export function SectionKicker({
  index,
  label,
  className,
}: {
  index: string
  label: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold tracking-[-0.01em] text-ink-800 shadow-[0_1px_2px_rgba(20,19,22,0.06)]',
        className,
      )}
    >
      <span className="h-2 w-2 rounded-full bg-brand-600" aria-hidden="true" />
      <span className="tabular-nums">{index}</span>
      <span aria-hidden="true" className="text-ink-300">
        ·
      </span>
      <span>{label}</span>
    </span>
  )
}
