import { describe, expect, it } from 'vitest'
import { detectPitches, freqToPitchClass, yinPitch } from './yin'

function sine(freq: number, sampleRate: number, n: number): Float32Array {
  const out = new Float32Array(n)
  for (let i = 0; i < n; i++) out[i] = Math.sin((2 * Math.PI * freq * i) / sampleRate)
  return out
}

const SR = 44100

describe('yinPitch', () => {
  it('detects a 440Hz sine', () => {
    const f = yinPitch(sine(440, SR, 2048), SR)
    expect(f).not.toBeNull()
    expect(f!).toBeGreaterThan(440 * 0.99)
    expect(f!).toBeLessThan(440 * 1.01)
  })

  it('detects a 110Hz sine (low male voice)', () => {
    const f = yinPitch(sine(110, SR, 2048), SR)
    expect(f).not.toBeNull()
    expect(f!).toBeGreaterThan(110 * 0.99)
    expect(f!).toBeLessThan(110 * 1.01)
  })
})

describe('detectPitches', () => {
  it('collects pitches from a 0.5s chunk', () => {
    const chunk = sine(330, SR, Math.floor(SR * 0.5))
    const pitches = detectPitches(chunk, SR)
    expect(pitches.length).toBeGreaterThan(0)
    expect(pitches.every((p) => Math.abs(p - 330) < 330 * 0.02)).toBe(true)
  })
})

describe('freqToPitchClass', () => {
  it('maps A4 to pitch class 9', () => {
    expect(freqToPitchClass(440)).toBe(9)
  })
})