import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeftIcon, ArrowRightIcon, CheckCircleIcon } from '../ui/icons'
import { Button } from '../ui/Button'
import { cn } from '../../lib/utils'
import type { QuizQuestion } from '../../lib/database.types'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

/**
 * Moteur de QCM sans chronomètre.
 *
 * Le candidat répond librement à son rythme aux 10 questions réunies en une
 * seule étape, peut revenir modifier ses choix avant l'envoi, puis valide
 * l'ensemble pour recevoir par courriel les conditions du financement.
 */
export function QuizRunner({
  questions,
  title,
  submitting = false,
  onFinish,
}: {
  questions: QuizQuestion[]
  title: string
  submitting?: boolean
  /** Les réponses choisies, dans l'ordre des questions. -1 = pas de réponse. */
  onFinish: (answers: number[]) => void
}) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>(() => questions.map(() => -1))

  const question = questions[index]
  const total = questions.length
  const selected = answers[index] ?? -1
  const answeredCount = useMemo(() => answers.filter((a) => a >= 0).length, [answers])
  const progress = useMemo(
    () => (total > 0 ? ((index + 1) / total) * 100 : 0),
    [index, total],
  )
  const isLast = total > 0 && index === total - 1

  if (!question) {
    return null
  }

  function selectOption(optionIndex: number) {
    setAnswers((current) => {
      const next = [...current]
      next[index] = optionIndex
      return next
    })
  }

  function handleNext() {
    if (selected < 0 || submitting) return
    if (isLast) {
      const missingIndex = answers.findIndex((a) => a < 0)
      if (missingIndex >= 0) {
        setIndex(missingIndex)
        return
      }
      onFinish(answers.slice(0, total))
      return
    }
    setIndex((current) => Math.min(total - 1, current + 1))
  }

  function handlePrev() {
    if (index === 0 || submitting) return
    setIndex((current) => Math.max(0, current - 1))
  }

  return (
    <div className="space-y-5">
      {/* Progression de la session unique (sans limite de temps) */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-ink-700">
          <span className="tabular-nums">
            Question {index + 1} <span className="text-ink-400">/ {total}</span>
          </span>
          <span className="text-xs font-semibold text-ink-500 sm:text-sm">
            {title} · Sans limite de temps ({answeredCount}/{total} répondues)
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink-200">
          <div
            className="h-full rounded-full bg-brand-600 transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Navigation rapide sur les 10 questions */}
      <div className="flex flex-wrap gap-1.5" aria-label="Accès direct aux questions">
        {questions.map((q, idx) => {
          const isCurrent = idx === index
          const isDone = answers[idx] >= 0
          return (
            <button
              key={q.question_id}
              type="button"
              onClick={() => setIndex(idx)}
              className={cn(
                'h-8 min-w-8 rounded-full px-2.5 text-xs font-extrabold tabular-nums transition',
                isCurrent
                  ? 'bg-ink-900 text-matcha-300'
                  : isDone
                    ? 'bg-matcha-200 text-ink-900 hover:bg-matcha-300'
                    : 'bg-white text-ink-600 ring-1 ring-ink-200 hover:bg-ink-100',
              )}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`Question ${idx + 1}${isDone ? ' (répondue)' : ''}`}
            >
              {idx + 1}
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={question.question_id}
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, x: -20 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-ink-200/80 bg-white p-6 sm:p-8"
        >
          <div>
            <p className="text-xs font-bold text-brand-700">
              Question {index + 1} sur {total} · Prenez le temps de répondre
            </p>
            <h2 className="mt-2 text-xl leading-snug text-ink-900 sm:text-2xl">
              {question.statement}
            </h2>
          </div>

          <ul className="mt-6 space-y-2.5" role="radiogroup" aria-label={question.statement}>
            {question.options.map((option, optionIndex) => {
              const active = selected === optionIndex
              return (
                <li key={option}>
                  <motion.button
                    whileHover={reduced ? undefined : { scale: 1.008 }}
                    whileTap={reduced ? undefined : { scale: 0.99 }}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={submitting}
                    onClick={() => selectOption(optionIndex)}
                    className={cn(
                      'flex w-full items-center gap-3.5 rounded-2xl border p-3.5 text-left transition',
                      active
                        ? 'border-ink-900 bg-matcha-100 ring-2 ring-matcha-300/60'
                        : 'border-ink-200 bg-white hover:border-brand-300 hover:bg-brand-50/50',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold transition',
                        active ? 'bg-ink-900 text-matcha-300' : 'bg-ink-100 text-ink-600',
                      )}
                    >
                      {LETTERS[optionIndex]}
                    </span>
                    <span className="flex-1 text-[0.98rem] font-semibold text-ink-800">{option}</span>
                    {active && <CheckCircleIcon className="h-5 w-5 shrink-0 text-ink-900" aria-hidden />}
                  </motion.button>
                </li>
              )
            })}
          </ul>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-5">
            <Button
              type="button"
              variant="secondary"
              size="md"
              disabled={index === 0 || submitting}
              onClick={handlePrev}
            >
              <ArrowLeftIcon className="h-4 w-4" aria-hidden />
              Précédente
            </Button>

            <Button
              type="button"
              variant={isLast ? 'matcha' : 'primary'}
              size="md"
              loading={submitting}
              disabled={selected < 0}
              onClick={handleNext}
            >
              {isLast ? 'Valider mes 10 réponses' : 'Question suivante'}
              <ArrowRightIcon className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
