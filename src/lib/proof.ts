import type { DossierStatus } from './database.types'

/**
 * Lecture visuelle de la preuve de garantie, à partir des statuts déjà
 * stockés. Il n'existe pas de statut « preuve rejetée » distinct : un rejet
 * passe par le dossier (`rejected`) et son motif (`review_note`).
 */
export type ProofVisual =
  | { kind: 'later'; title: string; detail: string }
  | { kind: 'todo'; title: string; detail: string }
  | { kind: 'pending'; title: string; detail: string }
  | { kind: 'validated'; title: string; detail: string }
  | { kind: 'rejected'; title: string; detail: string; reason: string }

export function proofVisual(input: {
  status: DossierStatus
  submittedAt: string | null
  reviewNote: string | null
  hasFunding: boolean
  guaranteeLabel: string
}): ProofVisual {
  if (input.status === 'financed') {
    return {
      kind: 'validated',
      title: 'Dossier financé',
      detail:
        'L’administration a validé votre justificatif des frais de dépôt (120 €). L’ordre de virement de la subvention a été émis vers votre compte UE.',
    }
  }

  if (input.status === 'proofs_submitted') {
    return {
      kind: 'pending',
      title: 'Justificatif en vérification',
      detail: input.submittedAt
        ? `Transmis le ${input.submittedAt}. L’administration vérifie le justificatif des frais de dépôt (${input.guaranteeLabel}) et votre IBAN UE.`
        : `L’administration vérifie le justificatif des frais de dépôt (${input.guaranteeLabel}) et votre IBAN UE.`,
    }
  }

  if (input.status === 'rejected' && input.hasFunding) {
    return {
      kind: 'rejected',
      title: 'Pièces non retenues',
      detail: 'Le justificatif transmis n’a pas pu être validé par le pôle d’audit.',
      reason: input.reviewNote?.trim() || 'Aucun motif n’a été précisé par l’administration.',
    }
  }

  if (input.status === 'evaluated') {
    return {
      kind: 'todo',
      title: 'Frais de dépôt de 120 € à justifier',
      detail: `Réglez les frais de dépôt de ${input.guaranteeLabel}, puis transmettez le reçu et votre IBAN dans l’espace UE.`,
    }
  }

  return {
    kind: 'later',
    title: 'Justificatif pas encore demandé',
    detail: 'Cette étape s’ouvrira dès que vous aurez répondu aux 10 questions d’évaluation.',
  }
}
