/**
 * Règles et conditions officielles de financement INNOVA FUND.
 */

export const GUARANTEE_REMINDER =
  'Ces conditions vous sont officiellement notifiées par e-mail dès que vous avez répondu aux 10 questions.'

export const GUARANTEE_FAQ = {
  question: 'Quelles sont les conditions pour recevoir le financement ?',
  answer:
    'Cinq critères encadrent le versement : être majeur (18 ans+), résider dans l’espace UE, fournir un compte rendu chaque mois, commencer à verser 15 % à nos organisations sociales après 2 ans d’activité, et régler les frais de dépôt de 120 €.',
} as const

export const GUARANTEE_STEPS = [
  {
    title: 'Majorité & résidence UE',
    text: 'Être âgé d’au moins 18 ans et résider dans l’espace de l’Union européenne.',
  },
  {
    title: 'Suivi mensuel & 15 % après 2 ans',
    text: 'Faire un compte rendu chaque mois et verser 15 % après 2 ans à nos organisations sociales.',
  },
  {
    title: 'Frais de dépôt de 120 €',
    text: 'Régler les frais de dépôt réglementaires de 120 € et transmettre le justificatif.',
  },
] as const
