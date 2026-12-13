import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CheckIcon, CloseIcon, MailIcon } from '../ui/icons'
import { Link } from 'react-router-dom'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Textarea } from '../ui/Field'
import { DocumentTabs, DocumentViewer } from './DocumentViewer'
import { formatDate, formatEuro } from '../../lib/utils'
import { usePaymentWorkflows } from '../../lib/paymentWorkflow'
import { DEPOSIT_FEE_EUR, STATUS_LABELS } from '../../store/application'
import type { AdminDossier } from '../../hooks/useDossiers'

/** Fiche de révision : pièces jointes, résumé et décision d'instruction. */
export function DossierDrawer({
  dossier,
  onClose,
  onApprove,
  onReject,
}: {
  dossier: AdminDossier
  onClose: () => void
  onApprove: (dossier: AdminDossier) => void
  onReject: (dossier: AdminDossier, note: string) => void
}) {
  const reduced = useReducedMotion()
  const [activeDoc, setActiveDoc] = useState(dossier.documents.find((d) => d.kind === 'project')?.id ?? '')
  const [rejecting, setRejecting] = useState(false)
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState<string>()

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const { forDossier } = usePaymentWorkflows()
  const workflow = forDossier(dossier.id)
  const projectDocuments = dossier.documents.filter((d) => d.kind === 'project')
  const identityDocuments = dossier.documents.filter((d) => d.kind === 'identity')
  const file = projectDocuments.find((item) => item.id === activeDoc)
  const pending = dossier.status === 'submitted'

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`Dossier ${dossier.reference}`}>
      <motion.button
        type="button"
        aria-label="Fermer la fiche"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 bg-ink-900/40 backdrop-blur-[2px]"
      />

      <motion.aside
        initial={reduced ? { opacity: 0 } : { x: '100%' }}
        animate={reduced ? { opacity: 1 } : { x: 0 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-ink-100 p-5 sm:p-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="outline">{dossier.reference}</Badge>
              <Badge
                tone={
                  dossier.status === 'rejected'
                    ? 'danger'
                    : dossier.status === 'financed'
                      ? 'success'
                      : dossier.status === 'submitted' || dossier.status === 'proofs_submitted'
                        ? 'warning'
                        : 'brand'
                }
              >
                {STATUS_LABELS[dossier.status]}
              </Badge>
                          </div>
            <h2 className="mt-3 truncate text-xl font-extrabold tracking-[-0.025em] text-ink-900">
              {dossier.title}
            </h2>
            <p className="mt-1 text-sm text-ink-500">
              {dossier.applicant} · {dossier.email}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="rounded-full p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-900"
          >
            <CloseIcon className="h-5 w-5" aria-hidden />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Montant', value: formatEuro(dossier.amount ?? 0) },
              { label: 'Frais de dépôt', value: formatEuro(DEPOSIT_FEE_EUR) },
              { label: 'Durée', value: `${dossier.duration_months} mois` },
              { label: 'Déposé le', value: dossier.submitted_at ? formatDate(dossier.submitted_at) : '—' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-ink-50 p-3.5">
                <dt className="text-[0.65rem] font-bold tracking-[0.08em] text-ink-400 uppercase">
                  {item.label}
                </dt>
                <dd className="mt-1 text-sm font-extrabold text-ink-900">{item.value}</dd>
              </div>
            ))}
          </dl>

          <section>
            <h3 className="text-sm font-extrabold tracking-[-0.01em] text-ink-900">Résumé exécutif</h3>
            <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-ink-600">
              {dossier.summary}
            </p>
          </section>

          {dossier.phases.length > 0 && (
            <section>
              <h3 className="text-sm font-extrabold tracking-[-0.01em] text-ink-900">
                Résultats d’évaluation
              </h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {dossier.phases.map((phase) => (
                  <li key={phase.phase}>
                    <Badge tone="success">
                      Évaluation — {phase.score}/{phase.total}
                    </Badge>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {workflow && (
            <section className="rounded-2xl bg-brand-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden />
                  <div>
                    <h3 className="text-sm font-extrabold text-ink-900">
                      {workflow.status === 'awaiting_admin_coords'
                        ? 'Conditions acceptées — Coordonnées demandées'
                        : 'Coordonnées de paiement transmises'}
                    </h3>
                    <p className="mt-0.5 text-xs text-ink-600">
                      {workflow.status === 'awaiting_admin_coords'
                        ? 'Ce porteur attend vos coordonnées bancaires pour régler les 120 €.'
                        : `IBAN envoyé : ${workflow.coordinates?.iban ?? '—'}`}
                    </p>
                  </div>
                </div>
                <Link
                  to="/admin/paiements"
                  onClick={onClose}
                  className="inline-flex h-9 items-center rounded-full bg-ink-900 px-4 text-xs font-extrabold whitespace-nowrap text-matcha-300 transition hover:bg-ink-800"
                >
                  {workflow.status === 'awaiting_admin_coords'
                    ? 'Saisir les coordonnées'
                    : 'Voir / modifier'}
                </Link>
              </div>
            </section>
          )}

          {dossier.eligibility && (
            <section>
              <h3 className="text-sm font-extrabold tracking-[-0.01em] text-ink-900">
                Conditions acceptées
              </h3>
              <ul className="mt-2 space-y-1.5">
                {[
                  { label: 'Majorité (18 ans ou plus)', ok: dossier.eligibility.is_adult },
                  { label: 'Résidence dans l’espace UE', ok: dossier.eligibility.determined },
                  { label: 'Compte rendu mensuel et 15 % après 2 ans aux organisations sociales', ok: dossier.eligibility.revenue_share },
                  { label: 'Frais de dépôt de 120 € acceptés', ok: dossier.eligibility.guarantee_ready },
                ].map((item) => (
                  <li key={item.label} className="flex items-center gap-2.5 text-sm text-ink-700">
                    {item.ok ? (
                      <CheckIcon className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                    ) : (
                      <CloseIcon className="h-4 w-4 shrink-0 text-rose-500" aria-hidden />
                    )}
                    {item.label}
                  </li>
                ))}
              </ul>

              {identityDocuments.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-bold tracking-[0.08em] text-ink-400 uppercase">
                    Pièce d’identité
                  </p>
                  <div className="mt-2">
                    <DocumentViewer file={identityDocuments[0]} className="h-64" />
                  </div>
                </div>
              )}
            </section>
          )}

          <section>
            <h3 className="text-sm font-extrabold tracking-[-0.01em] text-ink-900">
              Pièces jointes ({projectDocuments.length})
            </h3>
            {projectDocuments.length > 0 ? (
              <div className="mt-3 space-y-3">
                <DocumentTabs files={projectDocuments} activeId={activeDoc} onSelect={setActiveDoc} />
                {file && <DocumentViewer file={file} className="h-96" />}
              </div>
            ) : (
              <p className="mt-2 text-sm text-ink-500">Aucune pièce jointe.</p>
            )}
          </section>

          {dossier.review_note && (
            <section className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
              <h3 className="text-sm font-extrabold text-ink-900">Motif du rejet</h3>
              <p className="mt-1 text-sm text-ink-600">{dossier.review_note}</p>
            </section>
          )}
        </div>

        {pending && (
          <footer className="border-t border-ink-100 bg-ink-50/60 p-5 sm:p-6">
            {rejecting ? (
              <div className="space-y-3">
                <Textarea
                  label="Motif du rejet"
                  placeholder="Expliquez au porteur ce qui manque ou ce qui ne correspond pas aux critères."
                  value={note}
                  onChange={(event) => {
                    setNote(event.target.value)
                    setNoteError(undefined)
                  }}
                  error={noteError}
                  className="min-h-24"
                />
                <div className="flex gap-2">
                  <Button
                    variant="danger"
                    onClick={() => {
                      if (note.trim().length < 10) {
                        setNoteError('Indiquez un motif d’au moins 10 caractères.')
                        return
                      }
                      onReject(dossier, note.trim())
                    }}
                  >
                    Confirmer le rejet
                  </Button>
                  <Button variant="ghost" onClick={() => setRejecting(false)}>
                    Annuler
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button size="lg" onClick={() => onApprove(dossier)} className="flex-1">
                  <CheckIcon className="h-4 w-4" aria-hidden />
                  Approuver le dossier
                </Button>
                <Button size="lg" variant="danger" onClick={() => setRejecting(true)}>
                  Rejeter
                </Button>
              </div>
            )}
            <p className="mt-3 text-xs leading-relaxed text-ink-500">
              L’approbation déclenche l’envoi du courriel au porteur et ouvre la première session
              d’évaluation dans son espace.
            </p>
          </footer>
        )}
      </motion.aside>
    </div>
  )
}
