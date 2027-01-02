import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { tracks } from '../data/portfolioData'

/**
 * Soundtrack engine — three sources, in priority order:
 *   1. `file`      real `/public/audio/track-XX.mp3` (used only when the host
 *                  actually serves an audio file for it)
 *   2. `youtube`   the official YouTube IFrame player streaming each disc's
 *                  `yt` link from `portfolioData.ts`
 *   3. `synth`     the built-in riff, so the deck still makes sound offline or
 *                  when the embed is blocked
 * `playerRef` is the on-screen box the YouTube iframe is mounted into.
 */
export type Engine = 'file' | 'youtube' | 'synth'

/* minimal typings for the pieces of the IFrame API we use */
interface YTPlayer {
  playVideo(): void; pauseVideo(): void; seekTo(seconds: number, allowSeekAhead: boolean): void
  loadVideoById(videoId: string): void; setVolume(volume: number): void; mute(): void; unMute(): void
  getPlayerState(): number; getCurrentTime(): number; getDuration(): number; destroy(): void
}
interface YTApi {
  Player: new (el: HTMLElement, options: Record<string, unknown>) => YTPlayer
  PlayerState: { UNSTARTED: number; ENDED: number; PLAYING: number; PAUSED: number; BUFFERING: number; CUED: number }
}

/* ── YouTube IFrame API (loaded once, on first play) ─────────── */
let ytApi: Promise<YTApi> | null = null
function loadYouTubeAPI(): Promise<YTApi> {
  if (ytApi) return ytApi
  ytApi = new Promise((resolve, reject) => {
    const w = window as unknown as { YT?: YTApi; onYouTubeIframeAPIReady?: () => void }
    if (w.YT?.Player) { resolve(w.YT); return }
    const prev = w.onYouTubeIframeAPIReady
    w.onYouTubeIframeAPIReady = () => { try { prev?.() } catch { /* ignore */ }; if (w.YT) resolve(w.YT) }
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    s.async = true
    s.onerror = () => { ytApi = null; reject(new Error('youtube-api-blocked')) }
    document.head.appendChild(s)
    window.setTimeout(() => {
      if (!w.YT?.Player) { ytApi = null; reject(new Error('youtube-api-timeout')) }
    }, 9000)
  })
  return ytApi
}

export function useTurntable(playerRef?: RefObject<HTMLDivElement | null>) {
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [dur, setDur] = useState(tracks[0].length)
  const [vol, setVolState] = useState(0.7)
  const [muted, setMuted] = useState(false)
  const [engine, setEngine] = useState<Engine>('youtube')

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const ctxRef = useRef<AudioContext | null>(null)
  const masterRef = useRef<GainNode | null>(null)
  const ytRef = useRef<YTPlayer | null>(null)
  const timeRef = useRef(0)
  const volRef = useRef(vol); volRef.current = vol
  const mutedRef = useRef(muted); mutedRef.current = muted
  const playingRef = useRef(playing); playingRef.current = playing
  const engineRef = useRef(engine); engineRef.current = engine
  const nextRef = useRef<() => void>(() => {})
  const synth = engine === 'synth'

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
  const swapRef = useRef(0)      // ignores the PAUSED noise emitted while swapping discs
  nextRef.current = next

  /* ── pick a source: real mp3s when the server really has them ── */
  useEffect(() => {
    let alive = true
    const first = tracks.find(t => t.src)?.src
    if (!first) return
    ;(async () => {
      try {
        const r = await fetch(first, { method: 'HEAD', cache: 'no-store' })
        const ct = (r.headers.get('content-type') || '').toLowerCase()
        if (alive && r.ok && ct.includes('audio')) setEngine('file')
      } catch { /* no local files → stream from YouTube */ }
    })()
    return () => { alive = false }
  }, [])

  // live volume / mute (all three engines)
  useEffect(() => {
    const g = muted ? 0 : vol
    if (audioRef.current) audioRef.current.volume = g
    if (masterRef.current && ctxRef.current) masterRef.current.gain.setTargetAtTime(g * 0.42, ctxRef.current.currentTime, 0.03)
    const p = ytRef.current
    if (p && engineRef.current === 'youtube') {
      try {
        p.setVolume(Math.round(g * 100))
        if (g === 0) p.mute(); else p.unMute()
      } catch { /* player not ready yet */ }
    }
  }, [vol, muted])

  /* ── engine: real audio file ── */
  useEffect(() => {
    if (engine !== 'file' || !playing) return
    const tr = tracks[idx]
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
    a.oncanplay = () => {
      if (started) return
      started = true
      a.volume = mutedRef.current ? 0 : volRef.current
      a.play().catch(() => setPlaying(false))
    }
    a.load()
    return () => { a.onerror = null; a.onended = null; a.oncanplay = null; a.ontimeupdate = null; a.pause() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, idx, playing])

  /* ── engine: YouTube ───────────────────────────────────────── */
  useEffect(() => {
    if (engine !== 'youtube') return
    if (!playing && !ytRef.current) return      // nothing to do before the first play
    let cancelled = false

    const boot = async (): Promise<void> => {
      let api: YTApi
      try { api = await loadYouTubeAPI() } catch { if (!cancelled) setEngine('synth'); return }
      if (cancelled) return
      const track = tracks[idxRef.current]

      if (!ytRef.current) {
        const host = playerRef?.current
        if (!host) { if (!cancelled) setEngine('synth'); return }
        const slot = document.createElement('div')
        slot.style.width = '100%'; slot.style.height = '100%'
        host.appendChild(slot)
        try {
          await new Promise<void>((res, rej) => {
            const timer = window.setTimeout(() => rej(new Error('yt-timeout')), 12000)
            ytRef.current = new api.Player(slot, {
              videoId: track.yt,
              width: '100%', height: '100%',
              playerVars: { controls: 0, modestbranding: 1, rel: 0, playsinline: 1, disablekb: 1, iv_load_policy: 3 },
              events: {
                onReady: () => { window.clearTimeout(timer); res() },
                onStateChange: (e: { target: YTPlayer; data: number }) => {
                  const S = api.PlayerState
                  if (e.data === S.PLAYING) setPlaying(true)
                  else if (e.data === S.PAUSED) {
                    if (Date.now() > swapRef.current) setPlaying(false)   // real user pause
                  } else if (e.data === S.ENDED) { setPlaying(false); nextRef.current() }
                  /* CUED/UNSTARTED fires while swapping discs — keep the UI state */
                },
                onError: () => { if (!cancelled) setEngine('synth') },
              },
            })
          })
        } catch { if (!cancelled) { ytRef.current = null; setEngine('synth') } ; return }
      } else {
        const cur = (ytRef.current as unknown as { getVideoData?: () => { video_id?: string } }).getVideoData?.().video_id
        if (cur !== track.yt) {
          swapRef.current = Date.now() + 1500
          try { ytRef.current.loadVideoById(track.yt) } catch { /* ignore */ }
        }
      }
      if (cancelled || !ytRef.current) return

      const p = ytRef.current
      const g = mutedRef.current ? 0 : volRef.current
      try { p.setVolume(Math.round(g * 100)); if (g === 0) p.mute() } catch { /* ignore */ }
      if (playing) {
        try { p.playVideo() } catch { setPlaying(false); return }
        // if the browser blocks playback, fall back to the honest paused state
        window.setTimeout(() => {
          if (!playingRef.current) return
          try {
            const st = p.getPlayerState()
            if (st !== 1 && st !== 3) setPlaying(false)   // not PLAYING / BUFFERING
          } catch { /* ignore */ }
        }, 2500)
      } else {
        try { p.pauseVideo() } catch { /* ignore */ }
      }
    }
    void boot()
    return () => { cancelled = true }
  }, [engine, idx, playing, playerRef])

  // transport clock for the YouTube player
  useEffect(() => {
    if (engine !== 'youtube' || !playing) return
    const id = window.setInterval(() => {
      const p = ytRef.current as unknown as { getCurrentTime?: () => number; getDuration?: () => number } | null
      if (!p?.getCurrentTime || !p.getDuration) return
      try {
        const t = p.getCurrentTime()
        if (Number.isFinite(t)) { timeRef.current = t; setTime(t) }
        const d = p.getDuration()
        if (Number.isFinite(d) && d > 0) setDur(d)
      } catch { /* ignore */ }
    }, 250)
    return () => window.clearInterval(id)
  }, [engine, playing])

  /* ── engine: synthesized riff ── */
  useEffect(() => {
    if (engine !== 'synth' || !playing) return
    const tr = tracks[idx]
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
      if (timeRef.current >= tr.length) { timeRef.current = 0; nextRef.current(); return }
      setTime(timeRef.current)
    }, 100)

    return () => { clearInterval(noteTimer); clearInterval(tick) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, idx, playing])

  useEffect(() => () => {
    audioRef.current?.pause()
    void ctxRef.current?.close()
    try { ytRef.current?.destroy() } catch { /* ignore */ }
    ytRef.current = null
  }, [])

  const toggle = useCallback(() => setPlaying(p => !p), [])
  /* preload the YouTube IFrame API as soon as the radio is plugged in so the
     first disc starts instantly (the player itself still waits for a gesture) */
  const warmup = useCallback(() => {
    if (engineRef.current !== 'youtube') return
    loadYouTubeAPI().catch(() => { /* the player effect retries / falls back to synth */ })
  }, [])
  const pause = useCallback(() => setPlaying(false), [])
  const seek = useCallback((v: number) => {
    const d = durRef.current
    const t = Math.min(Math.max(0, v), d)
    timeRef.current = t; setTime(t)
    if (engineRef.current === 'youtube' && ytRef.current) { try { ytRef.current.seekTo(t, true) } catch { /* ignore */ } }
    else if (engineRef.current === 'file' && audioRef.current) audioRef.current.currentTime = t
  }, [])
  const durRef = useRef(dur); durRef.current = dur
  const setVol = useCallback((v: number) => { setVolState(v); if (v > 0) setMuted(false) }, [])
  const toggleMute = useCallback(() => setMuted(m => !m), [])

  return { idx, playing, time, dur, vol, muted, synth, engine, toggle, select, next, prev: () => select(idxRef.current - 1), seek, setVol, toggleMute, warmup, pause, currentIdx: () => idxRef.current }
}
