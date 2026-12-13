import { useState } from 'react'
import { AlertIcon, ArrowRightIcon, CheckCircleIcon, ShieldIcon } from '../ui/icons'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card, CardBody, CardHeader } from '../ui/Card'
import { Dropzone } from '../ui/Dropzone'
import { cn } from '../../lib/utils'
import { toast } from '../../lib/toast'
import { GuaranteeExplainer } from '../guarantee/GuaranteeExplainer'
import { DEPOSIT_FEE_EUR, documentsOfKind, useApplication } from '../../store/application'

type Answer = 'yes' | 'no' | null

interface Condition {
  id: 'revenueShare' | 'determined' | 'guaranteeReady'
  question: string
  detail: string
  /** Un refus arrête le parcours au lieu d'être enregistré. */
  blocking: boolean
}

const CONDITIONS: Condition[] = [
  {
    id: 'determined',
    question: 'Résidez-vous dans l’espace de l’Union européenne (UE) ?',
    detail:
      'Le programme finance des porteurs majeurs résidant dans l’espace UE avec un compte bancaire domicilié en UE.',
    blocking: true,
  },
  {
    id: 'revenueShare',
    question:
      'Acceptez-vous d’effectuer un compte rendu chaque mois et, après 2 ans, de commencer à verser 15 % à nos organisations sociales ?',
    detail:
      'Le suivi mensuel assure la transparence du projet. La contribution solidaire de 15 % démarre uniquement après les deux premières années.',
    blocking: true,
  },
  {
    id: 'guaranteeReady',
    question: `Acceptez-vous les frais de dépôt de ${DEPOSIT_FEE_EUR} € pour finaliser votre demande après l’évaluation ?`,
    detail:
      `Ces frais réglementaires de ${DEPOSIT_FEE_EUR} € ne sont demandés qu’après validation des 10 questions d’évaluation.`,
    blocking: true,
  },
]

function YesNo({
  value,
  onChange,
  name,
}: {
  value: Answer
  onChange: (value: Answer) => void
  name: string
}) {
  return (
    <div className="flex gap-2" role="radiogroup" aria-label={name}>
      {(['yes', 'no'] as const).map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={value === option}
          onClick={() => onChange(option)}
          className={cn(
            'h-11 min-w-24 rounded-full px-5 text-sm font-bold transition duration-200 active:scale-[0.97]',
            value === option
              ? option === 'yes'
                ? 'bg-matcha-300 text-ink-900'
                : 'bg-ink-900 text-white'
              : 'bg-ink-100 text-ink-600 hover:bg-ink-200',
          )}
        >
          {option === 'yes' ? 'Oui' : 'Non'}
        </button>
      ))}
    </div>
  )
}

/** Écran de blocage affiché lorsqu'une condition obligatoire est refusée. */
function Blocked({ refused, onBack }: { refused: string[]; onBack: () => void }) {
  return (
    <Card className="border-rose-200 bg-rose-50/60">
      <CardBody className="space-y-5 py-10 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <AlertIcon className="h-7 w-7" aria-hidden />
        </span>
        <div>
          <h2 className="text-2xl text-ink-900">Votre candidature ne peut pas se poursuivre</h2>
          <p className="mx-auto mt-3 max-w-lg leading-relaxed text-ink-600">
            {refused.length > 1
              ? 'Les conditions suivantes sont obligatoires pour accéder à l’évaluation :'
              : 'La condition suivante est obligatoire pour accéder à l’évaluation :'}
          </p>
        </div>
        <ul className="mx-auto max-w-lg space-y-2 text-left">
          {refused.map((item) => (
            <li
              key={item}
              className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-ink-700 ring-1 ring-rose-200"
            >
              {item}
            </li>
          ))}
        </ul>
        <Button size="lg" variant="secondary" onClick={onBack}>
          Revenir aux conditions
        </Button>
      </CardBody>
    </Card>
  )
}

/**
 * Conditions d'accès à l'évaluation, présentées avant les 10 questions.
 */
export function EligibilityGate() {
  const acceptEligibility = useApplication((state) => state.acceptEligibility)
  const dossier = useApplication((state) => state.dossier)
  const documents = useApplication((state) => state.documents)
  const addDocument = useApplication((state) => state.addDocument)
  const dropDocument = useApplication((state) => state.dropDocument)
  const idDocument = documentsOfKind(documents, 'identity')

  const [isAdult, setIsAdult] = useState<Answer>(null)
  const [answers, setAnswers] = useState<Record<Condition['id'], Answer>>({
    revenueShare: null,
    determined: null,
    guaranteeReady: null,
  })
  const [errors, setErrors] = useState<string[]>([])
  const [refused, setRefused] = useState<string[] | null>(null)

  const answered =
    (isAdult === null ? 0 : 1) + CONDITIONS.filter((item) => answers[item.id] !== null).length

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    const missing: string[] = []
    if (isAdult === null) missing.push('Indiquez si vous avez au moins 18 ans.')
    if (isAdult === 'yes' && idDocument.length === 0) {
      missing.push('Joignez une pièce d’identité confirmant votre majorité.')
    }
    for (const item of CONDITIONS) {
      if (answers[item.id] === null) missing.push('Répondez à toutes les conditions.')
    }

    setErrors([...new Set(missing)])
    if (missing.length > 0) {
      toast.error('Conditions incomplètes', 'Répondez à toutes les questions pour continuer.')
      return
    }

    const blocked = [
      ...(isAdult === 'no' ? ['Vous devez avoir au moins 18 ans pour candidater.'] : []),
      ...CONDITIONS.filter((item) => item.blocking && answers[item.id] === 'no').map(
        (item) => item.question,
      ),
    ]
    if (blocked.length > 0) {
      setRefused(blocked)
      return
    }

    const result = await acceptEligibility({
      isAdult: true,
      revenueShare: answers.revenueShare === 'yes',
      determined: answers.determined === 'yes',
      guaranteeReady: answers.guaranteeReady === 'yes',
    })

    if (!result.ok) {
      toast.error('Validation impossible', result.error)
      return
    }
    toast.success('Conditions validées', 'Le questionnaire unique de 10 questions est ouvert.')
  }

  if (refused) return <Blocked refused={refused} onBack={() => setRefused(null)} />

  return (
    <div className="space-y-6">
      <div>
        <Badge tone="outline">Avant de commencer</Badge>
        <h1 className="mt-4 text-3xl text-ink-900 sm:text-4xl">Confirmez votre éligibilité.</h1>
        <p className="mt-2 max-w-2xl text-ink-600">
          Ces points ouvrent l’accès à l’étape unique de 10 questions (sans limite de temps).
        </p>
        <div className="mt-6 max-w-md">
          <p className="text-sm font-bold text-ink-700 tabular-nums">
            {answered} réponse{answered > 1 ? 's' : ''} sur 4
          </p>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-ink-100"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={4}
            aria-valuenow={answered}
            aria-label="Réponses données"
          >
            <div
              className="h-full rounded-full bg-brand-600 transition-[width] duration-200"
              style={{ width: `${(answered / 4) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <form onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-6">
        <Card>
          <CardHeader
            title="Majorité et identité"
            description="Le programme est réservé aux personnes majeures résidant dans l’espace UE."
          />
          <CardBody className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-semibold text-ink-800">J’ai au moins 18 ans (être majeur)</p>
              <YesNo
                value={isAdult}
                onChange={(value) => {
                  setIsAdult(value)
                  setErrors([])
                }}
                name="Avez-vous au moins 18 ans ?"
              />
            </div>

            {isAdult === 'yes' && (
              <div className="border-t border-ink-100 pt-5">
                <Dropzone
                  label="Pièce d’identité"
                  hint="Carte nationale d’identité, passeport ou titre de séjour UE, au format PDF ou image."
                  accept="application/pdf,image/*"
                  multiple={false}
                  dossierId={dossier?.id ?? ''}
                  kind="identity"
                  documents={idDocument}
                  onAdded={addDocument}
                  onRemoved={dropDocument}
                />
              </div>
            )}
          </CardBody>
        </Card>

        <GuaranteeExplainer compact />

        <Card>
          <CardHeader
            title="Engagements du financement"
            description="Confirmez chaque condition pour ouvrir les 10 questions d’évaluation."
          />
          <CardBody className="divide-y divide-ink-100">
            {CONDITIONS.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-8"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink-800">{item.question}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{item.detail}</p>
                </div>
                <div className="shrink-0">
                  <YesNo
                    value={answers[item.id]}
                    onChange={(value) => {
                      setAnswers((current) => ({ ...current, [item.id]: value }))
                      setErrors([])
                    }}
                    name={item.question}
                  />
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        {errors.length > 0 && (
          <ul className="space-y-1.5 rounded-xl border border-rose-200 bg-rose-50/60 p-4">
            {errors.map((error) => (
              <li key={error} className="text-sm font-medium text-rose-700">
                {error}
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-sm text-ink-500 sm:max-w-md">
            <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
            Votre pièce d’identité sert uniquement à vérifier votre majorité et votre résidence UE.
          </p>
          <Button type="submit" size="lg" variant="matcha">
            <CheckCircleIcon className="h-4 w-4" aria-hidden />
            Accéder aux 10 questions
            <ArrowRightIcon className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </form>
    </div>
  )
}
