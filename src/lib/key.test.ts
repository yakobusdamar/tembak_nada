import { describe, expect, it } from 'vitest'
import { addNotes, findTonic, mostCommonPc, newHistogram } from './key'

const CADENCE_WEIGHT = 4

function melody(hist: number[], pcs: number[]) {
  addNotes(hist, pcs.map((pc) => 440 * 2 ** ((pc - 9) / 12)), 1)
}

describe('findTonic', () => {
  it('returns null on an empty histogram', () => {
    expect(findTonic(newHistogram())).toBeNull()
  })

  it('finds C for a C major scale', () => {
    const hist = newHistogram()
    melody(hist, [0, 2, 4, 5, 7, 9, 11, 0])
    expect(findTonic(hist)).toBe(0)
  })

  it('finds D for a D major scale', () => {
    const hist = newHistogram()
    melody(hist, [2, 4, 6, 7, 9, 11, 1, 2])
    expect(findTonic(hist)).toBe(2)
  })
})

describe('mostCommonPc', () => {
  it('returns null for no notes', () => {
    expect(mostCommonPc([])).toBeNull()
  })

  it('returns the most frequent pitch class', () => {
    expect(mostCommonPc([0, 2, 2, 7, 2, 0])).toBe(2)
  })
})

describe('cadence weighting', () => {
  it('bias toward a D final even when the rest wanders near C', () => {
    const hist = newHistogram()
    melody(hist, [0, 4, 7])
    addNotes(hist, [440 * 2 ** ((2 - 9) / 12)], 1 + CADENCE_WEIGHT)
    expect(findTonic(hist)).toBe(2)
  })
})