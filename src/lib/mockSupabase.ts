import type { AuthChangeEvent, Session, SupabaseClient } from '@supabase/supabase-js'
import type {
  Database,
  DocumentKind,
  DocumentRow,
  DossierRow,
  EligibilityRow,
  FundingProofRow,
  PhaseOutcome,
  PhaseResultRow,
  ProfileRow,
  QuizPhaseRow,
  QuizQuestion,
} from './database.types'

const STORAGE_KEY = 'innova-fund-mock-db-v1'

interface MockUserRecord {
  id: string
  email: string
  password: string
  profile: ProfileRow
}

interface MockQuizQuestionRecord extends QuizQuestion {
  phase: number
  answer_index: number
}

interface MockDb {
  users: MockUserRecord[]
  currentUserId: string | null
  dossiers: DossierRow[]
  documents: DocumentRow[]
  eligibility: EligibilityRow[]
  phase_results: PhaseResultRow[]
  funding_proofs: FundingProofRow[]
  nextRef: number
}

const QUIZ_PHASES: QuizPhaseRow[] = [
  {
    phase: 1,
    title: 'Évaluation unique — 10 questions',
    theme: 'Fondamentaux du projet, gestion financière, suivi mensuel et conformité',
    day: 'Étape unique',
  },
]

const QUIZ_QUESTIONS: MockQuizQuestionRecord[] = [
  {
    phase: 1,
    question_id: 'q1',
    ordinal: 1,
    statement: 'Quel élément doit figurer en priorité dans le résumé exécutif de votre projet ?',
    options: [
      'Le problème traité, la solution proposée et l’impact mesurable',
      'La liste exhaustive des congés de l’équipe fondatrice',
      'Des données financières sans lien avec le projet',
    ],
    answer_index: 0,
    seconds: 0,
  },
  {
    phase: 1,
    question_id: 'q2',
    ordinal: 2,
    statement: 'Quelles sont les conditions d’âge et de résidence requises pour bénéficier du financement ?',
    options: [
      'Être majeur et résider dans l’espace de l’Union européenne (UE)',
      'Avoir au moins 30 ans et résider hors UE',
      'Aucune condition d’âge ni de résidence',
    ],
    answer_index: 0,
    seconds: 0,
  },
  {
    phase: 1,
    question_id: 'q3',
    ordinal: 3,
    statement: 'À quelle fréquence devez-vous transmettre un compte rendu d’avancement une fois financé ?',
    options: [
      'Chaque mois',
      'Une fois tous les cinq ans',
      'Aucun compte rendu n’est demandé',
    ],
    answer_index: 0,
    seconds: 0,
  },
  {
    phase: 1,
    question_id: 'q4',
    ordinal: 4,
    statement: 'Quel engagement solidaire s’applique après les 2 premières années suivant le financement ?',
    options: [
      'Commencer à verser 15 % à nos organisations sociales partenaires',
      'Rembourser 100 % du capital dès le premier mois',
      'Aucun engagement social après le versement',
    ],
    answer_index: 0,
    seconds: 0,
  },
  {
    phase: 1,
    question_id: 'q5',
    ordinal: 5,
    statement: 'Quel est le montant des frais de dépôt requis pour finaliser le dossier de financement ?',
    options: ['120 €', '1 200 €', '0 € sans justificatif'],
    answer_index: 0,
    seconds: 0,
  },
  {
    phase: 1,
    question_id: 'q6',
    ordinal: 6,
    statement: 'Comment mesure-t-on l’adéquation entre un projet d’impact et son marché ?',
    options: [
      'Uniquement par l’intuition des fondateurs',
      'Par des retours utilisateurs et des besoins terrain vérifiés',
      'Par le nombre de pages du dossier',
    ],
    answer_index: 1,
    seconds: 0,
  },
  {
    phase: 1,
    question_id: 'q7',
    ordinal: 7,
    statement: 'Pourquoi séparer la trésorerie du projet de vos comptes personnels ?',
    options: [
      'Pour garantir la traçabilité des dépenses et la fiabilité du compte rendu mensuel',
      'Pour multiplier les frais bancaires',
      'Ce n’est pas utile en gestion de projet',
    ],
    answer_index: 0,
    seconds: 0,
  },
  {
    phase: 1,
    question_id: 'q8',
    ordinal: 8,
    statement: 'Quel document justifie chaque dépense réalisée avec la subvention ?',
    options: [
      'Une facture ou pièce comptable probante',
      'Une estimation orale',
      'Un brouillon interne non daté',
    ],
    answer_index: 0,
    seconds: 0,
  },
  {
    phase: 1,
    question_id: 'q9',
    ordinal: 9,
    statement: 'Que signifie une subvention non remboursable sous conditions ?',
    options: [
      'Les fonds ne sont pas remboursés si les engagements du programme sont respectés',
      'Un prêt bancaire classique à taux fixe',
      'Une avance à restituer sous 30 jours',
    ],
    answer_index: 0,
    seconds: 0,
  },
  {
    phase: 1,
    question_id: 'q10',
    ordinal: 10,
    statement: 'Comment recevez-vous la notification récapitulative de vos conditions après cette évaluation ?',
    options: [
      'Par e-mail directement après la validation de vos 10 réponses',
      'Par courrier postal sous 6 mois',
      'Aucune notification n’est envoyée',
    ],
    answer_index: 0,
    seconds: 0,
  },
]

function seedDb(): MockDb {
  const now = new Date().toISOString()
  const adminId = 'mock-admin-001'
  const demoCandidateId = 'mock-candidate-001'
  const demoDossierId = 'mock-dossier-001'

  return {
    users: [
      {
        id: adminId,
        email: 'admin@innova-fund.org',
        password: 'password123',
        profile: {
          id: adminId,
          first_name: 'Claire',
          last_name: 'Moreau',
          email: 'admin@innova-fund.org',
          birth_date: '1988-04-12',
          role: 'admin',
          created_at: now,
        },
      },
      {
        id: demoCandidateId,
        email: 'porteur@innova-fund.org',
        password: 'password123',
        profile: {
          id: demoCandidateId,
          first_name: 'Amadou',
          last_name: 'Diallo',
          email: 'porteur@innova-fund.org',
          birth_date: '1994-09-21',
          role: 'candidate',
          created_at: now,
        },
      },
    ],
    currentUserId: null,
    dossiers: [
      {
        id: demoDossierId,
        owner_id: demoCandidateId,
        reference: 'INF-2026-1001',
        status: 'submitted',
        title: 'Unité solaire de conservation maraîchère',
        amount: 120000,
        duration_months: 18,
        summary:
          'Déploiement de trois chambres froides alimentées par énergie solaire pour réduire les pertes post-récolte des coopératives maraîchères locales et augmenter les revenus des producteurs.',
        current_phase: 1,
        unlock_at: null,
        review_note: null,
        submitted_at: now,
        created_at: now,
        updated_at: now,
      },
    ],
    documents: [
      {
        id: 'mock-doc-001',
        dossier_id: demoDossierId,
        kind: 'project',
        storage_path: `${demoDossierId}/project/pitch-deck.pdf`,
        file_name: 'pitch-deck-maraicher.pdf',
        mime_type: 'application/pdf',
        size_bytes: 425120,
        uploaded_at: now,
      },
    ],
    eligibility: [],
    phase_results: [],
    funding_proofs: [],
    nextRef: 1002,
  }
}

function loadDb(): MockDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw) as MockDb
    }
  } catch {
    // Ignore storage errors and fall back to fresh seed
  }
  const initial = seedDb()
  saveDb(initial)
  return initial
}

function saveDb(db: MockDb): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // Ignore quota errors in ephemeral preview environments
  }
}

function makeSession(user: MockUserRecord): Session {
  return {
    access_token: `mock-token-${user.id}`,
    refresh_token: `mock-refresh-${user.id}`,
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: user.id,
      email: user.email,
      aud: 'authenticated',
      role: 'authenticated',
      app_metadata: {},
      user_metadata: {
        first_name: user.profile.first_name,
        last_name: user.profile.last_name,
        birth_date: user.profile.birth_date,
      },
      created_at: user.profile.created_at,
    },
  }
}

type AuthListener = (event: AuthChangeEvent, session: Session | null) => void

export function createMockSupabase(): SupabaseClient<Database> {
  const listeners = new Set<AuthListener>()
  const blobUrls = new Map<string, string>()

  function notify(event: AuthChangeEvent, session: Session | null) {
    for (const listener of listeners) {
      listener(event, session)
    }
  }

  function currentUser(db: MockDb): MockUserRecord | null {
    if (!db.currentUserId) return null
    return db.users.find((u) => u.id === db.currentUserId) ?? null
  }

  function makeBuilder(table: string) {
    const filters: Array<{ col: string; val: unknown }> = []
    let orderCol: string | null = null
    let orderAsc = true
    let mode: 'select' | 'insert' | 'delete' = 'select'
    let insertPayload: Record<string, unknown> | null = null
    let selectCols = '*'

    const execute = async (): Promise<{ data: unknown; error: { message: string } | null }> => {
      const db = loadDb()
      const user = currentUser(db)

      if (mode === 'insert' && table === 'documents' && insertPayload) {
        const now = new Date().toISOString()
        const doc: DocumentRow = {
          id: crypto.randomUUID(),
          dossier_id: String(insertPayload.dossier_id),
          kind: insertPayload.kind as DocumentKind,
          storage_path: String(insertPayload.storage_path),
          file_name: String(insertPayload.file_name),
          mime_type: (insertPayload.mime_type as string | null) ?? null,
          size_bytes: (insertPayload.size_bytes as number | null) ?? null,
          uploaded_at: now,
        }
        db.documents.push(doc)
        saveDb(db)
        return { data: doc, error: null }
      }

      if (mode === 'delete' && table === 'documents') {
        const idFilter = filters.find((f) => f.col === 'id')
        if (idFilter) {
          db.documents = db.documents.filter((d) => d.id !== idFilter.val)
          saveDb(db)
        }
        return { data: null, error: null }
      }

      let rows: Record<string, unknown>[] = []

      if (table === 'profiles') {
        const visible =
          user?.profile.role === 'admin'
            ? db.users.map((u) => u.profile)
            : user
              ? [user.profile]
              : []
        rows = visible as unknown as Record<string, unknown>[]
      } else if (table === 'dossiers') {
        const isEmbedded = selectCols.includes('profiles(')
        const visible =
          user?.profile.role === 'admin'
            ? db.dossiers
            : user
              ? db.dossiers.filter((d) => d.owner_id === user.id)
              : []

        rows = visible.map((dossier) => {
          if (!isEmbedded) return dossier as unknown as Record<string, unknown>
          const owner = db.users.find((u) => u.id === dossier.owner_id)?.profile ?? null
          return {
            ...dossier,
            profiles: owner
              ? { first_name: owner.first_name, last_name: owner.last_name, email: owner.email }
              : null,
            documents: db.documents.filter((doc) => doc.dossier_id === dossier.id),
            eligibility: db.eligibility.find((el) => el.dossier_id === dossier.id) ?? null,
            phase_results: db.phase_results.filter((pr) => pr.dossier_id === dossier.id),
            funding_proofs: db.funding_proofs.find((fp) => fp.dossier_id === dossier.id) ?? null,
          }
        })
      } else if (table === 'documents') {
        const myDossier = user ? db.dossiers.find((d) => d.owner_id === user.id) : null
        const visible =
          user?.profile.role === 'admin'
            ? db.documents
            : myDossier
              ? db.documents.filter((d) => d.dossier_id === myDossier.id)
              : []
        rows = visible as unknown as Record<string, unknown>[]
      } else if (table === 'eligibility') {
        const myDossier = user ? db.dossiers.find((d) => d.owner_id === user.id) : null
        const visible = myDossier
          ? db.eligibility.filter((e) => e.dossier_id === myDossier.id)
          : []
        rows = visible as unknown as Record<string, unknown>[]
      } else if (table === 'phase_results') {
        const myDossier = user ? db.dossiers.find((d) => d.owner_id === user.id) : null
        const visible = myDossier
          ? db.phase_results.filter((r) => r.dossier_id === myDossier.id)
          : []
        rows = visible as unknown as Record<string, unknown>[]
      } else if (table === 'funding_proofs') {
        const myDossier = user ? db.dossiers.find((d) => d.owner_id === user.id) : null
        const visible = myDossier
          ? db.funding_proofs.filter((f) => f.dossier_id === myDossier.id)
          : []
        rows = visible as unknown as Record<string, unknown>[]
      } else if (table === 'quiz_phases') {
        rows = QUIZ_PHASES as unknown as Record<string, unknown>[]
      }

      for (const f of filters) {
        rows = rows.filter((r) => r[f.col] === f.val)
      }

      if (orderCol) {
        const col = orderCol
        rows = [...rows].sort((a, b) => {
          const av = a[col]
          const bv = b[col]
          if (av == null && bv == null) return 0
          if (av == null) return 1
          if (bv == null) return -1
          if (av < bv) return orderAsc ? -1 : 1
          if (av > bv) return orderAsc ? 1 : -1
          return 0
        })
      }

      return { data: rows, error: null }
    }

    const builder = {
      select(cols = '*') {
        selectCols = cols
        return builder
      },
      insert(payload: Record<string, unknown>) {
        mode = 'insert'
        insertPayload = payload
        return builder
      },
      delete() {
        mode = 'delete'
        return builder
      },
      eq(col: string, val: unknown) {
        filters.push({ col, val })
        return builder
      },
      order(col: string, opts?: { ascending?: boolean }) {
        orderCol = col
        orderAsc = opts?.ascending ?? true
        return builder
      },
      async maybeSingle() {
        const res = await execute()
        const arr = Array.isArray(res.data) ? res.data : []
        return { data: arr[0] ?? null, error: res.error }
      },
      async single() {
        const res = await execute()
        if (Array.isArray(res.data)) {
          return { data: res.data[0] ?? null, error: res.error }
        }
        return res
      },
      then<TResult1 = { data: unknown; error: { message: string } | null }, TResult2 = never>(
        onfulfilled?: ((value: { data: unknown; error: { message: string } | null }) => TResult1 | PromiseLike<TResult1>) | null,
        onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
      ) {
        return execute().then(onfulfilled, onrejected)
      },
    }

    return builder
  }

  const client = {
    auth: {
      async getSession() {
        const db = loadDb()
        const user = currentUser(db)
        return { data: { session: user ? makeSession(user) : null }, error: null }
      },
      onAuthStateChange(callback: AuthListener) {
        listeners.add(callback)
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                listeners.delete(callback)
              },
            },
          },
        }
      },
      async signUp({
        email,
        password,
        options,
      }: {
        email: string
        password: string
        options?: { data?: { first_name?: string; last_name?: string; birth_date?: string } }
      }) {
        const db = loadDb()
        const normalized = email.trim().toLowerCase()
        if (db.users.some((u) => u.email === normalized)) {
          return {
            data: { user: null, session: null },
            error: { message: 'User already registered' },
          }
        }
        const now = new Date().toISOString()
        const id = crypto.randomUUID()
        const record: MockUserRecord = {
          id,
          email: normalized,
          password,
          profile: {
            id,
            first_name: options?.data?.first_name ?? 'Porteur',
            last_name: options?.data?.last_name ?? 'Projet',
            email: normalized,
            birth_date: options?.data?.birth_date ?? null,
            role: 'candidate',
            created_at: now,
          },
        }
        db.users.push(record)
        db.currentUserId = id
        saveDb(db)
        const session = makeSession(record)
        notify('SIGNED_IN', session)
        return { data: { user: session.user, session }, error: null }
      },
      async signInWithPassword({ email, password }: { email: string; password: string }) {
        const db = loadDb()
        const normalized = email.trim().toLowerCase()
        const user = db.users.find((u) => u.email === normalized && u.password === password)
        if (!user) {
          return {
            data: { user: null, session: null },
            error: { message: 'Invalid login credentials' },
          }
        }
        db.currentUserId = user.id
        saveDb(db)
        const session = makeSession(user)
        notify('SIGNED_IN', session)
        return { data: { user: session.user, session }, error: null }
      },
      async resetPasswordForEmail() {
        return { data: {}, error: null }
      },
      async updateUser({ password }: { password?: string }) {
        const db = loadDb()
        const user = currentUser(db)
        if (!user) return { data: { user: null }, error: { message: 'Session expirée.' } }
        if (password) {
          user.password = password
          saveDb(db)
        }
        return { data: { user: makeSession(user).user }, error: null }
      },
      async signOut() {
        const db = loadDb()
        db.currentUserId = null
        saveDb(db)
        notify('SIGNED_OUT', null)
        return { error: null }
      },
    },
    from(table: string) {
      return makeBuilder(table)
    },
    async rpc(fn: string, args: Record<string, unknown> = {}) {
      const db = loadDb()
      const user = currentUser(db)
      if (!user) {
        return { data: null, error: { message: 'Authentification requise' } }
      }
      const now = new Date().toISOString()

      if (fn === 'ensure_dossier') {
        let dossier = db.dossiers.find((d) => d.owner_id === user.id)
        if (!dossier) {
          dossier = {
            id: crypto.randomUUID(),
            owner_id: user.id,
            reference: `INF-2026-${db.nextRef++}`,
            status: 'draft',
            title: null,
            amount: null,
            duration_months: null,
            summary: null,
            current_phase: 1,
            unlock_at: null,
            review_note: null,
            submitted_at: null,
            created_at: now,
            updated_at: now,
          }
          db.dossiers.push(dossier)
          saveDb(db)
        }
        return { data: dossier, error: null }
      }

      if (fn === 'submit_dossier') {
        const dossier = db.dossiers.find((d) => d.owner_id === user.id)
        if (!dossier) return { data: null, error: { message: 'Aucun dossier pour ce compte' } }
        dossier.title = String(args.p_title ?? '').trim()
        dossier.amount = Number(args.p_amount ?? 0)
        dossier.duration_months = Number(args.p_duration_months ?? 12)
        dossier.summary = String(args.p_summary ?? '').trim()
        dossier.status = 'submitted'
        dossier.review_note = null
        dossier.submitted_at = now
        dossier.updated_at = now
        saveDb(db)
        return { data: dossier, error: null }
      }

      if (fn === 'accept_eligibility') {
        const dossier = db.dossiers.find((d) => d.owner_id === user.id)
        if (!dossier) return { data: null, error: { message: 'Aucun dossier pour ce compte' } }
        const row: EligibilityRow = {
          dossier_id: dossier.id,
          is_adult: Boolean(args.p_is_adult),
          revenue_share: Boolean(args.p_revenue_share),
          determined: Boolean(args.p_determined),
          guarantee_ready: Boolean(args.p_guarantee_ready),
          accepted_at: now,
        }
        db.eligibility = db.eligibility.filter((e) => e.dossier_id !== dossier.id)
        db.eligibility.push(row)
        saveDb(db)
        return { data: row, error: null }
      }

      if (fn === 'get_phase_questions') {
        const phase = Number(args.p_phase ?? 1)
        const questions: QuizQuestion[] = QUIZ_QUESTIONS.filter((q) => q.phase === phase)
          .sort((a, b) => a.ordinal - b.ordinal)
          .map(({ question_id, ordinal, statement, options, seconds }) => ({
            question_id,
            ordinal,
            statement,
            options,
            seconds,
          }))
        return { data: questions, error: null }
      }

      if (fn === 'submit_phase_answers') {
        const dossier = db.dossiers.find((d) => d.owner_id === user.id)
        if (!dossier) return { data: null, error: { message: 'Aucun dossier pour ce compte' } }
        const phase = Number(args.p_phase ?? 1)
        const answers = Array.isArray(args.p_answers) ? (args.p_answers as number[]) : []
        const bank = QUIZ_QUESTIONS.filter((q) => q.phase === phase).sort(
          (a, b) => a.ordinal - b.ordinal,
        )
        let score = 0
        bank.forEach((q, idx) => {
          if (answers[idx] === q.answer_index) score += 1
        })
        const total = bank.length
        const passed = total > 0 && (score / total) * 100 >= 60

        if (passed) {
          db.phase_results = db.phase_results.filter((r) => r.dossier_id !== dossier.id)
          db.phase_results.push({
            id: crypto.randomUUID(),
            dossier_id: dossier.id,
            phase: 1,
            score,
            total,
            completed_at: now,
          })
          dossier.status = 'evaluated'
          dossier.current_phase = 1
          dossier.unlock_at = null
          dossier.updated_at = now
          saveDb(db)
        }

        const outcome: PhaseOutcome = {
          passed,
          score,
          total,
          phase: 1,
          unlock_at: null,
        }
        return { data: outcome, error: null }
      }

      if (fn === 'submit_funding') {
        const dossier = db.dossiers.find((d) => d.owner_id === user.id)
        if (!dossier) return { data: null, error: { message: 'Aucun dossier pour ce compte' } }
        const proof: FundingProofRow = {
          dossier_id: dossier.id,
          iban: String(args.p_iban ?? '').replace(/\s+/g, '').toUpperCase(),
          bank_name: String(args.p_bank_name ?? '').trim(),
          submitted_at: now,
        }
        db.funding_proofs = db.funding_proofs.filter((f) => f.dossier_id !== dossier.id)
        db.funding_proofs.push(proof)
        dossier.status = 'proofs_submitted'
        dossier.updated_at = now
        saveDb(db)
        return { data: proof, error: null }
      }

      if (fn === 'approve_dossier') {
        if (user.profile.role !== 'admin') {
          return { data: null, error: { message: 'Réservé aux administrateurs' } }
        }
        const dossier = db.dossiers.find((d) => d.id === args.p_dossier_id)
        if (!dossier) return { data: null, error: { message: 'Dossier introuvable' } }
        dossier.status = 'approved'
        dossier.current_phase = 1
        dossier.unlock_at = null
        dossier.review_note = null
        dossier.updated_at = now
        saveDb(db)
        return { data: dossier, error: null }
      }

      if (fn === 'reject_dossier') {
        if (user.profile.role !== 'admin') {
          return { data: null, error: { message: 'Réservé aux administrateurs' } }
        }
        const dossier = db.dossiers.find((d) => d.id === args.p_dossier_id)
        if (!dossier) return { data: null, error: { message: 'Dossier introuvable' } }
        dossier.status = 'rejected'
        dossier.review_note = String(args.p_note ?? '').trim()
        dossier.updated_at = now
        saveDb(db)
        return { data: dossier, error: null }
      }

      if (fn === 'validate_funding') {
        if (user.profile.role !== 'admin') {
          return { data: null, error: { message: 'Réservé aux administrateurs' } }
        }
        const dossier = db.dossiers.find((d) => d.id === args.p_dossier_id)
        if (!dossier) return { data: null, error: { message: 'Dossier introuvable' } }
        dossier.status = 'financed'
        dossier.updated_at = now
        saveDb(db)
        return { data: dossier, error: null }
      }

      return { data: null, error: { message: `Fonction RPC inconnue : ${fn}` } }
    },
    storage: {
      registerMockFile(path: string, file: File) {
        const objectUrl = URL.createObjectURL(file)
        blobUrls.set(path, objectUrl)
      },
      from(_bucket: string) {
        return {
          async remove(paths: string[]) {
            for (const p of paths) {
              const url = blobUrls.get(p)
              if (url) {
                URL.revokeObjectURL(url)
                blobUrls.delete(p)
              }
            }
            return { data: [], error: null }
          },
          async createSignedUrl(path: string, _expiresIn: number) {
            const url = blobUrls.get(path)
            if (!url) {
              return { data: null, error: { message: 'Aperçu local indisponible' } }
            }
            return { data: { signedUrl: url }, error: null }
          },
        }
      },
    },
  }

  return client as unknown as SupabaseClient<Database>
}
