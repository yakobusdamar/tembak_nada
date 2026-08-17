export const MIN_FREQ = 65
export const MAX_FREQ = 1200
export const DEFAULT_THRESHOLD = 0.12

// YIN pitch detection (de Cheveigné & Kawahara).
// Returns fundamental frequency in Hz, or null if the frame is unreliable.
export function yinPitch(
  buffer: Float32Array,
  sampleRate: number,
  threshold = DEFAULT_THRESHOLD
): number | null {
  const tauMin = Math.max(2, Math.floor(sampleRate / MAX_FREQ))
  const tauMax = Math.min(Math.floor(sampleRate / MIN_FREQ), buffer.length - 2)
  if (tauMax <= tauMin) return null

  const diff = new Float32Array(tauMax + 1)
  for (let tau = 0; tau <= tauMax; tau++) {
    let sum = 0
    for (let i = 0; i + tau < buffer.length; i++) {
      const d = buffer[i] - buffer[i + tau]
      sum += d * d
    }
    diff[tau] = sum
  }

  const cmndf = new Float32Array(tauMax + 1)
  cmndf[0] = 1
  let running = 0
  for (let tau = 1; tau <= tauMax; tau++) {
    running += diff[tau]
    cmndf[tau] = running === 0 ? 1 : (diff[tau] * tau) / running
  }

  let tau = -1
  for (let t = tauMin; t <= tauMax; t++) {
    if (cmndf[t] < threshold) {
      while (t + 1 <= tauMax && cmndf[t + 1] < cmndf[t]) t++
      tau = t
      break
    }
  }

  if (tau === -1) {
    let min = 1
    for (let t = tauMin; t <= tauMax; t++) {
      if (cmndf[t] < min) {
        min = cmndf[t]
        tau = t
      }
    }
    if (min > threshold * 1.5) return null
  }

  if (tau > 0 && tau < tauMax) {
    const s0 = cmndf[tau - 1]
    const s1 = cmndf[tau]
    const s2 = cmndf[tau + 1]
    const denom = 2 * (2 * s1 - s2 - s0)
    if (denom !== 0) tau += (s2 - s0) / denom
  }

  return sampleRate / tau
}

// Run YIN over sliding frames of a chunk and collect every detected pitch.
export function detectPitches(buffer: Float32Array, sampleRate: number): number[] {
  const frameSize = 2048
  const hop = 1024
  const out: number[] = []
  for (let start = 0; start + frameSize <= buffer.length; start += hop) {
    const f = yinPitch(buffer.subarray(start, start + frameSize), sampleRate)
    if (f !== null) out.push(f)
  }
  return out
}

export function freqToPitchClass(freq: number): number {
  const midi = 69 + 12 * Math.log2(freq / 440)
  return ((Math.round(midi) % 12) + 12) % 12
}

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export function pitchClassToName(pc: number): string {
  return NAMES[((pc % 12) + 12) % 12]
}