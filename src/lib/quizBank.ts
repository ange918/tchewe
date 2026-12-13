import type { PhaseOutcome, QuizQuestion } from './database.types'

export interface QuizQuestionWithAnswer extends QuizQuestion {
  phase: number
  answer_index: number
}

/**
 * Banque officielle des 10 questions d'évaluation en une seule étape (sans chronomètre).
 * Partagée par le mode démonstration local et utilisée comme repli si une base
 * distante exécute encore l'ancienne procédure multi-phases.
 */
export const SINGLE_STEP_QUIZ_BANK: QuizQuestionWithAnswer[] = [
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
    statement:
      'Quelles sont les conditions d’âge et de résidence requises pour bénéficier du financement ?',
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
    statement:
      'À quelle fréquence devez-vous transmettre un compte rendu d’avancement une fois financé ?',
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
    statement:
      'Quel engagement solidaire s’applique après les 2 premières années suivant le financement ?',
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
    statement:
      'Quel est le montant des frais de dépôt requis pour finaliser le dossier de financement ?',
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
    statement:
      'Comment recevez-vous la notification récapitulative de vos conditions après cette évaluation ?',
    options: [
      'Par e-mail directement après la validation de vos 10 réponses',
      'Par courrier postal sous 6 mois',
      'Aucune notification n’est envoyée',
    ],
    answer_index: 0,
    seconds: 0,
  },
]

export function getPublicQuizQuestions(): QuizQuestion[] {
  return SINGLE_STEP_QUIZ_BANK.map(({ question_id, ordinal, statement, options, seconds }) => ({
    question_id,
    ordinal,
    statement,
    options,
    seconds,
  }))
}

export function gradeLocalQuiz(answers: number[]): PhaseOutcome {
  let score = 0
  SINGLE_STEP_QUIZ_BANK.forEach((question, idx) => {
    if (answers[idx] === question.answer_index) score += 1
  })
  const total = SINGLE_STEP_QUIZ_BANK.length
  const passed = total > 0 && (score / total) * 100 >= 60
  return {
    passed,
    score,
    total,
    phase: 1,
    unlock_at: null,
  }
}
