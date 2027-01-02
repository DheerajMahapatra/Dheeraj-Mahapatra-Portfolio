/**
 * Tiny synthesized UI sounds for the hero radio + CD deck (no audio files).
 * Everything is created lazily on the first user gesture and gated by the
 * soundtrack mute flag, so the scene stays silent until someone interacts.
 */
export type SfxKind = 'plug' | 'power' | 'insert' | 'eject' | 'deny' | 'tick'

let ctx: AudioContext | null = null
let noiseBuf: AudioBuffer | null = null

function audio(): AudioContext | null {
  if (ctx) return ctx
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  try { ctx = new AC() } catch { return null }
  return ctx
}

function tone(c: AudioContext, out: AudioNode, type: OscillatorType, f0: number, f1: number, t0: number, dur: number, peak: number) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(f0, t0)
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(peak, t0 + Math.min(0.02, dur * 0.25))
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(out)
  o.start(t0)
  o.stop(t0 + dur + 0.03)
}

function whoosh(c: AudioContext, out: AudioNode, t0: number, dur: number, peak: number, sweep: [number, number]) {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.6), c.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const src = c.createBufferSource()
  src.buffer = noiseBuf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = 1.1
  f.frequency.setValueAtTime(sweep[0], t0)
  f.frequency.exponentialRampToValueAtTime(sweep[1], t0 + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(peak, t0 + dur * 0.35)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(f).connect(g).connect(out)
  src.start(t0)
  src.stop(t0 + dur + 0.02)
}

export function playSfx(kind: SfxKind, muted = false) {
  if (muted) return
  const c = audio()
  if (!c) return
  try { if (c.state === 'suspended') void c.resume() } catch { /* ignore */ }
  const out = c.createGain()
  out.gain.value = 0.5
  out.connect(c.destination)
  const t = c.currentTime + 0.01

  switch (kind) {
    case 'plug':
      tone(c, out, 'triangle', 210, 90, t, 0.09, 0.35)
      tone(c, out, 'square', 1300, 700, t, 0.035, 0.06)
      whoosh(c, out, t + 0.01, 0.12, 0.06, [2200, 900])
      break
    case 'power':
      /* valve-radio warm-up: soft hum swell + a little major arpeggio */
      tone(c, out, 'sawtooth', 60, 60, t, 0.5, 0.045)
      tone(c, out, 'sine', 523.25, 523.25, t + 0.06, 0.34, 0.13)
      tone(c, out, 'sine', 659.25, 659.25, t + 0.16, 0.34, 0.1)
      tone(c, out, 'sine', 783.99, 783.99, t + 0.26, 0.42, 0.11)
      tone(c, out, 'triangle', 1046.5, 1046.5, t + 0.36, 0.5, 0.05)
      whoosh(c, out, t, 0.32, 0.035, [500, 1800])
      break
    case 'insert':
      /* slide in → glass lid thunk → bright confirm */
      whoosh(c, out, t, 0.34, 0.08, [700, 3200])
      tone(c, out, 'triangle', 150, 88, t + 0.3, 0.11, 0.3)
      tone(c, out, 'sine', 880, 880, t + 0.36, 0.2, 0.09)
      tone(c, out, 'sine', 1318.5, 1318.5, t + 0.44, 0.28, 0.08)
      break
    case 'eject':
      whoosh(c, out, t, 0.26, 0.07, [2800, 900])
      tone(c, out, 'triangle', 660, 330, t + 0.04, 0.22, 0.12)
      break
    case 'deny':
      tone(c, out, 'square', 130, 110, t, 0.08, 0.11)
      tone(c, out, 'square', 130, 104, t + 0.12, 0.1, 0.1)
      break
    case 'tick':
      tone(c, out, 'sine', 1250, 1100, t, 0.035, 0.06)
      break
  }
}
