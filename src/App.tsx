import { useCallback, useState } from 'react'
import { Welcome } from './components/Welcome'
import { Questionnaire } from './components/Questionnaire'
import { Result } from './components/Result'
import { QUESTION_COUNT } from './data/questions'
import { pickColour, type Colour } from './colours'
import type { Answer, Answers } from './types'

type Screen = 'welcome' | 'quiz' | 'result'

function emptyAnswers(): Answers {
  return Array<Answer>(QUESTION_COUNT).fill(null)
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome')
  const [answers, setAnswers] = useState<Answers>(emptyAnswers)
  const [colour, setColour] = useState<Colour | null>(null)

  const start = useCallback(() => {
    setAnswers(emptyAnswers())
    setColour(null)
    setScreen('quiz')
  }, [])

  const setAnswer = useCallback((index: number, value: Answer) => {
    setAnswers((prev) => {
      const next = prev.slice()
      next[index] = value
      return next
    })
  }, [])

  // Colour selection deliberately ignores `answers` — see pickColour().
  const submit = useCallback(() => {
    setColour((existing) => existing ?? pickColour())
    setScreen('result')
  }, [])

  const reset = useCallback(() => {
    setAnswers(emptyAnswers())
    setColour(null)
    setScreen('welcome')
  }, [])

  if (screen === 'welcome') {
    return <Welcome onStart={start} />
  }

  if (screen === 'quiz') {
    return (
      <Questionnaire
        answers={answers}
        onAnswer={setAnswer}
        onSubmit={submit}
        onExit={reset}
      />
    )
  }

  // screen === 'result'
  if (!colour) {
    // Defensive: should never happen, but never render a blank result.
    return <Welcome onStart={start} />
  }
  return <Result colour={colour} answers={answers} onStartAgain={reset} />
}
