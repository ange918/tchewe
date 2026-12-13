import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowRightIcon, InfoIcon } from '../ui/icons'
import { ButtonLink } from '../ui/Button'
import { SectionKicker, WavyAccent } from '../ui/WavyAccent'
import { Reveal } from '../ui/motion'
import { GUARANTEE_FAQ } from '../../lib/guarantee'

export interface FAQItem {
  id: string
  question: string
  answer: string
  category: 'financement' | 'evaluation' | 'garantie' | 'candidature'
}

const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'non-remboursable',
    category: 'financement',
    question: 'La subvention INNOVA FUND doit-elle être remboursée ?',
    answer:
      'Non. Il s’agit d’une subvention d’amorçage non remboursable comprise entre 2 000 € et 650 000 €. Dès lors que vous respectez le compte rendu mensuel et l’engagement solidaire de 15 % après 2 ans, aucun remboursement du capital n’est exigé.',
  },
  {
    id: 'donne-argent',
    category: 'garantie',
    question: GUARANTEE_FAQ.question,
    answer: GUARANTEE_FAQ.answer,
  },
  {
    id: 'qcm-etape-unique',
    category: 'evaluation',
    question: 'Comment se déroule l’évaluation en 10 questions ?',
    answer:
      'L’évaluation réunit désormais toutes les questions en une seule étape de 10 questions, sans chronomètre ni pression de temps. Vous répondez à votre rythme puis vous recevez immédiatement un e-mail récapitulant les conditions officielles pour obtenir le financement.',
  },
  {
    id: 'notification-mail',
    category: 'evaluation',
    question: 'Que contient l’e-mail reçu après les 10 questions ?',
    answer:
      'Dès que vous soumettez vos 10 réponses, un e-mail vous est envoyé avec les 5 conditions pour recevoir le financement : être majeur, résider dans l’espace UE, faire un compte rendu chaque mois, commencer après 2 ans par verser 15 % à nos organisations sociales et régler les frais de dépôt de 120 €.',
  },
  {
    id: 'contribution-15',
    category: 'financement',
    question: 'En quoi consistent le suivi mensuel et les 15 % après 2 ans ?',
    answer:
      'Chaque porteur financé transmet un compte rendu chaque mois sur l’avancement de son activité. Après 2 ans, vous commencez à verser 15 % à nos organisations sociales afin de soutenir l’écosystème solidaire et les prochaines éditions.',
  },
  {
    id: 'delais-virement',
    category: 'garantie',
    question: 'Quel est le délai de virement effectif de la subvention ?',
    answer:
      'Une fois les 10 questions validées, l’e-mail de conditions reçu et le justificatif des frais de dépôt de 120 € vérifié avec votre IBAN européen, l’ordre de virement est émis sous 48 à 72 heures ouvrées vers votre compte.',
  },
  {
    id: 'candidats-eligibles',
    category: 'candidature',
    question: 'Qui peut soumettre un projet à l’édition 2026 ?',
    answer:
      'Toute personne physique majeure (18 ans révolus) résidant dans l’espace de l’Union européenne (UE), portant un projet à impact social, environnemental, éducatif ou technologique nécessitant entre 2 000 € et 650 000 €.',
  },
  {
    id: 'documents-requis',
    category: 'candidature',
    question: 'Quels sont les documents obligatoires pour déposer un dossier ?',
    answer:
      'Vous devez fournir : votre pitch deck (présentation synthétique), votre plan d’affaires (Business Plan prévisionnel chiffré), ainsi qu’une pièce d’identité valide attestant de votre majorité et de votre résidence dans l’espace UE.',
  },
  {
    id: 'echec-qcm',
    category: 'evaluation',
    question: 'Que se passe-t-il si je n’obtiens pas le score requis au questionnaire ?',
    answer:
      'Si votre score aux 10 questions est inférieur au seuil de 60 %, votre dossier fait l’objet d’un réexamen par le comité technique qui peut vous accorder un nouveau passage avant la notification des conditions par e-mail.',
  },
]

const CATEGORIES = [
  { id: 'all', label: 'Toutes' },
  { id: 'financement', label: 'Financement' },
  { id: 'evaluation', label: '10 questions & e-mail' },
  { id: 'garantie', label: 'Conditions & 120 €' },
  { id: 'candidature', label: 'Candidature UE' },
] as const

export function FAQSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [openId, setOpenId] = useState<string | null>('non-remboursable')
  const reduced = useReducedMotion()

  const filteredItems = FAQ_ITEMS.filter((item) =>
    selectedCategory === 'all' ? true : item.category === selectedCategory,
  )

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id))
  }

  return (
    <section id="faq" className="scroll-mt-20 bg-ink-50 py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <Reveal>
          <SectionKicker index="06" label="Foire aux questions" />
          <h2 className="mt-5 text-3xl leading-[1.05] text-ink-900 sm:text-4xl lg:text-5xl">
            Questions <WavyAccent>fréquentes</WavyAccent>
          </h2>
          <p className="mt-4 max-w-2xl text-base text-ink-600 sm:text-lg">
            Retrouvez toutes les réponses essentielles sur la subvention, l’évaluation unique de 10
            questions sans chronomètre, la notification par e-mail et les frais de dépôt de 120 €.
          </p>
        </Reveal>

        {/* Filtres interactifs */}
        <Reveal className="mt-8 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap shrink-0 transition duration-200 active:scale-[0.97] ${
                  active
                    ? 'bg-ink-900 text-matcha-300'
                    : 'bg-white text-ink-700 hover:bg-ink-100'
                }`}
              >
                {cat.label}
              </button>
            )
          })}
        </Reveal>

        {/* Liste accordéons */}
        <div className="mt-8 divide-y divide-ink-100 rounded-3xl bg-white p-2 sm:p-4">
          {filteredItems.map((item) => {
            const isOpen = openId === item.id

            return (
              <div key={item.id} className="overflow-hidden rounded-2xl">
                <button
                  type="button"
                  id={`faq-btn-${item.id}`}
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left font-bold text-ink-900 transition hover:bg-ink-50/70 sm:p-5 sm:text-lg"
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                        isOpen ? 'bg-matcha-300 text-ink-900' : 'bg-ink-50 text-brand-700'
                      }`}
                    >
                      ?
                    </span>
                    <span>{item.question}</span>
                  </span>

                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ${
                      isOpen ? 'rotate-180 bg-ink-900 text-matcha-300' : 'bg-ink-100 text-ink-700'
                    }`}
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={isOpen ? 'M5 12h14' : 'M12 5v14m-7-7h14'}
                      />
                    </svg>
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-answer-${item.id}`}
                      initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={reduced ? { duration: 0.15 } : { type: 'spring', stiffness: 320, damping: 28 }}
                      className="overflow-hidden px-4 pb-5 pt-1 sm:px-5"
                    >
                      <div className="rounded-2xl bg-ink-50 p-4 text-sm leading-relaxed text-ink-700 sm:text-base">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>

        {/* Bloc d'aide */}
        <Reveal className="mt-8 flex flex-col items-start justify-between gap-6 rounded-3xl bg-white p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-ink-900">
              <InfoIcon className="h-6 w-6" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-ink-900 sm:text-lg">
                D’autres questions sur le règlement ?
              </h3>
              <p className="mt-1 text-sm text-ink-600">
                Consultez le texte intégral des conditions générales ou lancez votre candidature.
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto sm:flex-row">
            <ButtonLink to="/conditions" variant="secondary" size="md">
              Voir les conditions
            </ButtonLink>
            <ButtonLink to="/auth/register" variant="matcha" size="md">
              Démarrer mon inscription
              <ArrowRightIcon className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
