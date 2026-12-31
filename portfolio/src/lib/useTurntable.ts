import { useCallback, useEffect, useRef, useState } from 'react'
import { tracks } from '../data/portfolioData'

/**
 * Soundtrack engine.
 * - If `/public/audio/track-XX.mp3` exists it streams the real file.
 * - Otherwise each CD gets a small synthesized riff (root note, tempo and
 *   scale come from the track data) so the turntable always makes sound.
 */
export function useTurntable() {
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [dur, setDur] = useState(tracks[0].length)
  const [vol, setVolState] = useState(0.7)
  const [muted, setMuted] = useState(false)
  const [failed, setFailed] = useState<Record<number, boolean>>({})

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const ctxRef = useRef<AudioContext | null>(null)
  const masterRef = useRef<GainNode | null>(null)
  const timeRef = useRef(0)
  const volRef = useRef(vol); volRef.current = vol
  const mutedRef = useRef(muted); mutedRef.current = muted
  const nextRef = useRef<() => void>(() => {})
  const synth = !tracks[idx].src || !!failed[idx]

  const select = useCallback((i: number, autoplay = true) => {
    const n = ((i % tracks.length) + tracks.length) % tracks.length
    timeRef.current = 0
    setTime(0)
    setDur(tracks[n].length)
    setIdx(n)
    setPlaying(autoplay)
  }, [])
  const next = useCallback(() => select(idxRef.current + 1), [select])
  const idxRef = useRef(idx); idxRef.current = idx
  nextRef.current = next

  // live volume / mute
  useEffect(() => {
    const g = muted ? 0 : vol
    if (audioRef.current) audioRef.current.volume = g
    if (masterRef.current && ctxRef.current) masterRef.current.gain.setTargetAtTime(g * 0.42, ctxRef.current.currentTime, 0.03)
  }, [vol, muted])

  useEffect(() => {
    if (!playing) return
    const tr = tracks[idx]

    /* ── real audio file ── */
    if (!synth) {
      const a = audioRef.current ?? (audioRef.current = new Audio())
      let started = false
      a.src = tr.src
      a.preload = 'auto'
      a.onloadedmetadata = () => {
        if (Number.isFinite(a.duration) && a.duration > 0) setDur(a.duration)
        if (timeRef.current > 0) a.currentTime = timeRef.current
      }
      a.ontimeupdate = () => { timeRef.current = a.currentTime; setTime(a.currentTime) }
      a.onended = () => nextRef.current()
      a.onerror = () => setFailed(f => (f[idx] ? f : { ...f, [idx]: true }))
      a.oncanplay = () => {
        if (started) return
        started = true
        a.volume = mutedRef.current ? 0 : volRef.current
        a.play().catch(() => setFailed(f => (f[idx] ? f : { ...f, [idx]: true })))
      }
      a.load()
      return () => { a.onerror = null; a.onended = null; a.oncanplay = null; a.ontimeupdate = null; a.pause() }
    }

    /* ── synthesized riff ── */
    setDur(tr.length)
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    const c = ctxRef.current ?? (ctxRef.current = new AC())
    void c.resume()
    if (!masterRef.current) { const g = c.createGain(); g.connect(c.destination); masterRef.current = g }
    const master = masterRef.current
    master.gain.value = (mutedRef.current ? 0 : volRef.current) * 0.42

    const stepDur = 60 / tr.tempo / 2
    const melody = [0, 2, 4, 2, 5, 4, 2, 1, 0, 4, 7, 5, 4, 2, 1, -1, 0, 2, 4, 6, 5, 4, 2, 0, 1, 3, 5, 4, 2, 1, 0, -1]
    const bass = [0, 0, 2, 2, 3, 3, 1, 1]
    let step = 0
    let nextTime = c.currentTime + 0.06

    const tone = (type: OscillatorType, freq: number, t0: number, peak: number, attack: number, decay: number) => {
      const o = c.createOscillator(); const g = c.createGain()
      o.type = type; o.frequency.value = freq
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.linearRampToValueAtTime(peak, t0 + attack)
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + attack + decay)
      o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + attack + decay + 0.05)
    }

    const schedule = () => {
      while (nextTime < c.currentTime + 0.3) {
        const t0 = nextTime
        const m = melody[step % melody.length]
        if (m >= 0) {
          const sc = tr.scale
          const f = tr.root * Math.pow(2, sc[m % sc.length] / 12) * (step % 16 >= 12 ? 2 : 1)
          tone(idx % 3 === 1 ? 'triangle' : idx % 3 === 2 ? 'square' : 'sine', f, t0, idx % 3 === 2 ? 0.1 : 0.2, 0.02, stepDur * 3.1)
          tone('sine', f * 2, t0, 0.045, 0.02, stepDur * 1.5)
        }
        if (step % 4 === 0) {
          const bf = tr.root * Math.pow(2, bass[(step / 4) % bass.length] / 12) * 0.5
          tone('sine', bf, t0, 0.3, 0.03, stepDur * 6.5)
        }
        step++; nextTime += stepDur
      }
    }
    schedule()
    const noteTimer = window.setInterval(schedule, 80)

    let last = performance.now()
    const tick = window.setInterval(() => {
      const now = performance.now()
      timeRef.current += (now - last) / 1000
      last = now
      if (timeRef.current >= tr.length) { timeRef.current = 0; timeRef.current = 0; nextRef.current(); return }
      setTime(timeRef.current)
    }, 100)

    return () => { clearInterval(noteTimer); clearInterval(tick) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, idx, synth])

  useEffect(() => () => {
    audioRef.current?.pause()
    void ctxRef.current?.close()
  }, [])

  const toggle = useCallback(() => setPlaying(p => !p), [])
  const seek = useCallback((v: number) => {
    const d = durRef.current
    const t = Math.min(Math.max(0, v), d)
    timeRef.current = t; setTime(t)
    if (audioRef.current && !synthRef.current) audioRef.current.currentTime = t
  }, [])
  const durRef = useRef(dur); durRef.current = dur
  const synthRef = useRef(synth); synthRef.current = synth
  const setVol = useCallback((v: number) => { setVolState(v); if (v > 0) setMuted(false) }, [])
  const toggleMute = useCallback(() => setMuted(m => !m), [])

  return { idx, playing, time, dur, vol, muted, synth, toggle, select, next, prev: () => select(idxRef.current - 1), seek, setVol, toggleMute }
}
