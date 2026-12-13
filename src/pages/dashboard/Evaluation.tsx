import { useEffect, useState } from 'react'
import {
  AlertIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  MailIcon,
  ResetIcon,
} from '../../components/ui/icons'
import { Badge } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { QuizRunner } from '../../components/dashboard/QuizRunner'
import { EligibilityGate } from '../../components/dashboard/EligibilityGate'
import { NotificationEmailCard } from '../../components/dashboard/NotificationEmailCard'
import {
  dispatchFundingConditionsEmail,
  getSentConditionsEmail,
  type NotificationEmail,
} from '../../lib/notifications'
import { toast } from '../../lib/toast'
import { formatDate } from '../../lib/utils'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../store/auth'
import {
  DEPOSIT_FEE_EUR,
  fetchPhaseQuestions,
  gradePhase,
  useApplication,
} from '../../store/application'
import type { PhaseOutcome, QuizPhaseRow, QuizQuestion } from '../../lib/database.types'

const PASS_THRESHOLD = 60

type Screen =
  | { kind: 'intro' }
  | { kind: 'running'; questions: QuizQuestion[] }
  | { kind: 'result'; outcome: PhaseOutcome; email: NotificationEmail | null }

function PhaseIntro({
  definition,
  onStart,
  starting,
}: {
  definition: QuizPhaseRow | null
  onStart: () => void
  starting: boolean
}) {
  return (
    <Card>
      <CardHeader
        title={definition?.title ?? 'Évaluation unique — 10 questions'}
        description={
          definition?.theme ??
          'Fondamentaux du projet, gestion financière, suivi mensuel et conformité'
        }
        action={<Badge tone="matcha">Étape unique</Badge>}
      />
      <CardBody className="space-y-6">
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { label: 'Questions', value: '10' },
            { label: 'Chronomètre', value: 'Aucun (libre)' },
            { label: 'Seuil de réussite', value: `${PASS_THRESHOLD} %` },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl bg-ink-50 p-4">
              <dt className="text-xs font-bold text-ink-500">{item.label}</dt>
              <dd className="mt-1 text-lg font-extrabold tracking-[-0.02em] text-ink-900 tabular-nums">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <ul className="space-y-2 text-sm leading-relaxed text-ink-600">
          <li className="flex gap-2.5">
            <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
            Les 10 questions sont réunies en une seule étape, sans limite de temps : vous avancez et
            relisez vos réponses à votre rythme.
          </li>
          <li className="flex gap-2.5">
            <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
            Dès vos réponses validées, vous recevez un courriel récapitulant les conditions
            d’obtention du financement (majorité, résidence UE, compte rendu mensuel, 15 % après
            2 ans aux organisations sociales, frais de dépôt de {DEPOSIT_FEE_EUR} €).
          </li>
        </ul>

        <Button size="lg" variant="matcha" onClick={onStart} loading={starting}>
          Démarrer l’évaluation (10 questions)
          <ArrowRightIcon className="h-4 w-4" aria-hidden />
        </Button>
      </CardBody>
    </Card>
  )
}

function PhaseResult({
  outcome,
  email,
  onRetry,
}: {
  outcome: PhaseOutcome
  email: NotificationEmail | null
  onRetry: () => void
}) {
  const percentage = Math.round((outcome.score / outcome.total) * 100)

  return (
    <div className="space-y-6">
      <Card className={outcome.passed ? 'border-emerald-200' : 'border-amber-200'}>
        <CardBody className="space-y-6 text-center sm:py-10">
          <span
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              outcome.passed ? 'bg-matcha-300 text-ink-900' : 'bg-amber-50 text-amber-600'
            }`}
          >
            {outcome.passed ? (
              <CheckCircleIcon className="h-7 w-7" aria-hidden />
            ) : (
              <AlertIcon className="h-7 w-7" aria-hidden />
            )}
          </span>

          <div>
            <h2 className="text-2xl text-ink-900 sm:text-3xl">
              {outcome.passed ? 'Évaluation validée' : 'Score insuffisant'}
            </h2>
            <p className="mt-2 text-ink-600">
              {outcome.score} bonne(s) réponse(s) sur {outcome.total} — {percentage} %
              {outcome.passed ? '' : `, le seuil de réussite est fixé à ${PASS_THRESHOLD} %.`}
            </p>
          </div>

          {outcome.passed && (
            <div className="mx-auto max-w-lg rounded-2xl bg-brand-100/70 p-5 text-left">
              <p className="flex items-center gap-2 text-sm font-extrabold text-ink-900">
                <MailIcon className="h-4 w-4 text-brand-700" aria-hidden />
                Courriel de conditions envoyé
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-800">
                Les 10 questions sont validées. Un courriel vient de vous être transmis avec les
                cinq conditions requises pour recevoir votre financement, dont les frais de dépôt de{' '}
                <strong className="font-extrabold">{DEPOSIT_FEE_EUR} €</strong>.
              </p>
            </div>
          )}

          {outcome.passed ? (
            <ButtonLink to="/dashboard/funding" size="lg" variant="matcha">
              Passer aux frais de dépôt ({DEPOSIT_FEE_EUR} €)
              <ArrowRightIcon className="h-4 w-4" aria-hidden />
            </ButtonLink>
          ) : (
            <Button size="lg" variant="secondary" onClick={onRetry}>
              <ResetIcon className="h-4 w-4" aria-hidden />
              Reprendre le questionnaire
            </Button>
          )}
        </CardBody>
      </Card>

      {email && <NotificationEmailCard email={email} showFundingLink />}
    </div>
  )
}

function PhaseHistory({ titles }: { titles: Map<number, string> }) {
  const phases = useApplication((state) => state.phases)
  if (phases.length === 0) return null

  return (
    <Card>
      <CardHeader title="Résultat de l’évaluation" />
      <CardBody className="space-y-2">
        {phases.map((result) => (
          <div
            key={result.phase}
            className="flex items-center justify-between gap-4 rounded-xl border border-ink-200 px-4 py-3"
          >
            <div>
              <p className="text-sm font-bold text-ink-900">
                {titles.get(result.phase) ?? 'Évaluation unique — 10 questions'}
              </p>
              <p className="text-xs text-ink-500">Validée le {formatDate(result.completed_at)}</p>
            </div>
            <Badge tone="success">{Math.round((result.score / result.total) * 100)} %</Badge>
          </div>
        ))}
      </CardBody>
    </Card>
  )
}

export function Evaluation() {
  const user = useAuth((state) => state.user)
  const dossier = useApplication((state) => state.dossier)
  const eligibility = useApplication((state) => state.eligibility)
  const refresh = useApplication((state) => state.refresh)

  const [screen, setScreen] = useState<Screen>({ kind: 'intro' })
  const [starting, setStarting] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [definitions, setDefinitions] = useState<QuizPhaseRow[]>([])

  useEffect(() => {
    void supabase
      .from('quiz_phases')
      .select('*')
      .order('phase')
      .then(({ data }) => setDefinitions(data ?? []))
  }, [])

  if (!dossier) return null

  const titles = new Map(definitions.map((d) => [d.phase, d.title]))
  const savedEmail = getSentConditionsEmail(dossier.id)

  async function start() {
    setStarting(true)
    try {
      const questions = await fetchPhaseQuestions(1)
      setScreen({ kind: 'running', questions })
    } catch (error) {
      toast.error(
        'Session indisponible',
        error && typeof error === 'object' && 'message' in error
          ? String((error as { message: unknown }).message)
          : 'Réessayez dans un instant.',
      )
    } finally {
      setStarting(false)
    }
  }

  async function handleFinish(answers: number[]) {
    if (!dossier) return
    setSubmitting(true)
    try {
      const outcome = await gradePhase(1, answers, dossier.id)
      const recipientEmail = user?.email ?? 'candidat@innova-fund.org'
      const recipientName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Porteur de projet'

      const email = await dispatchFundingConditionsEmail({
        dossierId: dossier.id,
        recipientEmail,
        recipientName,
        reference: dossier.reference,
        projectTitle: dossier.title ?? 'Votre projet',
        amount: dossier.amount ?? 0,
      })

      setScreen({ kind: 'result', outcome, email })
      await refresh()

      if (outcome.passed) {
        toast.success(
          'Évaluation validée & e-mail envoyé',
          `Les conditions d’octroi ont été notifiées à ${recipientEmail}.`,
        )
      } else {
        toast.info(
          'Notification envoyée — score insuffisant',
          `Vous avez reçu les conditions par e-mail, mais le seuil de ${PASS_THRESHOLD} % est requis pour passer au dépôt.`,
        )
      }
    } catch {
      toast.error('Envoi impossible', 'Vos réponses n’ont pas pu être transmises.')
      setScreen({ kind: 'intro' })
    } finally {
      setSubmitting(false)
    }
  }

  if (screen.kind === 'running') {
    return (
      <QuizRunner
        questions={screen.questions}
        title={titles.get(1) ?? 'Évaluation unique — 10 questions'}
        submitting={submitting}
        onFinish={(answers) => void handleFinish(answers)}
      />
    )
  }

  if (screen.kind === 'result') {
    return (
      <div className="space-y-6">
        <PhaseResult
          outcome={screen.outcome}
          email={screen.email}
          onRetry={() => setScreen({ kind: 'intro' })}
        />
        <PhaseHistory titles={titles} />
      </div>
    )
  }

  if (['evaluated', 'proofs_submitted', 'financed'].includes(dossier.status)) {
    return (
      <div className="space-y-6">
        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardBody className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-matcha-300 text-ink-900">
              <CheckCircleIcon className="h-6 w-6" aria-hidden />
            </span>
            <div className="flex-1">
              <h1 className="text-2xl text-ink-900">Évaluation réussie.</h1>
              <p className="mt-1 text-ink-600">
                Les 10 questions sont validées et le courriel des conditions vous a été transmis.
                Passez au règlement et justificatif des frais de dépôt ({DEPOSIT_FEE_EUR} €).
              </p>
            </div>
            <ButtonLink to="/dashboard/funding" size="lg" variant="matcha">
              Continuer
              <ArrowRightIcon className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </CardBody>
        </Card>

        {savedEmail && <NotificationEmailCard email={savedEmail} showFundingLink />}
        <PhaseHistory titles={titles} />
      </div>
    )
  }

  if (dossier.status !== 'approved' && dossier.status !== 'awaiting_next_phase') {
    return (
      <Card className="border-amber-200 bg-amber-50/60">
        <CardBody className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <ClockIcon className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h1 className="text-lg text-ink-900">Évaluation non encore ouverte</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
              Le questionnaire unique de 10 questions s’ouvrira dès que l’administration aura
              validé votre dossier.
            </p>
          </div>
        </CardBody>
      </Card>
    )
  }

  if (!eligibility) {
    return <EligibilityGate />
  }

  return (
    <div className="space-y-6">
      <div>
        <Badge tone="outline">Étape 2 sur 3</Badge>
        <h1 className="mt-4 text-3xl text-ink-900 sm:text-4xl">Passez l’évaluation.</h1>
        <p className="mt-2 max-w-2xl text-ink-600">
          Une seule étape de 10 questions, sans chronomètre, pour vérifier votre maîtrise du projet
          et vos engagements avant l’envoi de la notification officielle par e-mail.
        </p>
      </div>
      <PhaseIntro
        definition={definitions.find((d) => d.phase === 1) ?? null}
        onStart={() => void start()}
        starting={starting}
      />
      <PhaseHistory titles={titles} />
    </div>
  )
}
