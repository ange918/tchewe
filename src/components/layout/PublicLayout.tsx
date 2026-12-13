import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowRightIcon, CloseIcon, MenuIcon } from '../ui/icons'
import { Logo } from '../ui/Logo'
import { ButtonLink } from '../ui/Button'
import { useAuth } from '../../store/auth'
import { cn } from '../../lib/utils'

const LINKS = [
  { label: 'Accueil', to: '/' },
  { label: 'À propos', to: '/a-propos' },
  { label: 'Parcours', to: '/#processus' },
  { label: 'Conditions', to: '/conditions' },
]

function Navbar() {
  const [open, setOpen] = useState(false)
  const user = useAuth((state) => state.user)
  const { pathname, hash } = useLocation()

  const memberLink = user
    ? { to: user.role === 'admin' ? '/admin/dossiers' : '/dashboard', label: 'Mon espace' }
    : { to: '/auth/login', label: 'Connexion' }

  return (
    <header className="sticky top-0 z-50 border-b border-ink-200/70 bg-ink-50/90 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:h-18">
        <Link to="/" className="shrink-0" aria-label="INNOVA FUND — accueil">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-6 lg:flex">
          {LINKS.map((link) => {
            const active = link.to.includes('#')
              ? pathname === '/' && hash === '#processus'
              : pathname === link.to
            return (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className={cn(
                    'whitespace-nowrap shrink-0 text-sm font-semibold transition-colors',
                    active
                      ? 'text-brand-700 underline decoration-brand-300 decoration-2 underline-offset-6'
                      : 'text-ink-600 hover:text-ink-900',
                  )}
                >
                  {link.label}
                </NavLink>
              </li>
            )
          })}
        </ul>

        <div className="hidden shrink-0 lg:block">
          <ButtonLink to={memberLink.to} size="sm">
            {memberLink.label}
            <ArrowRightIcon className="h-3.5 w-3.5" aria-hidden />
          </ButtonLink>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          className="rounded-full p-2 text-ink-800 transition hover:bg-white lg:hidden"
        >
          {open ? <CloseIcon className="h-6 w-6" aria-hidden /> : <MenuIcon className="h-6 w-6" aria-hidden />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-ink-200/70 bg-white px-4 pt-3 pb-5 lg:hidden">
          <ul className="space-y-1">
            {LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-sm font-bold text-ink-800 transition hover:bg-ink-50"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3" onClick={() => setOpen(false)}>
            <ButtonLink to={memberLink.to} full>
              {memberLink.label}
              <ArrowRightIcon className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </div>
        </div>
      )}
    </header>
  )
}

const FOOTER_GROUPS = [
  {
    title: 'Programme',
    links: [
      { label: 'Le dispositif', to: '/a-propos' },
      { label: 'Comment ça marche', to: '/#processus' },
      { label: 'Critères d’éligibilité', to: '/a-propos#eligibilite' },
      { label: 'Présenter mon projet', to: '/auth/register' },
    ],
  },
  {
    title: 'Ressources',
    links: [
      { label: 'Questions fréquentes', to: '/#faq' },
      { label: 'Espace membre', to: '/auth/login' },
      { label: 'Partenaires & sponsors', to: '/#partenaires' },
      { label: 'Nos bailleurs', to: '/a-propos#bailleurs' },
    ],
  },
  {
    title: 'Légal',
    links: [
      { label: 'Conditions générales', to: '/conditions' },
      { label: 'Confidentialité', to: '/a-propos#confidentialite' },
      { label: 'Mentions légales', to: '/a-propos#mentions' },
    ],
  },
]

function Footer() {
  return (
    <footer className="bg-ink-900 text-ink-300">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
          <div className="max-w-sm space-y-4">
            <Logo dark />
            <p className="text-sm leading-relaxed text-ink-300">
              Programme d’appui au financement des projets à fort impact social et environnemental.
              Subventions non remboursables jusqu’à{' '}
              <span className="font-bold text-matcha-300">650 000 €</span>, édition 2026.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title}>
                <h3 className="text-sm font-extrabold tracking-[-0.01em] text-white">{group.title}</h3>
                <ul className="mt-3 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-sm text-ink-300 transition hover:text-matcha-300"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 INNOVA FUND — Programme soutenu par ses bailleurs institutionnels.</p>
          <p className="max-w-xl sm:text-right">
            Conditions d’attribution : majorité, résidence dans l’espace UE, compte rendu mensuel,
            versement de 15 % après 2 ans aux organisations sociales et frais de dépôt de 120 €.
          </p>
        </div>
      </div>
    </footer>
  )
}

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-ink-50">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
