import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CheckCircleIcon,
  ClipboardIcon,
  DonateIcon,
  MoneyIcon,
  TimerIcon,
  UserPlusIcon,
  WalletIcon,
} from '../components/ui/icons'
import { ButtonLink } from '../components/ui/Button'
import { HeroVisual } from '../components/marketing/HeroVisual'
import { Partners } from '../components/marketing/Partners'
import { FAQSection } from '../components/marketing/FAQSection'
import { GuaranteeExplainer } from '../components/guarantee/GuaranteeExplainer'
import { SectionKicker, WavyAccent } from '../components/ui/WavyAccent'
import { cn } from '../lib/utils'
import { Counter } from '../components/ui/Counter'
import { Enter, Reveal, RevealGroup, RevealItem } from '../components/ui/motion'

const PARTNERS = [
  { name: 'Banque Mondiale', logo: '/images/partners/banque-mondiale.svg' },
  { name: 'Union Européenne', logo: '/images/partners/union-europeenne.svg' },
  { name: 'OMS', logo: '/images/partners/oms.svg' },
  { name: 'Mastercard', logo: '/images/partners/mastercard.svg' },
  { name: 'Coopération Internationale', logo: '/images/partners/cooperation-internationale.svg' },
]

const STEPS = [
  {
    icon: UserPlusIcon,
    step: '01',
    title: 'Inscription',
    text: 'Créez votre compte et confirmez votre éligibilité : majorité, résidence dans l’espace UE et adhésion aux conditions du programme.',
    next: 'Ensuite, vous présentez le projet.',
    image: '/images/steps/01-inscription.jpg',
  },
  {
    icon: ClipboardIcon,
    step: '02',
    title: 'Soumission',
    text: 'Présentez votre projet, le montant sollicité et la durée, puis joignez le pitch deck, le business plan et votre justificatif UE.',
    next: 'Ensuite, l’administration examine votre dossier.',
    image: '/images/steps/02-soumission.jpg',
  },
  {
    icon: TimerIcon,
    step: '03',
    title: 'Évaluation · 10 questions',
    text: 'En une seule étape, sans chronomètre ni limite de temps, répondez à 10 questions sur votre projet, son impact et sa gestion.',
    next: 'Dès validation, un e-mail récapitulatif vous est envoyé.',
    image: '/images/steps/03-quiz1.jpg',
  },
  {
    icon: BadgeCheckIcon,
    step: '04',
    title: 'Notification e-mail',
    text: 'Vous recevez par e-mail les 5 conditions officielles d’octroi : majorité, résidence UE, suivi mensuel, 15 % après 2 ans et frais de 120 €.',
    next: 'Ensuite, vous réglez les frais de dépôt de 120 €.',
    image: '/images/steps/04-quiz2.jpg',
  },
  {
    icon: WalletIcon,
    step: '05',
    title: 'Frais de dépôt · 120 €',
    text: 'Transférez le justificatif de règlement des frais de dépôt de 120 € ainsi que l’IBAN de votre compte dans l’espace UE.',
    next: 'Ensuite, l’équipe vérifie votre preuve et lance le virement.',
    image: '/images/steps/05-garantie.jpg',
  },
  {
    icon: MoneyIcon,
    step: '06',
    title: 'Virement & suivi',
    text: 'La subvention est virée sur votre compte UE. Vous transmettez un compte rendu chaque mois et versez 15 % après 2 ans à nos organisations sociales.',
    next: 'Un accompagnement mensuel suit la réussite du projet.',
    image: '/images/steps/06-virement.jpg',
  },
]

const COMMITMENTS = [
  {
    kicker: 'Le principe',
    icon: CheckCircleIcon,
    title: 'Subvention non remboursable',
    text: 'Les fonds accordés ne donnent lieu à aucun remboursement tant que le projet et ses engagements mensuels sont respectés.',
    surface: 'bg-white text-ink-900',
    kickerClass: 'text-ink-500',
  },
  {
    kicker: 'Suivi & solidarité',
    icon: DonateIcon,
    title: 'Compte rendu mensuel & 15 % après 2 ans',
    text: 'Chaque lauréat adresse un compte rendu chaque mois et commence, après 2 ans, à verser 15 % à nos organisations sociales.',
    surface: 'bg-brand-100 text-ink-900',
    kickerClass: 'text-brand-800',
  },
  {
    kicker: 'Accès & dossier',
    icon: BadgeCheckIcon,
    title: 'Résidence UE, majorité & frais de 120 €',
    text: 'Programme réservé aux porteurs majeurs résidant dans l’espace UE, avec des frais de dépôt uniques de 120 € notifiés par e-mail.',
    surface: 'bg-matcha-300 text-ink-900',
    kickerClass: 'text-ink-800',
  },
]

const FIGURES = [
  {
    isCounter: true,
    end: 650000,
    suffix: ' €',
    label: 'Subvention maximale par projet',
    surface: 'bg-ink-900 text-white',
    valueClass: 'text-matcha-300',
    labelClass: 'text-ink-300',
  },
  {
    isCounter: true,
    end: 10,
    suffix: ' questions',
    label: 'Évaluation unique, sans chronomètre',
    surface: 'bg-white text-ink-900',
    valueClass: 'text-ink-900',
    labelClass: 'text-ink-600',
  },
  {
    isCounter: true,
    end: 120,
    suffix: ' €',
    label: 'Frais de dépôt après notification e-mail',
    surface: 'bg-brand-100 text-ink-900',
    valueClass: 'text-ink-900',
    labelClass: 'text-ink-800',
  },
  {
    isCounter: false,
    value: '15 %',
    label: 'Versés après 2 ans aux organisations sociales',
    surface: 'bg-matcha-300 text-ink-900',
    valueClass: 'text-ink-900',
    labelClass: 'text-ink-800',
  },
]

export function Landing() {
  const [activeStep, setActiveStep] = useState('05')
  const active = STEPS.find((step) => step.step === activeStep) ?? STEPS[4]

  return (
    <div className="bg-ink-50">
      {/* ---------------------------------------------------------------- Hero */}
      <section className="overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 lg:grid lg:grid-cols-[1.04fr_0.96fr] lg:items-stretch lg:gap-12 lg:pt-14 lg:pb-16">
          <div className="flex flex-col justify-between">
            <div>
              <Enter>
                <p className="flex items-center gap-2 text-xs font-bold tracking-[-0.01em] text-ink-600">
                  <span className="font-extrabold text-brand-700 tabular-nums">01</span>
                  <span aria-hidden="true" className="text-ink-300">
                    ·
                  </span>
                  <span>Édition 2026</span>
                  <span aria-hidden="true" className="text-ink-300">
                    ·
                  </span>
                  <span>Subvention d’impact</span>
                </p>
                <h1 className="mt-5 text-[clamp(2.45rem,4.3vw,3.95rem)] leading-[0.96] font-extrabold tracking-[-0.04em] text-ink-900 [text-wrap:balance]">
                  Obtenez jusqu’à <WavyAccent>650 000 €</WavyAccent> pour votre projet d’impact.
                </h1>
              </Enter>

              <Enter delay={0.08}>
                <p className="mt-6 max-w-lg text-base leading-relaxed text-ink-600 sm:text-[1.06rem]">
                  INNOVA FUND accompagne les porteurs majeurs résidant dans l’espace UE par une{' '}
                  <strong className="font-bold text-ink-900">subvention non remboursable</strong>.
                  Passez une évaluation unique de 10 questions sans chronomètre et recevez par
                  e-mail toutes les conditions d’attribution.
                </p>
              </Enter>

              <Enter delay={0.16} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <ButtonLink to="/auth/register" size="lg" variant="matcha">
                  Présenter mon projet
                  <ArrowRightIcon className="h-4 w-4" aria-hidden />
                </ButtonLink>
                <Link
                  to="/#processus"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-sm font-bold text-ink-900 underline decoration-brand-300 decoration-2 underline-offset-6 transition hover:text-brand-700 hover:decoration-brand-600"
                >
                  Découvrir le parcours
                </Link>
              </Enter>
            </div>

            <Enter delay={0.24} className="mt-10 border-t border-ink-200/80 pt-5">
              <p className="text-xs font-semibold text-ink-500">
                Avec l’appui des partenaires institutionnels
              </p>
              <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2.5">
                {PARTNERS.map((partner) => (
                  <li
                    key={partner.name}
                    className="inline-flex items-center gap-2 text-xs font-bold text-ink-700"
                  >
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      className="h-5 w-5 object-contain opacity-90"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                    <span>{partner.name}</span>
                  </li>
                ))}
              </ul>
            </Enter>
          </div>

          <Enter delay={0.12} className="mt-10 h-full lg:mt-0">
            <HeroVisual />
          </Enter>
        </div>
      </section>

      {/* ---------------------------------------------------- Chiffres Bento Strip */}
      <section aria-label="Chiffres clés" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-20">
        <RevealGroup className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {FIGURES.map((figure) => (
            <RevealItem key={figure.label} className={cn('rounded-3xl p-6', figure.surface)}>
              <p
                className={cn(
                  'text-2xl font-extrabold tracking-[-0.04em] tabular-nums sm:text-3xl lg:text-4xl',
                  figure.valueClass,
                )}
              >
                {figure.isCounter && figure.end !== undefined ? (
                  <Counter end={figure.end} suffix={figure.suffix} />
                ) : (
                  figure.value
                )}
              </p>
              <p className={cn('mt-2 text-sm leading-snug font-medium', figure.labelClass)}>
                {figure.label}
              </p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* ------------------------------------ Le concept (Disposition Planche 2) */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-24">
        <Reveal className="max-w-2xl">
          <SectionKicker index="02" label="Le concept" />
          <h2 className="mt-5 text-3xl leading-[1.03] text-ink-900 sm:text-4xl lg:text-5xl">
            Un modèle qui <WavyAccent>fait la différence</WavyAccent>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-600 sm:text-lg">
            Trois engagements simples, acceptés explicitement dès l’inscription, pour sécuriser
            l’accès au capital d’amorçage.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-[0.95fr_1.05fr] lg:items-stretch">
          {/* Monolithe Encre gauche */}
          <Reveal className="flex flex-col justify-between rounded-3xl bg-ink-900 p-7 text-white sm:p-9">
            <div>
              <p className="text-[4.2rem] leading-none font-extrabold tracking-[-0.06em] text-matcha-300 tabular-nums sm:text-[5.5rem]">
                120 €
              </p>
              <p className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-white">
                innova fund · UE
              </p>
            </div>

            <p className="mt-10 max-w-md text-base leading-relaxed text-ink-200">
              <strong className="font-bold text-white">Un cadre transparent notifié par e-mail.</strong>{' '}
              Dès que vous validez les 10 questions sans limite de temps, vous recevez les 5
              conditions officielles, dont les frais de dépôt de 120 € et le suivi mensuel.
            </p>
          </Reveal>

          {/* Colonne droite : 3 cartes empilées Blanc / Ube / Matcha néon */}
          <RevealGroup className="grid gap-4">
            {COMMITMENTS.map((item) => (
              <RevealItem key={item.title} className={cn('rounded-3xl p-6 sm:p-7', item.surface)}>
                <p className={cn('text-xs font-bold', item.kickerClass)}>{item.kicker}</p>
                <h3 className="mt-2 text-xl font-extrabold tracking-[-0.025em]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed opacity-85 sm:text-[0.95rem]">
                  {item.text}
                </p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* --------------------------- Le parcours (Disposition Moodboard Planche 1) */}
      <section id="processus" className="scroll-mt-20 mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-24">
        <Reveal className="max-w-2xl">
          <SectionKicker index="03" label="Le parcours" />
          <h2 className="mt-5 text-3xl leading-[1.03] text-ink-900 sm:text-4xl lg:text-5xl">
            Six étapes, <WavyAccent>de l’idée au virement</WavyAccent>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-600 sm:text-lg">
            Chaque étape se débloque automatiquement dès que la précédente est validée. Sélectionnez
            une carte pour explorer le détail.
          </p>
        </Reveal>

        {/* Grille Moodboard Photo + Tuile Matcha néon */}
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.slice(0, 2).map((step) => (
            <button
              key={step.step}
              type="button"
              onClick={() => setActiveStep(step.step)}
              aria-pressed={activeStep === step.step}
              className={cn(
                'group relative min-h-[270px] overflow-hidden rounded-3xl bg-ink-900 text-left transition duration-200 hover:-translate-y-0.5',
                activeStep === step.step && 'ring-3 ring-brand-600 ring-offset-2 ring-offset-ink-50',
              )}
            >
              <img
                src={step.image}
                alt={step.title}
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/75 via-ink-900/20 to-transparent" />
              <span className="absolute bottom-4 left-4 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-ink-900 shadow-xs">
                {step.step} · {step.title}
              </span>
            </button>
          ))}

          {/* Tuile centrale Matcha néon inspirée de la planche 1 (pastilles interactives) */}
          <div className="flex flex-col justify-between rounded-3xl bg-matcha-300 p-6 text-ink-900">
            <div>
              <p className="text-xs font-bold text-ink-800">Sélection rapide</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {STEPS.map((step) => {
                  const isActive = activeStep === step.step
                  return (
                    <button
                      key={step.step}
                      type="button"
                      onClick={() => setActiveStep(step.step)}
                      aria-pressed={isActive}
                      className={cn(
                        'rounded-full px-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap shrink-0 transition active:scale-[0.97]',
                        isActive
                          ? 'bg-ink-900 text-matcha-300'
                          : 'bg-white text-ink-900 hover:bg-ink-50',
                      )}
                    >
                      {step.step} · {step.title}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-6 border-t border-ink-900/15 pt-4">
              <p className="text-sm font-extrabold text-ink-900">
                Étape {active.step} — {active.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-800">{active.text}</p>
            </div>
          </div>

          {STEPS.slice(2, 5).map((step) => (
            <button
              key={step.step}
              type="button"
              onClick={() => setActiveStep(step.step)}
              aria-pressed={activeStep === step.step}
              className={cn(
                'group relative min-h-[250px] overflow-hidden rounded-3xl bg-ink-900 text-left transition duration-200 hover:-translate-y-0.5',
                activeStep === step.step && 'ring-3 ring-brand-600 ring-offset-2 ring-offset-ink-50',
              )}
            >
              <img
                src={step.image}
                alt={step.title}
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/75 via-ink-900/20 to-transparent" />
              <span className="absolute bottom-4 left-4 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-ink-900 shadow-xs">
                {step.step} · {step.title}
              </span>
            </button>
          ))}
        </div>

        {/* Tuile de synthèse active + étape 06 */}
        <div className="mt-4 grid gap-4 md:grid-cols-[1.4fr_0.6fr]">
          <div
            className="flex flex-col justify-between gap-4 rounded-3xl bg-ink-900 p-6 text-white sm:flex-row sm:items-center sm:p-7"
            aria-live="polite"
          >
            <div>
              <p className="text-xs font-bold text-matcha-300">
                Étape {active.step} · Ce qui suit
              </p>
              <p className="mt-1.5 text-lg font-extrabold tracking-[-0.02em] text-white">
                {active.next}
              </p>
              <p className="mt-1 text-sm text-ink-300">{active.text}</p>
            </div>
            <ButtonLink to="/auth/register" variant="matcha" size="md">
              Démarrer
              <ArrowRightIcon className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </div>

          <button
            type="button"
            onClick={() => setActiveStep(STEPS[5].step)}
            aria-pressed={activeStep === STEPS[5].step}
            className={cn(
              'group relative min-h-[150px] overflow-hidden rounded-3xl bg-ink-900 text-left transition duration-200 hover:-translate-y-0.5',
              activeStep === STEPS[5].step && 'ring-3 ring-brand-600 ring-offset-2 ring-offset-ink-50',
            )}
          >
            <img
              src={STEPS[5].image}
              alt={STEPS[5].title}
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900/75 via-ink-900/20 to-transparent" />
            <span className="absolute bottom-4 left-4 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-ink-900 shadow-xs">
              {STEPS[5].step} · {STEPS[5].title}
            </span>
          </button>
        </div>
      </section>

      {/* ------------------------------------------------------------ Conditions */}
      <section id="garantie" className="scroll-mt-20 mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <GuaranteeExplainer heading="Des règles claires et transparentes." />
      </section>

      {/* ---------------------------------------------------------- Partenaires */}
      <Partners />

      {/* ------------------------------------------------------------------ FAQ */}
      <FAQSection />

      {/* --------------------------------------------------------- CTA de sortie */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="rounded-3xl bg-ink-900 px-6 py-14 text-center text-white sm:px-12 lg:py-20">
          <Reveal className="mx-auto max-w-2xl">
            <p className="text-xs font-bold text-matcha-300">Édition 2026 · Candidatures ouvertes</p>
            <h2 className="mt-4 text-3xl leading-[1.03] text-white sm:text-4xl lg:text-5xl">
              Soyez le moteur de ce qui vient ensuite.
            </h2>
            <p className="mt-4 text-base text-ink-300 sm:text-lg">
              Présentez votre projet en quelques minutes. L’évaluation démarre dès la validation de
              votre dossier.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink to="/auth/register" size="lg" variant="matcha">
                Présenter mon projet
                <ArrowRightIcon className="h-4 w-4" aria-hidden />
              </ButtonLink>
              <ButtonLink to="/a-propos" size="lg" variant="onDark">
                En savoir plus
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
