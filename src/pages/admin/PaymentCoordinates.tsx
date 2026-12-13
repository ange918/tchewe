import { useState } from 'react'
import { BellIcon, CheckCircleIcon, InboxIcon, MailIcon, ReceiptIcon } from '../../components/ui/icons'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Input, Textarea } from '../../components/ui/Field'
import { useAdminQuery } from '../../components/layout/adminQuery'
import { useDossiers } from '../../hooks/useDossiers'
import {
  submitAdminPaymentCoordinates,
  usePaymentWorkflows,
  type DossierPaymentWorkflow,
} from '../../lib/paymentWorkflow'
import { toast } from '../../lib/toast'
import { cn, formatDateTime, formatEuro } from '../../lib/utils'
import { DEPOSIT_FEE_EUR } from '../../store/application'

const IBAN_PATTERN = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{10,30}$/

function groupIban(value: string) {
  return value
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .replace(/(.{4})/g, '$1 ')
    .trim()
}

interface CoordFormErrors {
  beneficiary?: string
  bankName?: string
  iban?: string
  paymentReference?: string
}

function CoordinatesEditor({
  selected,
  onSaved,
}: {
  selected: DossierPaymentWorkflow
  onSaved: () => void
}) {
  const [beneficiary, setBeneficiary] = useState(
    selected.coordinates?.beneficiary ?? 'INNOVA FUND Europe',
  )
  const [bankName, setBankName] = useState(selected.coordinates?.bankName ?? '')
  const [iban, setIban] = useState(selected.coordinates?.iban ?? '')
  const [bic, setBic] = useState(selected.coordinates?.bic ?? '')
  const [paymentReference, setPaymentReference] = useState(
    selected.coordinates?.paymentReference ?? `DEPOT-120-${selected.reference}`,
  )
  const [instructions, setInstructions] = useState(
    selected.coordinates?.instructions ??
      'Effectuez un virement instantané ou SEPA de 120 € avec la référence exacte ci-dessus, puis téléversez votre reçu dans votre espace.',
  )
  const [errors, setErrors] = useState<CoordFormErrors>({})

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const normalizedIban = iban.replace(/\s+/g, '').toUpperCase()
    const next: CoordFormErrors = {}
    if (beneficiary.trim().length < 2) next.beneficiary = 'Indiquez le nom du bénéficiaire.'
    if (bankName.trim().length < 2) next.bankName = 'Indiquez le nom de la banque.'
    if (!IBAN_PATTERN.test(normalizedIban)) {
      next.iban = 'Saisissez un IBAN valide (ex. FR76 3000 6000 0112 3456 7890 189).'
    }
    if (paymentReference.trim().length < 3) {
      next.paymentReference = 'Indiquez le motif de paiement à mentionner.'
    }

    setErrors(next)
    if (Object.keys(next).length > 0) {
      toast.error('Coordonnées incomplètes', 'Corrigez les champs signalés avant d’envoyer.')
      return
    }

    submitAdminPaymentCoordinates({
      dossierId: selected.dossierId,
      coordinates: {
        beneficiary: beneficiary.trim(),
        bankName: bankName.trim(),
        iban: groupIban(normalizedIban),
        bic: bic.trim().toUpperCase(),
        paymentReference: paymentReference.trim(),
        amountEur: DEPOSIT_FEE_EUR,
        instructions: instructions.trim(),
      },
    })

    toast.success(
      'Coordonnées envoyées au porteur',
      `${selected.applicantName} (${selected.reference}) peut maintenant régler les ${formatEuro(DEPOSIT_FEE_EUR)} et déposer sa preuve.`,
    )
    onSaved()
  }

  return (
    <Card>
      <CardHeader
        title={selected.projectTitle}
        description={`${selected.applicantName} (${selected.applicantEmail}) · Conditions acceptées le ${
          selected.acceptedAt ? formatDateTime(selected.acceptedAt) : '—'
        }`}
        action={
          <Badge tone={selected.status === 'awaiting_admin_coords' ? 'warning' : 'success'}>
            {selected.status === 'awaiting_admin_coords'
              ? 'En attente de coordonnées'
              : 'Coordonnées transmises'}
          </Badge>
        }
      />
      <CardBody className="space-y-6">
        <dl className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-ink-900 p-4 text-white">
            <dt className="text-xs font-bold text-matcha-300">Montant à recevoir</dt>
            <dd className="mt-1 text-xl font-extrabold tracking-[-0.03em] tabular-nums">
              {formatEuro(DEPOSIT_FEE_EUR)}
            </dd>
          </div>
          <div className="rounded-xl bg-brand-50 p-4 text-ink-900">
            <dt className="text-xs font-bold text-brand-800">Subvention accordée</dt>
            <dd className="mt-1 text-xl font-extrabold tracking-[-0.03em] tabular-nums">
              {formatEuro(selected.grantAmount)}
            </dd>
          </div>
          <div className="rounded-xl bg-ink-50 p-4 text-ink-900">
            <dt className="text-xs font-bold text-ink-600">Référence dossier</dt>
            <dd className="mt-1 font-mono text-sm font-extrabold">{selected.reference}</dd>
          </div>
        </dl>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Bénéficiaire / Titulaire du compte"
              placeholder="INNOVA FUND Europe"
              value={beneficiary}
              onChange={(event) => {
                setBeneficiary(event.target.value)
                setErrors((prev) => ({ ...prev, beneficiary: undefined }))
              }}
              error={errors.beneficiary}
            />
            <Input
              label="Banque / Établissement"
              placeholder="Ex. BNP Paribas, Revolut Business…"
              value={bankName}
              onChange={(event) => {
                setBankName(event.target.value)
                setErrors((prev) => ({ ...prev, bankName: undefined }))
              }}
              error={errors.bankName}
            />
          </div>

          <Input
            label="IBAN pour recevoir le paiement de 120 €"
            placeholder="FR76 3000 6000 0112 3456 7890 189"
            autoComplete="off"
            spellCheck={false}
            value={iban}
            onChange={(event) => {
              setIban(groupIban(event.target.value))
              setErrors((prev) => ({ ...prev, iban: undefined }))
            }}
            error={errors.iban}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="BIC / SWIFT (facultatif)"
              placeholder="BNPAFRPPXXX"
              value={bic}
              onChange={(event) => setBic(event.target.value.toUpperCase())}
            />
            <Input
              label="Référence / Motif du virement"
              value={paymentReference}
              onChange={(event) => {
                setPaymentReference(event.target.value)
                setErrors((prev) => ({ ...prev, paymentReference: undefined }))
              }}
              error={errors.paymentReference}
            />
          </div>

          <Textarea
            label="Instructions pour le porteur"
            value={instructions}
            onChange={(event) => setInstructions(event.target.value)}
            className="min-h-24"
          />

          <div className="flex flex-col gap-3 border-t border-ink-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-xs leading-relaxed text-ink-500">
              Dès l’envoi, le porteur voit immédiatement ces coordonnées et l’espace pour déposer
              sa preuve de paiement.
            </p>
            <Button type="submit" size="lg" variant="matcha">
              <ReceiptIcon className="h-4 w-4" aria-hidden />
              {selected.status === 'coords_provided'
                ? 'Mettre à jour les coordonnées'
                : 'Envoyer les coordonnées au porteur'}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  )
}

export function PaymentCoordinates() {
  const { query } = useAdminQuery()
  const { dossiers } = useDossiers()
  const { list, pendingCoords } = usePaymentWorkflows()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [, setTick] = useState(0)

  const needle = query.trim().toLowerCase()

  // Enrichir avec d'éventuels dossiers existants dont le workflow a déjà été initié
  const items = list.filter((item) =>
    needle
      ? [item.projectTitle, item.applicantName, item.reference, item.applicantEmail]
          .join(' ')
          .toLowerCase()
          .includes(needle)
      : true,
  )

  const selected =
    items.find((item) => item.dossierId === selectedId) ??
    pendingCoords[0] ??
    items[0] ??
    null

  // Fallback info: dossiers évalués n'ayant pas encore cliqué sur "Accepter"
  const awaitingCandidateAcceptance = dossiers.filter(
    (d) =>
      d.status === 'evaluated' &&
      !list.some((w) => w.dossierId === d.id && w.status !== 'pending_acceptance'),
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-xs font-extrabold text-brand-800">
            <BellIcon className="h-3.5 w-3.5" aria-hidden />
            {pendingCoords.length > 0
              ? `${pendingCoords.length} notification(s) en attente`
              : 'Notifications à jour'}
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] text-ink-900 sm:text-3xl">
            Coordonnées de paiement (120 €)
          </h1>
          <p className="mt-1 text-ink-600">
            Lorsqu’un porteur accepte les conditions reçues par e-mail, vous êtes notifié ici pour
            lui transmettre vos coordonnées de réception.
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <Card>
          <CardBody className="flex flex-col items-center gap-3 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-100 text-ink-400">
              <InboxIcon className="h-6 w-6" aria-hidden />
            </span>
            <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink-900">
              Aucune demande de coordonnées pour le moment
            </h2>
            <p className="max-w-md text-sm text-ink-600">
              Dès qu’un porteur aura validé les 10 questions et cliqué sur « Accepter les
              conditions », une notification apparaîtra ici pour vous permettre de saisir vos
              coordonnées de paiement.
            </p>
            {awaitingCandidateAcceptance.length > 0 && (
              <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-ink-100 px-4 py-1.5 text-xs font-bold text-ink-700">
                <MailIcon className="h-3.5 w-3.5" aria-hidden />
                {awaitingCandidateAcceptance.length} dossier(s) ont réussi l’évaluation et doivent
                encore cliquer sur « Accepter les conditions ».
              </p>
            )}
          </CardBody>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[19rem_1fr]">
          <nav aria-label="Notifications de paiement" className="space-y-2">
            {items.map((item) => {
              const isWaiting = item.status === 'awaiting_admin_coords'
              return (
                <button
                  key={item.dossierId}
                  type="button"
                  onClick={() => setSelectedId(item.dossierId)}
                  className={cn(
                    'w-full rounded-2xl border p-4 text-left transition duration-200',
                    item.dossierId === selected?.dossierId
                      ? 'border-ink-900 bg-ink-900 text-white'
                      : isWaiting
                        ? 'border-brand-300 bg-brand-50/70 text-ink-900 hover:border-brand-500'
                        : 'border-ink-200 bg-white text-ink-900 hover:border-ink-300',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'font-mono text-xs font-bold',
                        item.dossierId === selected?.dossierId ? 'text-matcha-300' : 'text-ink-500',
                      )}
                    >
                      {item.reference}
                    </span>
                    {isWaiting ? (
                      <span className="rounded-full bg-matcha-300 px-2.5 py-0.5 text-[0.68rem] font-extrabold text-ink-900">
                        Nouveau
                      </span>
                    ) : (
                      <CheckCircleIcon
                        className={cn(
                          'h-4 w-4',
                          item.dossierId === selected?.dossierId
                            ? 'text-matcha-300'
                            : 'text-emerald-600',
                        )}
                        aria-hidden
                      />
                    )}
                  </div>
                  <span className="mt-1.5 block truncate text-sm font-extrabold">
                    {item.applicantName}
                  </span>
                  <span
                    className={cn(
                      'mt-0.5 block truncate text-xs',
                      item.dossierId === selected?.dossierId ? 'text-ink-300' : 'text-ink-600',
                    )}
                  >
                    {item.projectTitle}
                  </span>
                </button>
              )
            })}
          </nav>

          {selected && (
            <CoordinatesEditor
              key={`${selected.dossierId}-${selected.coordsProvidedAt ?? 'pending'}`}
              selected={selected}
              onSaved={() => setTick((t) => t + 1)}
            />
          )}
        </div>
      )}
    </div>
  )
}
