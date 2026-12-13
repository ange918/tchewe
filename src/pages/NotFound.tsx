import { ButtonLink } from '../components/ui/Button'
import { Logo } from '../components/ui/Logo'

export function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-ink-50 px-6 text-center">
      <Logo />
      <div className="rounded-3xl bg-white p-8 sm:p-10">
        <p className="text-xs font-bold tracking-[0.08em] text-brand-700 uppercase">Erreur 404</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-ink-900 sm:text-4xl">
          Cette page n’existe pas.
        </h1>
        <p className="mt-2 text-ink-600">
          Le lien est peut-être obsolète ou la page a été déplacée.
        </p>
        <div className="mt-6">
          <ButtonLink to="/" size="lg">
            Retour à l’accueil
          </ButtonLink>
        </div>
      </div>
    </main>
  )
}
