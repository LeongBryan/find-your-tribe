export interface Colour {
  name: string
  /** Base hex value. Deliberately bold and distinguishable across a room. */
  hex: string
  /** Whether text on top of this colour should be dark (for yellow). */
  darkText: boolean
}

/**
 * Seven clearly differentiated colours. No gradients, no pastels.
 * Yellow uses dark text; every other colour uses white text.
 */
export const COLOURS: Colour[] = [
  { name: 'Red', hex: '#D32F2F', darkText: false },
  { name: 'Orange', hex: '#F57C00', darkText: false },
  { name: 'Yellow', hex: '#FBC02D', darkText: true },
  { name: 'Green', hex: '#2E7D32', darkText: false },
  { name: 'Blue', hex: '#1565C0', darkText: false },
  { name: 'Purple', hex: '#6A1B9A', darkText: false },
  { name: 'Pink', hex: '#D81B60', darkText: false },
]

/**
 * Return a uniformly-distributed random integer in [0, max).
 * Uses crypto.getRandomValues when available (rejection sampling to avoid
 * modulo bias) and falls back to Math.random otherwise.
 */
export function randomInt(max: number): number {
  if (max <= 0) return 0

  const cryptoObj: Crypto | undefined =
    typeof globalThis !== 'undefined' ? globalThis.crypto : undefined

  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const range = 0x100000000 // 2^32
    // Largest multiple of `max` that fits in the range; discard values above
    // it so every bucket is equally likely.
    const limit = range - (range % max)
    const buf = new Uint32Array(1)
    let value = 0
    do {
      cryptoObj.getRandomValues(buf)
      value = buf[0]
    } while (value >= limit)
    return value % max
  }

  return Math.floor(Math.random() * max)
}

/**
 * Pick one of the seven colours with equal probability.
 *
 * IMPORTANT: this function takes NO arguments. The questionnaire answers are
 * intentionally never passed in, so they cannot influence the result.
 */
export function pickColour(): Colour {
  return COLOURS[randomInt(COLOURS.length)]
}
