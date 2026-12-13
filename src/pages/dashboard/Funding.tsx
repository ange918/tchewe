import { useState } from 'react'
import { CheckCircleIcon, ClockIcon, MoneyIcon, ShieldIcon } from '../../components/ui/icons'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Dropzone } from '../../components/ui/Dropzone'
import { Input } from '../../components/ui/Field'
import { GuaranteeExplainer } from '../../components/guarantee/GuaranteeExplainer'
import { ProofStatusCard } from '../../components/dashboard/ProofStatusCard'
import { toast } from '../../lib/toast'
import { formatDate, formatDateTime, formatEuro } from '../../lib/utils'
import { getSentConditionsEmail } from '../../lib/notifications'
import { acceptFundingConditions, usePaymentWorkflows } from '../../lib/paymentWorkflow'
import { NotificationEmailCard } from '../../components/dashboard/NotificationEmailCard'
import { PaymentCoordinatesCard } from '../../components/dashboard/PaymentCoordinatesCard'
import { useAuth } from '../../store/auth'
import { DEPOSIT_FEE_EUR, documentsOfKind, useApplication } from '../../store/application'

const IBAN_PATTERN = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{10,30}$/

interface Errors {
  iban?: string
  bankName?: string
  depositReceipt?: string
  accountProof?: string
}

function draftKey(dossierId: string) {
  return `innova-funding-draft:${dossierId}`
}

function readDraft(dossierId: string): { iban: string; bankName: string } {
  try {
    const raw = sessionStorage.getItem(draftKey(dossierId))
    if (!raw) return { iban: '', bankName: '' }
    const parsed = JSON.parse(raw) as { iban?: unknown; bankName?: unknown }
    return {
      iban: typeof parsed.iban === 'string' ? parsed.iban : '',
      bankName: typeof parsed.bankName === 'string' ? parsed.bankName : '',
    }
  } catch {
    return { iban: '', bankName: '' }
  }
}

function groupIban(value: string) {
  return value
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .replace(/(.{4})/g, '$1 ')
    .trim()
}

function FundingForm({ amount, dossierId }: { amount: number; dossierId: string }) {
  const user = useAuth((state) => state.user)
  const dossier = useApplication((state) => state.dossier)
  const submitFunding = useApplication((state) => state.submitFunding)
  const documents = useApplication((state) => state.documents)
  const addDocument = useApplication((state) => state.addDocument)
  const dropDocument = useApplication((state) => state.dropDocument)
  const depositReceipt = documentsOfKind(documents, 'deposit_receipt')
  const accountProof = documentsOfKind(documents, 'account_proof')
  const saved = readDraft(dossierId)
  const sentEmail = getSentConditionsEmail(dossierId)
  const { forDossier } = usePaymentWorkflows()
  const workflow = forDossier(dossierId)

  const [iban, setIban] = useState(saved.iban)
  const [bankName, setBankName] = useState(saved.bankName)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  function remember(nextIban: string, nextBank: string) {
    sessionStorage.setItem(draftKey(dossierId), JSON.stringify({ iban: nextIban, bankName: nextBank }))
  }

  function validateIban(value: string) {
    const normalized = value.replace(/\s+/g, '').toUpperCase()
    if (!IBAN_PATTERN.test(normalized)) {
      return 'Saisissez un IBAN UE valide (ex. FR76 3000 6000 0112 3456 7890 189).'
    }
    return undefined
  }

  function validateBank(value: string) {
    if (value.trim().length < 2) return 'Indiquez le nom de votre banque dans l’espace UE.'
    return undefined
  }

  function handleFallbackAccept() {
    if (!dossier) return
    acceptFundingConditions({
      dossierId,
      reference: dossier.reference,
      projectTitle: dossier.title ?? 'Votre projet',
      applicantName: user ? `${user.firstName} ${user.lastName}`.trim() : 'Porteur de projet',
      applicantEmail: user?.email ?? 'candidat@innova-fund.org',
      grantAmount: amount,
    })
    toast.success(
      'Conditions acceptées',
      'L’administration a reçu votre notification et va saisir vos coordonnées pour le paiement de 120 €.',
    )
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const next: Errors = {
      iban: validateIban(iban),
      bankName: validateBank(bankName),
      depositReceipt:
        depositReceipt.length === 0
          ? `La preuve du paiement de ${DEPOSIT_FEE_EUR} € est obligatoire.`
          : undefined,
      accountProof:
        accountProof.length === 0 ? 'Le RIB / justificatif de compte UE est obligatoire.' : undefined,
    }
    const cleaned = Object.fromEntries(Object.entries(next).filter(([, value]) => value)) as Errors
    setErrors(cleaned)
    if (Object.keys(cleaned).length > 0) {
      toast.error('Pièces incomplètes', 'Corrigez les champs signalés avant l’envoi.')
      return
    }

    setSubmitting(true)
    const result = await submitFunding({
      iban: iban.replace(/\s+/g, '').toUpperCase(),
      bankName: bankName.trim(),
    })
    setSubmitting(false)

    if (!result.ok) {
      toast.error('Envoi impossible', result.error)
      return
    }
    sessionStorage.removeItem(draftKey(dossierId))
    toast.success(
      'Preuve de paiement transmise',
      'L’administration va vérifier votre preuve de paiement de 120 € et votre IBAN UE.',
    )
  }

  const pieces = [
    { label: `Preuve du paiement (${DEPOSIT_FEE_EUR} €)`, ready: depositReceipt.length > 0 },
    { label: 'Justificatif compte UE (RIB)', ready: accountProof.length > 0 },
    { label: 'IBAN et banque UE', ready: !validateIban(iban) && !validateBank(bankName) },
  ]
  const readyCount = pieces.filter((piece) => piece.ready).length

  return (
    <div className="space-y-6">
      <div>
        <Badge tone="outline">Étape 3 sur 3</Badge>
        <h1 className="mt-4 text-3xl text-ink-900 sm:text-4xl">Finalisez votre dossier.</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-600">
          Acceptez les conditions du financement, consultez les coordonnées de paiement saisies par
          l’administration pour les{' '}
          <strong className="font-bold text-ink-900">{formatEuro(DEPOSIT_FEE_EUR)}</strong>, puis
          uploadez votre preuve de paiement afin de recevoir la subvention de {formatEuro(amount)}.
        </p>
      </div>

      {/* Étape A : Conditions pas encore acceptées */}
      {(!workflow || workflow.status === 'pending_acceptance') && (
        <div className="space-y-6">
          {sentEmail ? (
            <NotificationEmailCard email={sentEmail} />
          ) : (
            <Card>
              <CardHeader
                title="Acceptez les conditions du programme"
                description="Votre accord déclenche l'envoi de vos coordonnées de paiement par l'administration."
              />
              <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-lg text-sm leading-relaxed text-ink-600">
                  Majorité, résidence dans l’espace UE, compte rendu chaque mois, versement de 15 %
                  après 2 ans à nos organisations sociales et frais de dépôt de{' '}
                  {formatEuro(DEPOSIT_FEE_EUR)}.
                </p>
                <Button type="button" size="lg" variant="matcha" onClick={handleFallbackAccept}>
                  <CheckCircleIcon className="h-4 w-4" aria-hidden />
                  Accepter les conditions
                </Button>
              </CardBody>
            </Card>
          )}
        </div>
      )}

      {/* Étape B : Conditions acceptées, en attente des coordonnées de l'admin */}
      {workflow?.status === 'awaiting_admin_coords' && (
        <div className="space-y-6">
          <Card className="border-brand-200 bg-brand-50/70">
            <CardBody className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink-900 text-matcha-300">
                <ClockIcon className="h-6 w-6" aria-hidden />
              </span>
              <div className="space-y-1.5">
                <h2 className="text-xl font-extrabold text-ink-900">
                  En attente des coordonnées de paiement
                </h2>
                <p className="text-sm leading-relaxed text-ink-700">
                  Vous avez accepté les conditions le{' '}
                  <strong className="font-bold text-ink-900">
                    {workflow.acceptedAt ? formatDateTime(workflow.acceptedAt) : '—'}
                  </strong>
                  . L’administration a reçu une notification et va saisir vos coordonnées pour le
                  règlement des {formatEuro(DEPOSIT_FEE_EUR)}. Dès qu’elles seront saisies, elles
                  apparaîtront ici avec l’espace pour uploader votre preuve de paiement.
                </p>
              </div>
            </CardBody>
          </Card>

          {sentEmail && <NotificationEmailCard email={sentEmail} />}
        </div>
      )}

      {/* Étape C : Coordonnées saisies par l'admin + Espace upload preuve de paiement */}
      {workflow?.status === 'coords_provided' && workflow.coordinates && (
        <div className="space-y-6">
          <PaymentCoordinatesCard
            coordinates={workflow.coordinates}
            providedAt={workflow.coordsProvidedAt}
          />

          <div className="rounded-3xl border border-ink-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg text-ink-900">Où vous en êtes</h2>
                <p className="mt-1 text-sm text-ink-600">
                  {readyCount} sur 3. Uploadez votre preuve de paiement et renseignez votre IBAN UE
                  pour le versement de la subvention.
                </p>
              </div>
              <p className="text-sm font-bold text-brand-700">Ensuite : vérification et virement</p>
            </div>
            <ul className="mt-4 grid gap-2 sm:grid-cols-3">
              {pieces.map((piece) => (
                <li
                  key={piece.label}
                  className="flex items-center gap-2 rounded-xl bg-ink-50 px-3 py-3 text-sm font-bold text-ink-800"
                >
                  <CheckCircleIcon
                    className={piece.ready ? 'h-4 w-4 text-emerald-600' : 'h-4 w-4 text-ink-300'}
                    aria-hidden
                  />
                  {piece.label}
                  <span className="sr-only">{piece.ready ? 'prêt' : 'manquant'}</span>
                </li>
              ))}
            </ul>
          </div>

          <form onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-6">
            <Card>
              <CardHeader
                title={`Uploader la preuve du paiement (${formatEuro(DEPOSIT_FEE_EUR)})`}
                description="Téléversez le reçu ou la capture de virement confirmant votre paiement sur les coordonnées ci-dessus, ainsi que votre RIB de réception."
              />
              <CardBody className="space-y-8">
                <Dropzone
                  label={`Preuve du paiement de ${formatEuro(DEPOSIT_FEE_EUR)}`}
                  hint="Reçu bancaire, avis d’opération ou capture PDF/image du virement effectué."
                  accept="application/pdf,image/*"
                  multiple={false}
                  dossierId={dossierId}
                  kind="deposit_receipt"
                  documents={depositReceipt}
                  onAdded={(document) => {
                    addDocument(document)
                    setErrors((current) => ({ ...current, depositReceipt: undefined }))
                  }}
                  onRemoved={dropDocument}
                  error={errors.depositReceipt}
                />
                <Dropzone
                  label="Justificatif de votre compte UE (RIB)"
                  hint="Relevé d’identité bancaire (RIB) de votre compte domicilié dans l’espace UE pour recevoir la subvention."
                  accept="application/pdf,image/*"
                  multiple={false}
                  dossierId={dossierId}
                  kind="account_proof"
                  documents={accountProof}
                  onAdded={(document) => {
                    addDocument(document)
                    setErrors((current) => ({ ...current, accountProof: undefined }))
                  }}
                  onRemoved={dropDocument}
                  error={errors.accountProof}
                />
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Votre compte UE pour recevoir la subvention"
                description="Compte ouvert à votre nom dans l’Union européenne, vers lequel la subvention sera virée."
              />
              <CardBody className="grid gap-6 sm:grid-cols-2">
                <Input
                  label="IBAN de votre compte UE"
                  placeholder="FR76 3000 6000 0112 3456 7890 189"
                  autoComplete="off"
                  spellCheck={false}
                  value={iban}
                  onChange={(event) => {
                    const next = groupIban(event.target.value)
                    setIban(next)
                    remember(next, bankName)
                    setErrors((current) => ({ ...current, iban: undefined }))
                  }}
                  onBlur={() => setErrors((current) => ({ ...current, iban: validateIban(iban) }))}
                  error={errors.iban}
                />
                <Input
                  label="Votre banque (espace UE)"
                  placeholder="Nom de l’établissement"
                  value={bankName}
                  onChange={(event) => {
                    const next = event.target.value
                    setBankName(next)
                    remember(iban, next)
                    setErrors((current) => ({ ...current, bankName: undefined }))
                  }}
                  onBlur={() => setErrors((current) => ({ ...current, bankName: validateBank(bankName) }))}
                  error={errors.bankName}
                  hint="Établissement bancaire domicilié dans l’Union européenne."
                />
              </CardBody>
            </Card>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-md text-sm leading-relaxed text-ink-600">
                Rappel : après financement, vous transmettez un compte rendu chaque mois et, après
                2 ans, vous reversez 15 % à nos organisations sociales.
              </p>
              <Button type="submit" size="lg" variant="matcha" loading={submitting}>
                <ShieldIcon className="h-4 w-4" aria-hidden />
                Envoyer ma preuve de paiement
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

function FundingStatus() {
  const dossier = useApplication((state) => state.dossier)
  const funding = useApplication((state) => state.funding)
  const documents = useApplication((state) => state.documents)
  const { forDossier } = usePaymentWorkflows()

  if (!funding || !dossier) return null
  const amount = dossier.amount ?? 0
  const proofs = documents.filter((file) => file.kind === 'deposit_receipt' || file.kind === 'account_proof')
  const sentEmail = getSentConditionsEmail(dossier.id)
  const workflow = forDossier(dossier.id)

  return (
    <div className="space-y-6">
      <div>
        <Badge tone="outline">Étape 3 sur 3</Badge>
        <h1 className="mt-4 text-3xl text-ink-900 sm:text-4xl">
          {dossier.status === 'financed' ? 'Recevez votre subvention.' : 'Suivez votre demande.'}
        </h1>
      </div>

      <ProofStatusCard
        status={dossier.status}
        submittedAt={funding.submitted_at ? formatDate(funding.submitted_at) : null}
        reviewNote={dossier.review_note}
        hasFunding
        guaranteeLabel={formatEuro(DEPOSIT_FEE_EUR)}
      />

      {workflow?.status === 'coords_provided' && workflow.coordinates && (
        <PaymentCoordinatesCard
          coordinates={workflow.coordinates}
          providedAt={workflow.coordsProvidedAt}
        />
      )}
      {sentEmail && <NotificationEmailCard email={sentEmail} />}
      <GuaranteeExplainer amountLabel={formatEuro(DEPOSIT_FEE_EUR)} compact />

      <Card>
        <CardHeader
          title="Compte déclaré (espace UE)"
          description="Compte destinataire de la subvention."
        />
        <CardBody className="space-y-6">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-bold text-ink-600">IBAN</dt>
              <dd className="mt-1 font-mono text-base font-semibold break-all text-ink-900">{funding.iban}</dd>
            </div>
            <div>
              <dt className="text-sm font-bold text-ink-600">Banque</dt>
              <dd className="mt-1 text-base font-semibold text-ink-900">{funding.bank_name}</dd>
            </div>
          </dl>
          <Dropzone
            label="Pièces transmises"
            readOnly
            dossierId={dossier.id}
            kind="deposit_receipt"
            documents={proofs}
            onAdded={() => undefined}
            onRemoved={() => undefined}
          />
          {dossier.status === 'financed' && (
            <p className="flex items-start gap-2 text-sm leading-relaxed text-ink-700">
              <MoneyIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
              L’ordre de virement de {formatEuro(amount)} a été émis vers ce compte UE. N’oubliez
              pas votre compte rendu mensuel.
            </p>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

export function Funding() {
  const dossier = useApplication((state) => state.dossier)
  if (!dossier) return null

  if (dossier.status === 'evaluated') {
    return <FundingForm amount={dossier.amount ?? 0} dossierId={dossier.id} />
  }

  return <FundingStatus />
}
