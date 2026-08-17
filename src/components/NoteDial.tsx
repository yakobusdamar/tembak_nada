const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

interface NoteDialProps {
  note: string | null
  pc: number | null
  progress: number
  locked: boolean
}

export function NoteDial({ note, pc, progress, locked }: NoteDialProps) {
  const C = 180
  const RING = 2 * Math.PI * 160
  const needleDeg = (pc ?? 0) * 30
  const needleClass = locked ? 'stroke-accent' : 'stroke-primary'
  const needleFill = locked ? 'fill-accent' : 'fill-primary'

  return (
    <svg
      viewBox="0 0 360 360"
      className="w-full max-w-sm"
      role="img"
      aria-label={note ? `Nada dasar ${note}` : 'Menunggu nada dasar'}
    >
      <circle
        cx={C}
        cy={C}
        r={160}
        fill="none"
        strokeWidth={5}
        className="stroke-border"
        strokeDasharray={RING}
      />
      <circle
        cx={C}
        cy={C}
        r={160}
        fill="none"
        strokeWidth={5}
        strokeLinecap="round"
        className={locked ? 'stroke-accent' : 'stroke-primary'}
        strokeDasharray={RING}
        strokeDashoffset={RING * (1 - progress / 100)}
        transform={`rotate(-90 ${C} ${C})`}
        style={{ transition: 'stroke-dashoffset 0.4s ease-out' }}
      />

      {NOTES.map((n, i) => {
        const a = ((-90 + i * 30) * Math.PI) / 180
        const active = pc === i
        const outer = active ? 141 : 134
        return (
          <g key={n}>
            <line
              x1={C + 124 * Math.cos(a)}
              y1={C + 124 * Math.sin(a)}
              x2={C + outer * Math.cos(a)}
              y2={C + outer * Math.sin(a)}
              strokeWidth={active ? 3 : 1.5}
              strokeLinecap="round"
              className={active ? needleClass : 'stroke-border'}
            />
            <text
              x={C + 144 * Math.cos(a)}
              y={C + 144 * Math.sin(a)}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={11}
              fontFamily="Kode Mono, monospace"
              className={active ? needleFill : 'fill-muted-foreground'}
            >
              {n}
            </text>
          </g>
        )
      })}

      <circle cx={C} cy={C} r={102} className="fill-card stroke-border" strokeWidth={1} />

      {pc !== null && (
        <g
          style={{
            transform: `rotate(${needleDeg}deg)`,
            transformBox: 'view-box',
            transformOrigin: `${C}px ${C}px`,
            transition: 'transform 0.5s cubic-bezier(0.3, 1.4, 0.4, 1)',
          }}
        >
          <line
            x1={C}
            y1={C - 64}
            x2={C}
            y2={C - 138}
            strokeWidth={3}
            strokeLinecap="round"
            className={needleClass}
          />
        </g>
      )}

      {note && (
        <text
          x={C}
          y={C + 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="Oxanium, sans-serif"
          fontSize={note.includes('#') ? 72 : 92}
          fontWeight={700}
          className={needleFill}
        >
          {note}
        </text>
      )}
    </svg>
  )
}