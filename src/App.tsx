import { useCallback, useEffect, useRef, useState } from 'react'
import { Mic, Moon, RotateCcw, Square, Sun } from 'lucide-react'
import { cn } from './lib/utils'
import { NoteDial } from './components/NoteDial'
import { startListening } from './lib/audio'
import { detectPitches, freqToPitchClass, pitchClassToName } from './lib/yin'
import { addNotes, findTonic, mostCommonPc, newHistogram } from './lib/key'

const CHUNK_MS = 500
const MAX_CHUNKS = 20
const CADENCE_WEIGHT = 4
const MAX_RECENT_CHUNKS = 2

type Status = 'idle' | 'listening' | 'done'

export default function App() {
  const [status, setStatus] = useState<Status>('idle')
  const [note, setNote] = useState<string | null>(null)
  const [pc, setPc] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [dark, setDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches
  )

  const stopRef = useRef<(() => void) | null>(null)
  const histRef = useRef<number[]>(newHistogram())
  const sampleRateRef = useRef(0)
  const lastPitchesRef = useRef<number[]>([])
  const recentPcsRef = useRef<number[][]>([])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  const onChunk = useCallback((chunk: Float32Array) => {
    const sampleRate = sampleRateRef.current
    if (!sampleRate) return
    const pitches = detectPitches(chunk, sampleRate)
    if (!pitches.length) return

    if (lastPitchesRef.current.length) {
      addNotes(histRef.current, lastPitchesRef.current, -CADENCE_WEIGHT)
    }
    addNotes(histRef.current, pitches, 1 + CADENCE_WEIGHT)
    lastPitchesRef.current = pitches

    recentPcsRef.current.push(pitches.map(freqToPitchClass))
    if (recentPcsRef.current.length > MAX_RECENT_CHUNKS) recentPcsRef.current.shift()

    const tonic = findTonic(histRef.current)
    if (tonic !== null) {
      setPc(tonic)
      setNote(pitchClassToName(tonic))
    }
    setElapsed((c) => c + 1)
  }, [])

  const stop = useCallback(() => {
    stopRef.current?.()
    stopRef.current = null
    const recent = recentPcsRef.current.flat()
    const finalPc = recent.length ? mostCommonPc(recent) : findTonic(histRef.current)
    if (finalPc !== null) {
      setPc(finalPc)
      setNote(pitchClassToName(finalPc))
    }
    setStatus('done')
  }, [])

  useEffect(() => {
    if (status === 'listening' && elapsed >= MAX_CHUNKS) stop()
  }, [elapsed, status, stop])

  const start = useCallback(async () => {
    setError(null)
    setNote(null)
    setPc(null)
    setElapsed(0)
    histRef.current = newHistogram()
    recentPcsRef.current = []
    lastPitchesRef.current = []
    setStatus('listening')
    try {
      const listener = await startListening(onChunk)
      sampleRateRef.current = listener.sampleRate
      stopRef.current = listener.stop
    } catch {
      stopRef.current = null
      setStatus('idle')
      setError('Mikrofon tidak tersedia atau izin ditolak. Izinkan akses mikrofon, lalu coba lagi.')
    }
  }, [onChunk])

  const listening = status === 'listening'
  const done = status === 'done'
  const seconds = (elapsed * CHUNK_MS) / 1000
  const totalSeconds = (MAX_CHUNKS * CHUNK_MS) / 1000
  const progress = Math.min(100, (elapsed / MAX_CHUNKS) * 100)

  return (
    <div className="flex min-h-dvh flex-col items-center px-6 pb-8 pt-14">
      <header className="flex w-full max-w-md items-start justify-between">
        <div>
          <p className="font-mono text-[11px] tracking-[0.3em] text-muted-foreground">
            TEMBAK NADA
          </p>
          <p className="mt-1 font-serif text-sm text-muted-foreground">tonal center · antifon</p>
        </div>
        <button
          onClick={() => setDark((d) => !d)}
          aria-label="Ganti tema"
          className="-mr-1.5 mt-0.5 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
      </header>

      <main className="flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6">
        <p aria-live="polite" className="font-serif text-base text-foreground">
          {status === 'idle' && 'Tekan tombol saat romo mulai menyanyi'}
          {status === 'listening' && `Mendengarkan… ${seconds}s / ${totalSeconds}s`}
          {status === 'done' && 'Nada dasar terkunci.'}
        </p>

        <NoteDial note={note} pc={pc} progress={progress} locked={done} />

        <p className="min-h-5 font-mono text-xs text-muted-foreground">
          {status === 'idle' && 'siap mendengarkan'}
          {status === 'done' && 'samakan nada organ dengan hasil ini'}
        </p>

        <button
          onClick={listening ? stop : start}
          aria-label={listening ? 'Berhenti mendengarkan' : 'Mulai mendengarkan'}
          className={cn(
            'flex size-28 flex-col items-center justify-center gap-1.5 rounded-full font-mono text-sm shadow-lg',
            'transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
            listening
              ? 'bg-destructive text-destructive-foreground'
              : done
                ? 'bg-primary text-primary-foreground'
                : 'bg-card text-foreground hover:bg-secondary'
          )}
        >
          {listening ? (
            <>
              <Square className="size-6" />
              Berhenti
            </>
          ) : done ? (
            <>
              <RotateCcw className="size-6" />
              Mulai lagi
            </>
          ) : (
            <>
              <Mic className="size-6" />
              Mulai
            </>
          )}
        </button>

        {error && <p className="text-center text-sm text-destructive">{error}</p>}
      </main>
    </div>
  )
}