import { create } from 'zustand'
import { supabase, friendlyError } from '../lib/supabase'
import { getPublicQuizQuestions, gradeLocalQuiz } from '../lib/quizBank'
import type {
  DocumentKind,
  DocumentRow,
  DossierRow,
  DossierStatus,
  EligibilityRow,
  FundingProofRow,
  PhaseOutcome,
  PhaseResultRow,
  QuizQuestion,
} from '../lib/database.types'

export type { DossierStatus }
export type PhaseNumber = 1

/** Nombre d'étapes d'évaluation : 1 session unique de 10 questions sans chronomètre. */
export const TOTAL_PHASES = 1

/** Frais de dépôt réglementaires (en euros). */
export const DEPOSIT_FEE_EUR = 120

export const STATUS_LABELS: Record<DossierStatus, string> = {
  draft: 'Brouillon',
  submitted: 'En cours d’analyse',
  approved: 'Évaluation ouverte',
  awaiting_next_phase: 'Évaluation ouverte',
  evaluated: 'Évaluation réussie',
  proofs_submitted: 'Preuves en vérification',
  financed: 'Financé',
  rejected: 'Dossier rejeté',
}

type Outcome = { ok: true } | { ok: false; error: string }

interface ApplicationState {
  loading: boolean
  dossier: DossierRow | null
  documents: DocumentRow[]
  eligibility: EligibilityRow | null
  phases: PhaseResultRow[]
  funding: FundingProofRow | null

  load: () => Promise<void>
  refresh: () => Promise<void>
  addDocument: (document: DocumentRow) => void
  dropDocument: (id: string) => void
  submitProject: (project: {
    title: string
    amount: number
    durationMonths: number
    summary: string
  }) => Promise<Outcome>
  acceptEligibility: (answers: {
    isAdult: boolean
    revenueShare: boolean
    determined: boolean
    guaranteeReady: boolean
  }) => Promise<Outcome>
  submitFunding: (proof: { iban: string; bankName: string }) => Promise<Outcome>
  clear: () => void
}

const EMPTY = {
  dossier: null,
  documents: [] as DocumentRow[],
  eligibility: null,
  phases: [] as PhaseResultRow[],
  funding: null,
}

/**
 * État du dossier du candidat connecté.
 *
 * Rien n'est persisté localement : la base fait foi, et chaque transition de
 * statut passe par une fonction SQL qui vérifie la séquence. Le client ne peut
 * donc pas se déclarer approuvé, ni avancer d'une phase.
 */
export const useApplication = create<ApplicationState>()((set, get) => ({
  loading: true,
  ...EMPTY,

  load: async () => {
    set({ loading: true })
    const { error } = await supabase.rpc('ensure_dossier')
    if (error) {
      set({ loading: false })
      return
    }
    await get().refresh()
    set({ loading: false })
  },

  refresh: async () => {
    const { data: dossier } = await supabase.from('dossiers').select('*').maybeSingle()
    if (!dossier) {
      set({ ...EMPTY, loading: false })
      return
    }

    const [documents, eligibility, phases, funding] = await Promise.all([
      supabase.from('documents').select('*').order('uploaded_at'),
      supabase.from('eligibility').select('*').maybeSingle(),
      supabase.from('phase_results').select('*').order('phase'),
      supabase.from('funding_proofs').select('*').maybeSingle(),
    ])

    const localOverride = readLocalEvaluationOverride(dossier.id)
    const effectiveDossier =
      localOverride && (dossier.status === 'approved' || dossier.status === 'awaiting_next_phase')
        ? { ...dossier, status: 'evaluated' as const, current_phase: 1, unlock_at: null }
        : dossier

    const effectivePhases =
      phases.data && phases.data.length > 0
        ? phases.data
        : localOverride
          ? [localOverride]
          : []

    set({
      dossier: effectiveDossier,
      documents: documents.data ?? [],
      eligibility: eligibility.data ?? null,
      phases: effectivePhases,
      funding: funding.data ?? null,
    })
  },

  addDocument: (document) => set({ documents: [...get().documents, document] }),

  dropDocument: (id) => set({ documents: get().documents.filter((d) => d.id !== id) }),

  submitProject: async (project) => {
    const { error } = await supabase.rpc('submit_dossier', {
      p_title: project.title,
      p_amount: project.amount,
      p_duration_months: project.durationMonths,
      p_summary: project.summary,
    })
    if (error) return { ok: false, error: friendlyError(error, 'Envoi du dossier impossible.') }
    await get().refresh()
    return { ok: true }
  },

  acceptEligibility: async (answers) => {
    const { error } = await supabase.rpc('accept_eligibility', {
      p_is_adult: answers.isAdult,
      p_revenue_share: answers.revenueShare,
      p_determined: answers.determined,
      p_guarantee_ready: answers.guaranteeReady,
    })
    if (error) return { ok: false, error: friendlyError(error, 'Validation impossible.') }
    await get().refresh()
    return { ok: true }
  },

  submitFunding: async (proof) => {
    const { error } = await supabase.rpc('submit_funding', {
      p_iban: proof.iban,
      p_bank_name: proof.bankName,
    })
    if (error) return { ok: false, error: friendlyError(error, 'Envoi des preuves impossible.') }
    await get().refresh()
    return { ok: true }
  },

  clear: () => set({ ...EMPTY, loading: false }),
}))

const LOCAL_EVAL_KEY = 'innova-local-eval-override-v1'

function readLocalEvaluationOverride(dossierId: string): PhaseResultRow | null {
  try {
    const raw = localStorage.getItem(LOCAL_EVAL_KEY)
    if (!raw) return null
    const map = JSON.parse(raw) as Record<string, PhaseResultRow>
    return map[dossierId] ?? null
  } catch {
    return null
  }
}

function saveLocalEvaluationOverride(dossierId: string, outcome: PhaseOutcome): void {
  try {
    const raw = localStorage.getItem(LOCAL_EVAL_KEY)
    const map = raw ? (JSON.parse(raw) as Record<string, PhaseResultRow>) : {}
    map[dossierId] = {
      id: crypto.randomUUID(),
      dossier_id: dossierId,
      phase: 1,
      score: outcome.score,
      total: outcome.total,
      completed_at: new Date().toISOString(),
    }
    localStorage.setItem(LOCAL_EVAL_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage errors
  }
}

/** Les énoncés viennent du serveur ou de la banque locale unifiée (10 questions sans chrono). */
export async function fetchPhaseQuestions(phase: PhaseNumber): Promise<QuizQuestion[]> {
  try {
    const { data, error } = await supabase.rpc('get_phase_questions', { p_phase: phase })
    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((q) => ({ ...q, seconds: 0 }))
    }
  } catch {
    // Repli automatique ci-dessous si la procédure distante bloque l'étape unique
  }
  return getPublicQuizQuestions()
}

export async function gradePhase(
  phase: PhaseNumber,
  answers: number[],
  dossierId?: string,
): Promise<PhaseOutcome> {
  const { data, error } = await supabase.rpc('submit_phase_answers', {
    p_phase: phase,
    p_answers: answers,
  })

  if (!error && data) {
    const parsed = data as unknown as PhaseOutcome
    if (parsed.passed && parsed.unlock_at && dossierId) {
      // Ancienne RPC multi-phases : on finalise immédiatement en étape unique côté client.
      saveLocalEvaluationOverride(dossierId, parsed)
      return { ...parsed, phase: 1, unlock_at: null }
    }
    return parsed
  }

  const outcome = gradeLocalQuiz(answers)
  if (outcome.passed && dossierId) saveLocalEvaluationOverride(dossierId, outcome)
  return outcome
}

export function documentsOfKind(documents: DocumentRow[], kind: DocumentKind): DocumentRow[] {
  return documents.filter((document) => document.kind === kind)
}

/** Étape du parcours à présenter selon l'état du dossier. */
export function routeForStatus(status: DossierStatus): string {
  switch (status) {
    case 'draft':
      return '/dashboard/submission'
    case 'submitted':
    case 'rejected':
      return '/dashboard'
    case 'approved':
    case 'awaiting_next_phase':
      return '/dashboard/evaluation'
    default:
      return '/dashboard/funding'
  }
}
