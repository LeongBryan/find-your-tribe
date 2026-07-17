import { useState } from 'react'
import type { Colour } from '../colours'
import type { Answers } from '../types'
import { useWakeLock } from '../hooks/useWakeLock'
import { AnswersSheet } from './AnswersSheet'
import { ConfirmDialog } from './ConfirmDialog'

interface ResultProps {
  colour: Colour
  answers: Answers
  onStartAgain: () => void
}

export function Result({ colour, answers, onStartAgain }: ResultProps) {
  const [showAnswers, setShowAnswers] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  // Keep the screen awake so the colour stays visible when held up.
  useWakeLock(true)

  const textClass = colour.darkText ? 'result--dark-text' : 'result--light-text'

  return (
    <main
      className={`screen result ${textClass}`}
      style={{ backgroundColor: colour.hex }}
      aria-labelledby="result-heading"
    >
      <div className="result__content">
        <p id="result-heading" className="result__kicker">
          YOUR COLOUR
        </p>
        <p className="result__name">{colour.name}</p>
        <p className="result__cta">
          Find 4-5 people of the {colour.name} tribe!
        </p>
      </div>

      <div className="result__actions">
        <button
          type="button"
          className="btn btn--oncolour"
          onClick={() => setShowAnswers(true)}
        >
          View my answers
        </button>
        <button
          type="button"
          className="btn btn--subtle result__restart"
          onClick={() => setConfirmReset(true)}
        >
          Start again
        </button>
      </div>

      {showAnswers && (
        <AnswersSheet
          colour={colour}
          answers={answers}
          onClose={() => setShowAnswers(false)}
        />
      )}

      {confirmReset && (
        <ConfirmDialog
          title="Start again?"
          message="This clears your current answers and colour, and returns you to the start."
          confirmLabel="Yes, start again"
          cancelLabel="Cancel"
          onConfirm={() => {
            setConfirmReset(false)
            onStartAgain()
          }}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </main>
  )
}
