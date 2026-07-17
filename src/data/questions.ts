export interface Question {
  id: number
  prompt: string
  /** Exactly two options. Index 0 and index 1. */
  options: [string, string]
}

/**
 * The ten "extremely scientific" icebreaker questions.
 * Option order matters: index 0 is the first button, index 1 the second.
 */
export const QUESTIONS: Question[] = [
  {
    id: 1,
    prompt: 'Which do you prefer for quiet time?',
    options: ['OT', 'NT'],
  },
  {
    id: 2,
    prompt: 'Which is the superior Bible form?',
    options: ['Digital', 'Physical'],
  },
  {
    id: 3,
    prompt: 'Which is the more lovable species?',
    options: ['Cat', 'Dog'],
  },
  {
    id: 4,
    prompt: 'Which is more enjoyable?',
    options: ['Drive', 'Driven'],
  },
  {
    id: 5,
    prompt: 'Which is more essential?',
    options: ['Rice', 'Noodle'],
  },
  {
    id: 6,
    prompt: 'Which is the best way to experience church?',
    options: ['Sit in front', 'Sit at back'],
  },
  {
    id: 7,
    prompt: 'Taking notes in a sermon?',
    options: ['Necessary', 'Only for smaller brains'],
  },
  {
    id: 8,
    prompt: 'Best way to spend a weekend morning?',
    options: ['Sleep in', 'Get up early'],
  },
  {
    id: 9,
    prompt: 'Scientifically more effective way of working?',
    options: ['Tactical procrastination', 'Everything done at once'],
  },
  {
    id: 10,
    prompt: 'Clarelle as a girl’s name?',
    options: ['Love it', 'Hate it'],
  },
]

export const QUESTION_COUNT = QUESTIONS.length
