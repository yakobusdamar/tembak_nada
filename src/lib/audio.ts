const WORKLET_CODE = `
class PCMCollector extends AudioWorkletProcessor {
  constructor() {
    super()
    this._buffer = new Float32Array(0)
    this._chunkSize = Math.floor(sampleRate * 0.5)
  }
  process(inputs) {
    const input = inputs[0]
    if (input && input[0] && input[0].length) {
      const chan = input[0]
      const next = new Float32Array(this._buffer.length + chan.length)
      next.set(this._buffer)
      next.set(chan, this._buffer.length)
      this._buffer = next
      while (this._buffer.length >= this._chunkSize) {
        const chunk = this._buffer.slice(0, this._chunkSize)
        this.port.postMessage(chunk, [chunk.buffer])
        this._buffer = this._buffer.slice(this._chunkSize)
      }
    }
    return true
  }
}
registerProcessor('pcm-collector', PCMCollector)
`

export interface Listener {
  stop: () => void
  sampleRate: number
}

export async function startListening(onChunk: (chunk: Float32Array) => void): Promise<Listener> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const ctx = new AudioContext()
  if (ctx.state === 'suspended') await ctx.resume()
  await ctx.audioWorklet.addModule(
    URL.createObjectURL(new Blob([WORKLET_CODE], { type: 'application/javascript' }))
  )
  const source = ctx.createMediaStreamSource(stream)
  const node = new AudioWorkletNode(ctx, 'pcm-collector')
  node.port.onmessage = (e: MessageEvent<Float32Array>) => onChunk(e.data)
  source.connect(node)

  return {
    sampleRate: ctx.sampleRate,
    stop: () => {
      node.port.onmessage = null
      source.disconnect()
      node.disconnect()
      stream.getTracks().forEach((t) => t.stop())
      void ctx.close()
    },
  }
}