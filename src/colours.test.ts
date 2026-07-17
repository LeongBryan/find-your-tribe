import { afterEach, describe, expect, it, vi } from 'vitest'
import { COLOURS, pickColour, randomInt } from './colours'

const NAMES = ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Pink']

afterEach(() => {
  vi.restoreAllMocks()
})

describe('colour palette', () => {
  it('defines exactly the seven approved colours with the given hex values', () => {
    expect(COLOURS.map((c) => c.name)).toEqual(NAMES)
    expect(COLOURS.map((c) => c.hex)).toEqual([
      '#D32F2F',
      '#F57C00',
      '#FBC02D',
      '#2E7D32',
      '#1565C0',
      '#6A1B9A',
      '#D81B60',
    ])
  })

  it('uses dark text only for yellow', () => {
    for (const c of COLOURS) {
      expect(c.darkText).toBe(c.name === 'Yellow')
    }
  })
})

describe('pickColour', () => {
  it('takes no arguments, so answers can never be passed in', () => {
    expect(pickColour.length).toBe(0)
  })

  it('always returns one of the seven approved colours', () => {
    for (let i = 0; i < 500; i++) {
      expect(NAMES).toContain(pickColour().name)
    }
  })

  it('can generate every one of the seven colours', () => {
    // Deterministically drive the RNG to each bucket.
    const spy = vi.spyOn(crypto, 'getRandomValues')
    for (let i = 0; i < COLOURS.length; i++) {
      spy.mockImplementationOnce((arr) => {
        ;(arr as Uint32Array)[0] = i
        return arr
      })
      expect(pickColour()).toEqual(COLOURS[i])
    }
  })

  it('produces every colour across many real random draws', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 5000 && seen.size < NAMES.length; i++) {
      seen.add(pickColour().name)
    }
    expect(seen.size).toBe(NAMES.length)
  })

  it('falls back to Math.random when crypto is unavailable', () => {
    const original = globalThis.crypto
    // @ts-expect-error deliberately remove crypto for the fallback path
    delete globalThis.crypto
    try {
      vi.spyOn(Math, 'random').mockReturnValue(0.99)
      expect(pickColour()).toEqual(COLOURS[COLOURS.length - 1])
    } finally {
      Object.defineProperty(globalThis, 'crypto', {
        value: original,
        configurable: true,
      })
    }
  })
})

describe('randomInt', () => {
  it('stays within range', () => {
    for (let i = 0; i < 1000; i++) {
      const n = randomInt(7)
      expect(n).toBeGreaterThanOrEqual(0)
      expect(n).toBeLessThan(7)
    }
  })

  it('returns 0 for a non-positive max', () => {
    expect(randomInt(0)).toBe(0)
    expect(randomInt(-3)).toBe(0)
  })
})
