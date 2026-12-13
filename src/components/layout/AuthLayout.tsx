import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftIcon, CheckCircleIcon } from '../ui/icons'
import { Logo } from '../ui/Logo'
import { MEDIA, MEDIA_ALT } from '../../data/media'

const HIGHLIGHTS = [
  'Subvention non remboursable jusqu’à 650 000 €',
  'Évaluation en 1 étape unique (10 questions, sans chronomètre)',
  'Notification immédiate des conditions par e-mail après le test',
]

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="min-h-screen bg-ink-50 lg:grid lg:grid-cols-[1fr_minmax(0,36rem)]">
      {/* Panneau de marque Encre + Matcha néon + Ube */}
      <aside className="relative hidden overflow-hidden bg-ink-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img
          src={MEDIA.authPanel}
          alt={MEDIA_ALT.authPanel}
          className="absolute inset-0 h-full w-full object-cover opacity-30"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-900/80 to-ink-900/70" />

        <Link to="/" className="relative inline-flex w-fit">
          <Logo dark />
        </Link>

        <div className="relative max-w-md space-y-6">
          <div className="inline-flex rounded-full bg-matcha-300 px-3.5 py-1 text-xs font-extrabold text-ink-900">
            Édition 2026
          </div>
          <p className="text-[2.6rem] leading-[0.98] font-extrabold tracking-[-0.035em] text-white">
            Soyez le moteur de ce qui vient{' '}
            <span className="text-matcha-300">ensuite</span>.
          </p>
          <ul className="space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-3 text-ink-200">
                <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-matcha-300" aria-hidden />
                <span className="text-[0.98rem] leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-ink-400">
          Édition 2026 — programme d’appui au financement des projets à fort impact.
        </p>
      </aside>

      <main className="flex min-h-screen flex-col justify-center px-4 py-8 sm:px-8 lg:min-h-0 lg:px-12 lg:py-12">
        <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between lg:hidden">
            <Link to="/" aria-label="INNOVA FUND — accueil">
              <Logo />
            </Link>
          </div>

          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-ink-900 lg:mt-0"
          >
            <ArrowLeftIcon className="h-4 w-4" aria-hidden />
            Retour à l’accueil
          </Link>

          <h1 className="mt-5 text-3xl text-ink-900 sm:text-4xl">{title}</h1>
          <p className="mt-2 text-ink-600">{subtitle}</p>

          <div className="mt-7">{children}</div>

          {footer && (
            <div className="mt-7 border-t border-ink-100 pt-5 text-sm text-ink-600">{footer}</div>
          )}
        </div>
      </main>
    </div>
  )
}
