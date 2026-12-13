import { useState } from 'react'
import { CheckCircleIcon, ReceiptIcon } from '../ui/icons'
import { Button } from '../ui/Button'
import type { PaymentCoordinates } from '../../lib/paymentWorkflow'
import { formatDateTime, formatEuro } from '../../lib/utils'
import { toast } from '../../lib/toast'

/**
 * Carte affichant au porteur les coordonnées bancaires saisies par l'administration
 * afin qu'il effectue le règlement des 120 € et dépose sa preuve de paiement.
 */
export function PaymentCoordinatesCard({
  coordinates,
  providedAt,
}: {
  coordinates: PaymentCoordinates
  providedAt: string | null
}) {
  const [copiedField, setCopiedField] = useState<'iban' | 'ref' | null>(null)

  async function copyText(value: string, field: 'iban' | 'ref', label: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(field)
      toast.success(`${label} copié`, 'Collé dans votre presse-papiers.')
      setTimeout(() => setCopiedField(null), 2000)
    } catch {
      toast.error('Copie impossible', 'Sélectionnez le texte manuellement.')
    }
  }

  return (
    <section
      className="overflow-hidden rounded-3xl border border-ink-200/80 bg-white"
      aria-label="Coordonnées de paiement des frais de dépôt"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 bg-ink-900 px-6 py-5 text-white">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-matcha-300 text-ink-900">
            <ReceiptIcon className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <p className="text-xs font-bold text-matcha-300">Coordonnées officielles de paiement</p>
            <h2 className="text-lg font-extrabold tracking-[-0.02em] text-white">
              Réglez les frais de dépôt de {formatEuro(coordinates.amountEur)}
            </h2>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-matcha-300 px-3 py-1 text-xs font-extrabold text-ink-900">
          <CheckCircleIcon className="h-3.5 w-3.5" aria-hidden />
          Coordonnées transmises
        </span>
      </header>

      <div className="space-y-5 p-6">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-ink-50 p-4">
            <dt className="text-xs font-bold text-ink-500">Bénéficiaire</dt>
            <dd className="mt-1 text-sm font-extrabold text-ink-900">{coordinates.beneficiary}</dd>
          </div>
          <div className="rounded-2xl bg-ink-50 p-4">
            <dt className="text-xs font-bold text-ink-500">Banque / Établissement</dt>
            <dd className="mt-1 text-sm font-extrabold text-ink-900">{coordinates.bankName}</dd>
          </div>
          <div className="rounded-2xl bg-brand-50 p-4 sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <dt className="text-xs font-bold text-brand-800">IBAN de réception</dt>
                <dd className="mt-1 font-mono text-sm font-extrabold break-all text-ink-900 sm:text-base">
                  {coordinates.iban}
                </dd>
              </div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => void copyText(coordinates.iban, 'iban', 'IBAN')}
              >
                {copiedField === 'iban' ? 'IBAN copié' : 'Copier l’IBAN'}
              </Button>
            </div>
          </div>
          <div className="rounded-2xl bg-ink-50 p-4">
            <dt className="text-xs font-bold text-ink-500">BIC / SWIFT</dt>
            <dd className="mt-1 font-mono text-sm font-extrabold text-ink-900">
              {coordinates.bic || '—'}
            </dd>
          </div>
          <div className="rounded-2xl bg-matcha-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <dt className="text-xs font-bold text-ink-800">Motif / Référence à indiquer</dt>
                <dd className="mt-1 font-mono text-sm font-extrabold text-ink-900">
                  {coordinates.paymentReference}
                </dd>
              </div>
              <Button
                type="button"
                size="sm"
                variant="primary"
                onClick={() => void copyText(coordinates.paymentReference, 'ref', 'Motif')}
              >
                {copiedField === 'ref' ? 'Copié' : 'Copier'}
              </Button>
            </div>
          </div>
        </dl>

        {coordinates.instructions.trim() && (
          <div className="rounded-2xl border border-ink-200 bg-ink-50/70 p-4 text-sm leading-relaxed text-ink-700">
            <p className="text-xs font-bold text-ink-900">Instructions de l’administration</p>
            <p className="mt-1 whitespace-pre-line">{coordinates.instructions}</p>
          </div>
        )}

        <p className="text-xs text-ink-500">
          {providedAt
            ? `Coordonnées transmises le ${formatDateTime(providedAt)}. `
            : ''}
          Effectuez le règlement de {formatEuro(coordinates.amountEur)} sur ces coordonnées, puis
          téléversez votre preuve de paiement juste ci-dessous.
        </p>
      </div>
    </section>
  )
}
