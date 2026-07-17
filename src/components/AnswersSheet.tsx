import { useEffect, useRef } from 'react'
import type { Colour } from '../colours'
import type { Answers } from '../types'
import { QUESTIONS } from '../data/questions'

interface AnswersSheetProps {
  colour: Colour
  answers: Answers
  onClose: () => void
}

export function AnswersSheet({ colour, answers, onClose }: AnswersSheetProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  // Focus the close button on open and support Escape to dismiss.
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="sheet-overlay"
      onClick={onClose}
      style={{ backgroundColor: colour.hex }}
    >
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="answers-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet__grabber" aria-hidden="true" />
        <h2 id="answers-title" className="sheet__title">
          Your answers
        </h2>
        <ol className="answers-list">
          {QUESTIONS.map((q, i) => {
            const choice = answers[i]
            const answerText = choice === null ? '—' : q.options[choice]
            return (
              <li key={q.id} className="answers-list__item">
                <span className="answers-list__q">{q.prompt}</span>
                <span className="answers-list__a">{answerText}</span>
              </li>
            )
          })}
        </ol>
        <button
          ref={closeRef}
          type="button"
          className="btn btn--primary sheet__close"
          onClick={onClose}
        >
          Hide answers
        </button>
      </div>
    </div>
  )
}
