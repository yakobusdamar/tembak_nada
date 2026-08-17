import { freqToPitchClass } from './yin'

// Krumhansl-Schmuckler key profiles (C major / C minor).
const MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
const MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]

function rotate(profile: number[], tonic: number): number[] {
  return profile.map((_, i) => profile[(i - tonic + 12) % 12])
}

function pearson(a: number[], b: number[]): number {
  let sumA = 0,
    sumB = 0,
    sumAB = 0,
    sumA2 = 0,
    sumB2 = 0
  for (let i = 0; i < 12; i++) {
    sumA += a[i]
    sumB += b[i]
    sumAB += a[i] * b[i]
    sumA2 += a[i] * a[i]
    sumB2 += b[i] * b[i]
  }
  const num = sumAB - (sumA * sumB) / 12
  const den = Math.sqrt((sumA2 - (sumA * sumA) / 12) * (sumB2 - (sumB * sumB) / 12))
  return den === 0 ? 0 : num / den
}

export function newHistogram(): number[] {
  return new Array(12).fill(0)
}

// Add pitch-class counts to the histogram. Called per 0.5s chunk.
export function addNotes(histogram: number[], notes: number[], weight = 1): void {
  for (const f of notes) histogram[freqToPitchClass(f)] += weight
}

// Best-match tonic (0 = C, 1 = C#, ...) using Krumhansl-Schmuckler.
// Returns null while the histogram is effectively empty.
export function findTonic(histogram: number[]): number | null {
  const total = histogram.reduce((a, b) => a + b, 0)
  if (total === 0) return null

  let best = -Infinity
  let bestPc = 0
  for (let t = 0; t < 12; t++) {
    const major = pearson(histogram, rotate(MAJOR, t))
    const minor = pearson(histogram, rotate(MINOR, t))
    const score = Math.max(major, minor)
    if (score > best) {
      best = score
      bestPc = t
    }
  }
  return bestPc
}

// Most frequent pitch class, used to read off the final/cadence note.
export function mostCommonPc(pcs: number[]): number | null {
  if (!pcs.length) return null
  const counts = new Array(12).fill(0)
  for (const pc of pcs) counts[pc]++
  let best = -1
  let bestPc = 0
  for (let i = 0; i < 12; i++) {
    if (counts[i] > best) {
      best = counts[i]
      bestPc = i
    }
  }
  return bestPc
}