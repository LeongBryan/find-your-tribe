import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { QUESTIONS } from './data/questions'

const COLOUR_NAMES = ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Pink']

function setup() {
  const user = userEvent.setup()
  render(<App />)
  return user
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Match an option button by its label, tolerating a trailing checkmark and
 *  not matching a longer label (e.g. "Drive" must not match "Driven"). */
function optionName(label: string) {
  return new RegExp(`^${escapeRe(label)}(\\b|$)`)
}

/** Answer every question with its first option, awaiting each auto-advance. */
async function answerAll(user: ReturnType<typeof userEvent.setup>) {
  for (let i = 0; i < QUESTIONS.length; i++) {
    const label = QUESTIONS[i].options[0]
    const btn = screen.getByRole('button', { name: optionName(label) })
    await user.click(btn)
    if (i < QUESTIONS.length - 1) {
      // Wait for the ~300ms auto-advance to the next question.
      await screen.findByText(`Question ${i + 2} of 10`)
    }
  }
}

describe('Find Your Colour app', () => {
  it('shows the welcome screen with title and Start button', () => {
    setup()
    expect(
      screen.getByRole('heading', { name: 'Find Your Colour' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument()
  })

  it('starts the questionnaire from the keyboard (Enter on Start)', async () => {
    const user = setup()
    const start = screen.getByRole('button', { name: 'Start' })
    start.focus()
    expect(start).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByText('Question 1 of 10')).toBeInTheDocument()
  })

  it('marks the selected answer and mutes the other', async () => {
    const user = setup()
    await user.click(screen.getByRole('button', { name: 'Start' }))

    const otBtn = screen.getByRole('button', { name: /^OT/ })
    await user.click(otBtn)

    expect(otBtn).toHaveAttribute('aria-pressed', 'true')
    expect(within(otBtn).getByText('✓')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^NT/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('lets the participant go back and change a previous answer', async () => {
    const user = setup()
    await user.click(screen.getByRole('button', { name: 'Start' }))

    await user.click(screen.getByRole('button', { name: /^OT/ }))
    await screen.findByText('Question 2 of 10')

    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByText('Question 1 of 10')).toBeInTheDocument()
    // OT still selected from before.
    expect(screen.getByRole('button', { name: /^OT/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    // Change it to NT.
    await user.click(screen.getByRole('button', { name: /^NT/ }))
    expect(screen.getByRole('button', { name: /^NT/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: /^OT/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('blocks submission and shows a friendly message until all answered', async () => {
    const user = setup()
    await user.click(screen.getByRole('button', { name: 'Start' }))

    // Answer questions 1..9, leaving question 10 blank.
    for (let i = 0; i < QUESTIONS.length - 1; i++) {
      await user.click(
        screen.getByRole('button', { name: optionName(QUESTIONS[i].options[0]) }),
      )
      await screen.findByText(`Question ${i + 2} of 10`)
    }

    expect(screen.getByText('Question 10 of 10')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reveal my colour' }))

    // Still on the quiz, validation shown, no result.
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.queryByText('YOUR COLOUR')).not.toBeInTheDocument()
  })

  it('produces one of the seven colours after completing the quiz', async () => {
    const user = setup()
    await user.click(screen.getByRole('button', { name: 'Start' }))
    await answerAll(user)
    await user.click(screen.getByRole('button', { name: 'Reveal my colour' }))

    expect(screen.getByText('YOUR COLOUR')).toBeInTheDocument()
    const cta = screen.getByText(/Find 4-5 people of the .+ tribe!/)
    const match = cta.textContent?.match(/of the (\w+) tribe/)
    expect(match).not.toBeNull()
    expect(COLOUR_NAMES).toContain(match![1])
  })

  it('shows the answers from the result screen and hides them again', async () => {
    const user = setup()
    await user.click(screen.getByRole('button', { name: 'Start' }))
    await answerAll(user)
    await user.click(screen.getByRole('button', { name: 'Reveal my colour' }))

    await user.click(screen.getByRole('button', { name: 'View my answers' }))
    const dialog = screen.getByRole('dialog', { name: 'Your answers' })
    expect(within(dialog).getByText(QUESTIONS[0].prompt)).toBeInTheDocument()
    expect(within(dialog).getByText(QUESTIONS[0].options[0])).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Hide answers' }))
    expect(
      screen.queryByRole('dialog', { name: 'Your answers' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('YOUR COLOUR')).toBeInTheDocument()
  })

  it('clears the session when starting again (with confirmation)', async () => {
    const user = setup()
    await user.click(screen.getByRole('button', { name: 'Start' }))
    await answerAll(user)
    await user.click(screen.getByRole('button', { name: 'Reveal my colour' }))

    await user.click(screen.getByRole('button', { name: 'Start again' }))
    await user.click(screen.getByRole('button', { name: 'Yes, start again' }))

    expect(
      screen.getByRole('heading', { name: 'Find Your Colour' }),
    ).toBeInTheDocument()

    // Starting again shows a fresh, unanswered first question.
    await user.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByText('Question 1 of 10')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^OT/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })
})
