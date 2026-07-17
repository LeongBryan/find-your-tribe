import { useCallback, useEffect, useRef, useState } from 'react'
import { QUESTIONS, QUESTION_COUNT } from '../data/questions'
import type { Answer, Answers } from '../types'

const ADVANCE_DELAY_MS = 300

interface QuestionnaireProps {
  answers: Answers
  onAnswer: (index: number, value: Answer) => void
  onSubmit: () => void
  onExit: () => void
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function firstUnanswered(answers: Answers): number {
  const idx = answers.findIndex((a) => a === null)
  return idx === -1 ? 0 : idx
}

export function Questionnaire({
  answers,
  onAnswer,
  onSubmit,
  onExit,
}: QuestionnaireProps) {
  const [current, setCurrent] = useState(0)
  const [justAnswered, setJustAnswered] = useState(false)
  const [validation, setValidation] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const question = QUESTIONS[current]
  const selected = answers[current]
  const answeredCount = answers.filter((a) => a !== null).length
  const allAnswered = answeredCount === QUESTION_COUNT
  const isLast = current === QUESTION_COUNT - 1

  const clearTimer = () => {
    if (advanceTimer.current !== null) {
      clearTimeout(advanceTimer.current)
      advanceTimer.current = null
    }
  }

  useEffect(() => clearTimer, [])

  const goTo = useCallback((index: number) => {
    clearTimer()
    setJustAnswered(false)
    setCurrent(index)
  }, [])

  const handleSelect = (value: Exclude<Answer, null>) => {
    clearTimer()
    onAnswer(current, value)
    setValidation(null)
    setJustAnswered(true)

    // Briefly show the question as completed, then advance forward.
    const delay = prefersReducedMotion() ? 0 : ADVANCE_DELAY_MS
    advanceTimer.current = setTimeout(() => {
      setJustAnswered(false)
      setCurrent((c) => (c < QUESTION_COUNT - 1 ? c + 1 : c))
    }, delay)
  }

  const handleBack = () => {
    if (current > 0) goTo(current - 1)
  }

  const handleNext = () => {
    if (selected !== null && current < QUESTION_COUNT - 1) goTo(current + 1)
  }

  const handleSubmit = () => {
    if (submitting) return
    if (!allAnswered) {
      const target = firstUnanswered(answers)
      goTo(target)
      setValidation(
        `Hold on — please answer all ${QUESTION_COUNT} questions. Let’s finish question ${
          target + 1
        }.`,
      )
      return
    }
    setSubmitting(true)
    onSubmit()
  }

  const progressPct = Math.round((answeredCount / QUESTION_COUNT) * 100)

  return (
    <main className="screen quiz" aria-labelledby="quiz-heading">
      <header className="quiz__header">
        <button
          type="button"
          className="btn btn--ghost quiz__exit"
          onClick={onExit}
          aria-label="Start over and return to the welcome screen"
        >
          ← Exit
        </button>
        <p className="quiz__counter" aria-live="polite">
          Question {current + 1} of {QUESTION_COUNT}
        </p>
      </header>

      <div
        className="progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={QUESTION_COUNT}
        aria-valuenow={answeredCount}
        aria-label={`${answeredCount} of ${QUESTION_COUNT} questions answered`}
      >
        <div className="progress__fill" style={{ width: `${progressPct}%` }} />
      </div>

      <section className="quiz__body">
        <h1 id="quiz-heading" className="quiz__question">
          {question.prompt}
        </h1>

        <div
          className={`options${justAnswered ? ' options--completed' : ''}`}
          role="group"
          aria-label={question.prompt}
        >
          {question.options.map((label, optionIndex) => {
            const isSelected = selected === optionIndex
            const isMuted = selected !== null && !isSelected
            return (
              <button
                key={optionIndex}
                type="button"
                className={
                  'option' +
                  (isSelected ? ' option--selected' : '') +
                  (isMuted ? ' option--muted' : '')
                }
                aria-pressed={isSelected}
                onClick={() => handleSelect(optionIndex as Exclude<Answer, null>)}
              >
                <span className="option__label">{label}</span>
                <span className="option__check" aria-hidden={!isSelected}>
                  {isSelected ? '✓' : ''}
                </span>
              </button>
            )
          })}
        </div>

        {validation && (
          <p className="validation" role="alert">
            {validation}
          </p>
        )}
      </section>

      <footer className="quiz__footer">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={handleBack}
          disabled={current === 0}
        >
          Back
        </button>

        {isLast ? (
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleSubmit}
            disabled={submitting}
            aria-disabled={!allAnswered}
          >
            {submitting ? 'Revealing…' : 'Reveal my colour'}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleNext}
            disabled={selected === null}
          >
            Next
          </button>
        )}
      </footer>
    </main>
  )
}
