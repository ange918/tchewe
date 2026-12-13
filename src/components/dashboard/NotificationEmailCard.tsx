import { useState } from 'react'
import { ArrowRightIcon, CheckCircleIcon, ClockIcon, MailIcon } from '../ui/icons'
import { Button, ButtonLink } from '../ui/Button'
import { buildConditionsEmailText, type NotificationEmail } from '../../lib/notifications'
import { acceptFundingConditions, usePaymentWorkflows } from '../../lib/paymentWorkflow'
import { formatDateTime, formatEuro } from '../../lib/utils'
import { toast } from '../../lib/toast'
import { DEPOSIT_FEE_EUR } from '../../store/application'

/**
 * Aperçu structuré du courriel de notification envoyé au porteur
 * immédiatement après ses réponses aux 10 questions, avec bouton d'acceptation
 * des conditions qui notifie l'administration pour transmettre les coordonnées
 * de paiement des 120 €.
 */
export function NotificationEmailCard({
  email,
  showFundingLink = false,
}: {
  email: NotificationEmail
  showFundingLink?: boolean
}) {
  const [copied, setCopied] = useState(false)
  const { forDossier } = usePaymentWorkflows()
  const workflow = forDossier(email.dossierId)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildConditionsEmailText(email))
      setCopied(true)
      toast.success('Courriel copié', 'Le texte des conditions a été copié dans votre presse-papiers.')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Copie impossible', 'Sélectionnez le texte manuellement.')
    }
  }

  function handleAcceptConditions() {
    acceptFundingConditions({
      dossierId: email.dossierId,
      reference: email.reference,
      projectTitle: email.projectTitle,
      applicantName: email.recipientName,
      applicantEmail: email.recipientEmail,
      grantAmount: email.amount,
    })
    toast.success(
      'Conditions acceptées',
      'L’administration a reçu votre notification et va saisir vos coordonnées pour le paiement de 120 €.',
    )
  }

  const isAccepted = Boolean(workflow && workflow.status !== 'pending_acceptance')
  const hasCoords = workflow?.status === 'coords_provided'

  return (
    <article
      className="overflow-hidden rounded-3xl border border-ink-200/80 bg-white text-left"
      aria-label="Courriel de notification des conditions de financement"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 bg-ink-900 px-6 py-5 text-white">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-matcha-300 text-ink-900">
            <MailIcon className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <p className="text-xs font-bold text-matcha-300">Notification envoyée par e-mail</p>
            <h3 className="text-base font-extrabold tracking-[-0.02em] text-white sm:text-lg">
              {email.subject}
            </h3>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-matcha-300 px-3 py-1 text-xs font-extrabold text-ink-900">
          <CheckCircleIcon className="h-3.5 w-3.5" aria-hidden />
          {isAccepted ? 'Conditions acceptées' : 'Envoyé'}
        </span>
      </header>

      <div className="space-y-5 p-6">
        <dl className="grid gap-3 rounded-2xl bg-ink-50 p-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-bold text-ink-500">Destinataire</dt>
            <dd className="mt-1 truncate font-bold text-ink-900">{email.recipientEmail}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold text-ink-500">Référence dossier</dt>
            <dd className="mt-1 font-mono text-xs font-bold text-ink-900">{email.reference}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold text-ink-500">Date d’envoi</dt>
            <dd className="mt-1 font-semibold text-ink-800">{formatDateTime(email.sentAt)}</dd>
          </div>
        </dl>

        <div className="space-y-2 text-sm leading-relaxed text-ink-700">
          <p>
            Bonjour <strong className="font-bold text-ink-900">{email.recipientName}</strong>,
          </p>
          <p>
            Suite à vos réponses aux 10 questions pour votre projet{' '}
            <strong className="font-bold text-ink-900">« {email.projectTitle} »</strong>, voici les
            conditions officielles à remplir pour obtenir votre financement :
          </p>
        </div>

        <ol className="grid gap-3 sm:grid-cols-2">
          {email.conditions.map((condition, index) => {
            const isFee = index === email.conditions.length - 1
            return (
              <li
                key={condition.code}
                className={
                  isFee
                    ? 'rounded-2xl bg-matcha-200 p-4 text-ink-900 sm:col-span-2'
                    : 'rounded-2xl bg-brand-50 p-4 text-ink-900'
                }
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ink-900 text-xs font-extrabold text-matcha-300 tabular-nums">
                    {condition.code}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-ink-900">{condition.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-700">{condition.detail}</p>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>

        {/* Zone d'acceptation explicite des conditions */}
        {!isAccepted ? (
          <div className="flex flex-col gap-4 rounded-2xl bg-ink-900 p-5 text-white sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-lg">
              <p className="text-xs font-bold text-matcha-300">Étape requise</p>
              <p className="mt-1 text-base font-extrabold tracking-[-0.02em] text-white">
                Confirmez votre accord pour recevoir les coordonnées de paiement
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-300">
                En cliquant sur « Accepter les conditions », l’administration reçoit une notification
                pour vous transmettre les coordonnées de règlement des frais de dépôt de{' '}
                {formatEuro(DEPOSIT_FEE_EUR)}.
              </p>
            </div>
            <Button type="button" variant="matcha" size="lg" onClick={handleAcceptConditions}>
              <CheckCircleIcon className="h-4 w-4" aria-hidden />
              Accepter les conditions
            </Button>
          </div>
        ) : hasCoords ? (
          <div className="flex flex-col gap-4 rounded-2xl bg-matcha-200 p-5 text-ink-900 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-ink-900" aria-hidden />
              <div>
                <p className="text-sm font-extrabold text-ink-900">
                  Conditions acceptées — Coordonnées de paiement disponibles
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-800">
                  L’administration a saisi les coordonnées pour régler les{' '}
                  {formatEuro(DEPOSIT_FEE_EUR)}. Vous pouvez effectuer le paiement et téléverser votre
                  preuve dans votre espace Financement.
                </p>
              </div>
            </div>
            {showFundingLink && (
              <ButtonLink to="/dashboard/funding" variant="primary" size="md">
                Voir les coordonnées
                <ArrowRightIcon className="h-4 w-4" aria-hidden />
              </ButtonLink>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3 rounded-2xl bg-brand-100 p-5 text-ink-900 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <ClockIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-800" aria-hidden />
              <div>
                <p className="text-sm font-extrabold text-ink-900">
                  Conditions acceptées le{' '}
                  {workflow?.acceptedAt ? formatDateTime(workflow.acceptedAt) : '—'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-800">
                  L’administration vient d’être notifiée. Dès qu’elle aura saisi les coordonnées de
                  paiement pour les {formatEuro(DEPOSIT_FEE_EUR)}, elles apparaîtront dans votre
                  espace pour déposer votre preuve de paiement.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-4">
          <p className="text-xs text-ink-500">
            Ce récapitulatif reste disponible à tout moment dans votre espace porteur.
          </p>
          <Button type="button" variant="secondary" size="sm" onClick={() => void handleCopy()}>
            {copied ? 'Copié' : 'Copier le courriel'}
          </Button>
        </div>
      </div>
    </article>
  )
}
