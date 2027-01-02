import {
  useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState,
  type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent,
} from 'react'
import { tracks } from '../data/portfolioData'
import { useSoundtrack } from '../lib/SoundtrackContext'
import { playSfx } from '../lib/radioSfx'
import { jag } from '../lib/torn'
import { CdDeck, CdDisc, DeckLid, PowerPlug, VintageRadio } from './RadioArt'

const fmt = (s: number) => { const v = Math.max(0, Math.floor(s)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}` }
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))

/* ── icons ──────────────────────────────────────────────────── */
const IconPrev = () => <svg viewBox="0 0 24 24" className="h-[1.05em] w-[1.05em]" fill="currentColor" aria-hidden><path d="M6 5h2.4v14H6z" /><path d="M20 5.7v12.6a.9.9 0 0 1-1.4.75L9.3 12.75a.9.9 0 0 1 0-1.5l9.3-6.3a.9.9 0 0 1 1.4.75z" /></svg>
const IconNext = () => <svg viewBox="0 0 24 24" className="h-[1.05em] w-[1.05em]" fill="currentColor" aria-hidden><path d="M15.6 5H18v14h-2.4z" /><path d="M4 5.7v12.6a.9.9 0 0 0 1.4.75l9.3-6.3a.9.9 0 0 0 0-1.5L5.4 4.95A.9.9 0 0 0 4 5.7z" /></svg>
const IconPlay = () => <svg viewBox="0 0 24 24" className="ml-[.14em] h-[1.25em] w-[1.25em]" fill="currentColor" aria-hidden><path d="M7 4.6v14.8a.8.8 0 0 0 1.22.68l12-7.4a.8.8 0 0 0 0-1.36l-12-7.4A.8.8 0 0 0 7 4.6z" /></svg>
const IconPause = () => <svg viewBox="0 0 24 24" className="h-[1.2em] w-[1.2em]" fill="currentColor" aria-hidden><rect x="6" y="4.5" width="4.4" height="15" rx="1.3" /><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.3" /></svg>
const IconEject = () => <svg viewBox="0 0 24 24" className="h-[1.05em] w-[1.05em]" fill="currentColor" aria-hidden><path d="M12 5.2 3.9 13.4a.8.8 0 0 0 .57 1.36h15.06a.8.8 0 0 0 .57-1.36z" /><rect x="4.4" y="16.6" width="15.2" height="2.6" rx="1.2" /></svg>

/* ── geometry helpers ───────────────────────────────────────── */
interface Box { x: number; y: number; w: number; h: number; cx: number; cy: number }
interface Geo { socket: Box | null; bay: Box | null; plugHome: Box | null; cdHome: Box | null; radio: Box | null }
type DragKind = 'plug' | 'cd'
interface Drag { kind: DragKind; dx: number; dy: number }

const plugTilt = (dx: number) => clamp(dx * 0.03, -13, 13)
const PLUG_HOME_TILT = -8

export interface RadioSceneProps {
  /** interactive while it is mounted and visible */
  active?: boolean
  reduced?: boolean
}

/**
 * "On The Air" — the interactive vintage radio + CD deck embedded in the
 * MY SOUNDTRACK card. Plug the power plug into the vintage radio to switch
 * it on, then drop a CD onto the deck: the lid closes, the disc spins and
 * the selected track starts playing through the shared soundtrack engine.
 * Works with mouse, touch and keyboard.
 */
export default function RadioScene({ active = true, reduced = false }: RadioSceneProps) {
  const S = useSoundtrack()
  const { radioOn, discIn, playing, idx, time, dur, muted, powerOn, insertDisc, ejectDisc, select, toggle } = S
  const tr = tracks[idx]
  const live = discIn && playing

  /* ── measured layout (stage-relative px) ─────────────────── */
  const stageRef = useRef<HTMLDivElement>(null)
  const radioWrapRef = useRef<HTMLDivElement>(null)
  const deckWrapRef = useRef<HTMLDivElement>(null)
  const plugAnchorRef = useRef<HTMLDivElement>(null)
  const cdAnchorRef = useRef<HTMLDivElement>(null)
  const socketHitRef = useRef<SVGCircleElement>(null)
  const bayRef = useRef<SVGCircleElement>(null)
  const [geo, setGeo] = useState<Geo>({ socket: null, bay: null, plugHome: null, cdHome: null, radio: null })

  const measure = useCallback(() => {
    const stage = stageRef.current
    if (!stage) return
    const sr = stage.getBoundingClientRect()
    /* the scene wrapper can be scaled/translated while it animates in; convert
       every rect into the stage's own (untransformed) coordinate space */
    const sx = sr.width / Math.max(1, stage.clientWidth)
    const sy = sr.height / Math.max(1, stage.clientHeight)
    const box = (el: Element | null): Box | null => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      if (r.width < 1 || r.height < 1) return null
      const w = r.width / sx
      const h = r.height / sy
      const x = (r.left - sr.left) / sx
      const y = (r.top - sr.top) / sy
      return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 }
    }
    setGeo({
      socket: box(socketHitRef.current), bay: box(bayRef.current),
      plugHome: box(plugAnchorRef.current), cdHome: box(cdAnchorRef.current), radio: box(radioWrapRef.current),
    })
  }, [])

  useLayoutEffect(() => {
    measure()
    const raf = requestAnimationFrame(measure)
    const ro = new ResizeObserver(measure)
    if (stageRef.current) ro.observe(stageRef.current)
    window.addEventListener('resize', measure)
    window.addEventListener('orientationchange', measure)
    return () => {
      cancelAnimationFrame(raf); ro.disconnect()
      window.removeEventListener('resize', measure); window.removeEventListener('orientationchange', measure)
    }
  }, [measure])

  /* ── snap targets ────────────────────────────────────────── */
  const plugSnap = useMemo(() => {
    if (!geo.socket || !geo.plugHome) return null
    return { dx: geo.socket.cx - geo.plugHome.cx + geo.plugHome.w * 0.333, dy: geo.socket.cy - geo.plugHome.cy }
  }, [geo])
  const cdSnap = useMemo(() => {
    if (!geo.bay || !geo.cdHome) return null
    return { dx: geo.bay.cx - geo.cdHome.cx, dy: geo.bay.cy - geo.cdHome.cy, scale: (geo.bay.w * 0.8867) / geo.cdHome.w }
  }, [geo])

  /* ── transient ui state ──────────────────────────────────── */
  const [drag, setDrag] = useState<Drag | null>(null)
  const [flying, setFlying] = useState(false)
  const [deny, setDeny] = useState(false)
  const [wiggle, setWiggle] = useState<DragKind | null>(null)
  const [nudge, setNudge] = useState<string | null>(null)
  const timers = useRef<Record<string, number>>({})
  const setTimer = useCallback((key: string, fn: () => void, ms: number) => {
    window.clearTimeout(timers.current[key])
    timers.current[key] = window.setTimeout(() => { timers.current[key] = 0; fn() }, ms)
  }, [])
  useEffect(() => () => {
    Object.values(timers.current).forEach(id => window.clearTimeout(id))
    timers.current = {}
  }, [])

  const showNudge = useCallback((text: string, ms = 2200) => {
    setNudge(text)
    setTimer('nudge', () => setNudge(null), ms)
  }, [setTimer])
  const wiggleProp = useCallback((kind: DragKind) => {
    setWiggle(kind)
    setTimer('wiggle', () => setWiggle(null), 520)
  }, [setTimer])

  /* ── actions ─────────────────────────────────────────────── */
  const connectPlug = useCallback(() => {
    if (S.radioOn) return
    powerOn()
    playSfx('plug', muted)
    setTimer('power', () => playSfx('power', muted), 240)
    showNudge('Power’s on — the valves are warming up. Now drop a disc.', 2400)
  }, [S.radioOn, powerOn, muted, setTimer, showNudge])

  const insertCd = useCallback(() => {
    if (S.discIn || flying) return
    insertDisc()
    setNudge(null)
    playSfx('insert', muted)
    if (reduced) return
    setFlying(true)
    setTimer('fly', () => setFlying(false), 470)
  }, [S.discIn, flying, insertDisc, muted, reduced, setTimer])

  const denyDrop = useCallback(() => {
    playSfx('deny', muted)
    setDeny(true)
    setTimer('deny', () => setDeny(false), 720)
    showNudge('No power yet — plug the radio in first.', 2400)
  }, [muted, setTimer, showNudge])

  const eject = useCallback(() => {
    if (!S.discIn) { showNudge('Nothing to eject — drop a disc onto the deck first.'); wiggleProp('cd'); return }
    ejectDisc()
    setNudge(null)
    playSfx('eject', muted)
  }, [S.discIn, ejectDisc, muted, showNudge, wiggleProp])

  const playPause = useCallback(() => {
    if (!S.discIn || flying) {
      showNudge(!S.radioOn ? 'Plug in the radio first, then drop a disc.' : 'Drop a disc onto the deck first.')
      return
    }
    setNudge(null)
    playSfx('tick', muted)
    toggle()
  }, [S.discIn, S.radioOn, flying, toggle, muted, showNudge])

  const step = useCallback((dir: 1 | -1) => {
    setNudge(null)
    playSfx('tick', muted)
    select(S.idx + dir, S.discIn ? S.playing : false)
  }, [S.idx, S.discIn, S.playing, select, muted])

  const pick = useCallback((i: number) => {
    playSfx('tick', muted)
    select(i, S.discIn)
    if (!S.discIn) showNudge(`“${tracks[((i % tracks.length) + tracks.length) % tracks.length].title}” queued — ${S.radioOn ? 'drop the disc onto the deck.' : 'plug in the radio first.'}`)
  }, [S.discIn, S.radioOn, select, muted, showNudge])

  /* keyboard / assistive-tech activation arrives as a click with detail 0 */
  const onPropClick = useCallback((kind: DragKind) => (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (e.detail !== 0) return
    if (kind === 'plug') { if (!S.radioOn) connectPlug(); else showNudge('The radio is already plugged in.') }
    else if (!S.discIn && !flying) { if (S.radioOn) insertCd(); else denyDrop() }
  }, [S.radioOn, S.discIn, flying, connectPlug, insertCd, denyDrop, showNudge])

  /* ── pointer dragging ────────────────────────────────────── */
  const dragRef = useRef<{ kind: DragKind; id: number; sx: number; sy: number; dx: number; dy: number; moved: boolean } | null>(null)

  const onDown = (kind: DragKind) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!active) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (kind === 'plug' && S.radioOn) return
    if (kind === 'cd' && (S.discIn || flying)) return
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ignore */ }
    dragRef.current = { kind, id: e.pointerId, sx: e.clientX, sy: e.clientY, dx: 0, dy: 0, moved: false }
    setDrag({ kind, dx: 0, dy: 0 })
    setNudge(null)
  }

  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current
    if (!d || d.id !== e.pointerId) return
    let dx = e.clientX - d.sx
    let dy = e.clientY - d.sy
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 6) return
      d.moved = true
    }
    /* keep the prop inside the stage (so it can never be lost off-screen) */
    const home = d.kind === 'plug' ? geo.plugHome : geo.cdHome
    const stage = stageRef.current
    if (home && stage) {
      const half = home.w * 0.5
      dx = clamp(dx, -home.cx + half * 0.72, stage.clientWidth - home.cx - half * 0.72)
      dy = clamp(dy, -home.cy + half * 0.72, stage.clientHeight - home.cy + 26)
    }
    d.dx = dx; d.dy = dy
    setDrag({ kind: d.kind, dx, dy })
  }

  const finishDrag = (e: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const d = dragRef.current
    if (!d || d.id !== e.pointerId) return
    dragRef.current = null
    try { e.currentTarget.releasePointerCapture(e.pointerId) } catch { /* ignore */ }
    setDrag(null)
    if (cancelled) return
    if (!d.moved) {
      /* with reduced motion a simple tap/click activates the prop; otherwise it's a hint */
      if (d.kind === 'plug') {
        if (reduced) { if (!S.radioOn) connectPlug(); return }
        wiggleProp('plug'); showNudge('Drag the plug into the socket on the side of the radio.')
      } else {
        if (reduced) { if (!S.discIn && !flying) { if (S.radioOn) insertCd(); else denyDrop() } return }
        wiggleProp('cd'); showNudge(S.radioOn ? 'Drag the disc onto the round deck bay.' : 'Drag the disc onto the deck — after plugging the radio in.')
      }
      return
    }
    if (d.kind === 'plug') {
      if (plugSnap && Math.hypot(d.dx - plugSnap.dx, d.dy - plugSnap.dy) < Math.max(64, (geo.plugHome?.w ?? 60) * 1.0)) connectPlug()
      else playSfx('tick', muted)
    } else {
      const near = cdSnap && Math.hypot(d.dx - cdSnap.dx, d.dy - cdSnap.dy) < Math.max(62, (geo.bay?.w ?? 100) * 0.52)
      if (!near) { playSfx('tick', muted); return }
      if (!S.radioOn) denyDrop()
      else insertCd()
    }
  }

  const onUp = (e: ReactPointerEvent<HTMLButtonElement>) => finishDrag(e, false)
  const onCancel = (e: ReactPointerEvent<HTMLButtonElement>) => finishDrag(e, true)

  /* ── derived transforms & highlights ─────────────────────── */
  const plugNear = !!drag && drag.kind === 'plug' && !S.radioOn && !!plugSnap &&
    Math.hypot(drag.dx - plugSnap.dx, drag.dy - plugSnap.dy) < Math.max(64, (geo.plugHome?.w ?? 60) * 1.0)
  const cdNearRaw = !!drag && drag.kind === 'cd' && !!cdSnap &&
    Math.hypot(drag.dx - cdSnap.dx, drag.dy - cdSnap.dy) < Math.max(62, (geo.bay?.w ?? 100) * 0.52)
  const cdNear = cdNearRaw && S.radioOn
  const cdDenyNear = cdNearRaw && !S.radioOn

  let plugT = `translate(0px, 0px) rotate(${PLUG_HOME_TILT}deg)`
  if (S.radioOn && plugSnap) plugT = `translate(${plugSnap.dx.toFixed(1)}px, ${plugSnap.dy.toFixed(1)}px) rotate(0deg)`
  else if (drag?.kind === 'plug') plugT = `translate(${drag.dx.toFixed(1)}px, ${drag.dy.toFixed(1)}px) rotate(${plugTilt(drag.dx).toFixed(2)}deg) scale(1.06)`

  const inTray = S.discIn || flying
  let cdT = 'translate(0px, 0px) rotate(-10deg) scale(1)'
  if (inTray && cdSnap) cdT = `translate(${cdSnap.dx.toFixed(1)}px, ${cdSnap.dy.toFixed(1)}px) rotate(0deg) scale(${cdSnap.scale.toFixed(3)})`
  else if (drag?.kind === 'cd') cdT = `translate(${drag.dx.toFixed(1)}px, ${drag.dy.toFixed(1)}px) rotate(${(-10 + clamp(drag.dx * 0.045, -16, 16)).toFixed(2)}deg) scale(1.07)`

  /* cable: radio grommet → plug tail */
  const cable = useMemo(() => {
    if (!geo.radio || !geo.plugHome) return null
    const anchor = { x: geo.radio.x + geo.radio.w * 0.79, y: geo.radio.y + geo.radio.h * 0.878 }
    let cx = geo.plugHome.cx
    let cy = geo.plugHome.cy
    let rot = PLUG_HOME_TILT
    if (S.radioOn && plugSnap) { cx += plugSnap.dx; cy += plugSnap.dy; rot = 0 }
    else if (drag?.kind === 'plug') { cx += drag.dx; cy += drag.dy; rot = plugTilt(drag.dx) }
    const off = (geo.plugHome.w * 44) / 96 * (drag?.kind === 'plug' ? 1.06 : 1)
    const rad = (rot * Math.PI) / 180
    const tail = { x: cx + Math.cos(rad) * off, y: cy + Math.sin(rad) * off }
    const dx = tail.x - anchor.x, dy = tail.y - anchor.y
    const dist = Math.hypot(dx, dy)
    const sag = Math.min(S.radioOn ? 20 : 78, 12 + dist * (S.radioOn ? 0.08 : 0.2))
    const c1 = { x: anchor.x + dx * 0.14 + 6, y: Math.max(anchor.y, tail.y) + sag }
    const c2 = { x: tail.x + Math.max(8, dist * 0.09), y: tail.y + sag * 0.8 }
    return {
      anchor, tail,
      d: `M ${anchor.x.toFixed(1)} ${anchor.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${tail.x.toFixed(1)} ${tail.y.toFixed(1)}`,
    }
  }, [geo, S.radioOn, plugSnap, drag])

  /* ── copy ────────────────────────────────────────────────── */
  const step1 = S.radioOn ? 'done' : 'active'
  const step2 = !S.radioOn ? 'todo' : S.discIn ? 'done' : 'active'
  const hint = nudge ?? (!S.radioOn
    ? 'Drag the plug into the socket on the right of the radio'
    : !S.discIn
      ? 'Power’s on — drop the disc onto the deck'
      : playing
        ? `Now spinning — ${tr.title} · ${tr.artist}`
        : 'Paused — press play to keep the disc spinning')
  const kicker = !S.radioOn ? 'STANDBY · PLUG IN' : !S.discIn ? 'ON AIR · DECK OPEN' : playing ? 'NOW SPINNING' : 'PAUSED'
  const lcdStatus = !S.radioOn ? 'STANDBY' : flying ? 'LOADING' : !S.discIn ? 'NO DISC' : playing ? 'PLAYING' : 'PAUSED'
  const pct = clamp(time / Math.max(0.1, dur), 0, 1)

  /* playlist auto-scroll to the selected disc */
  const stripRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(() => {
    const strip = stripRef.current, el = itemRefs.current[idx]
    if (!strip || !el) return
    strip.scrollTo({ left: el.offsetLeft - strip.clientWidth / 2 + el.clientWidth / 2, behavior: reduced ? 'auto' : 'smooth' })
  }, [idx, reduced])

  /* torn-paper table ridge */
  const ridgeLine = useMemo(() => jag(23, 72, 1.5).map(([x, j]) => `${x.toFixed(2)},${(9 + j * 1.15).toFixed(2)}`).join(' '), [])

  const deckBtn = (cls: string) => `rs-deck-btn ${cls}`

  return (
    <div className="radio-scene paper-surface absolute inset-0 overflow-hidden" data-radio-scene data-radio={S.radioOn ? 'on' : 'off'}
      data-disc={S.discIn ? 'in' : 'out'} data-playing={live ? 'true' : 'false'} data-active={active ? 'true' : 'false'}
      style={{ pointerEvents: active ? undefined : 'none' }}>
      <div className="rs-push">

        {/* ── header ─────────────────────────────────────────── */}
        <header className="rs-head">
          <div className="rs-headline">
            <span className="rs-script" aria-hidden>plug in · drop the disc.</span>
            <h2 className="sr-only">On the Air — plug in the vintage radio and drop a disc into the CD deck</h2>
            <div className="rs-giant giant giant-paper" aria-hidden>ON THE AIR</div>
          </div>
          <div className="rs-meta">
            <ol className="rs-steps" aria-label="Steps to start the music">
              <li className={`rs-step is-${step1}`} data-step="plug"><span className="rs-step-n" aria-hidden>{step1 === 'done' ? '✓' : '1'}</span>Plug in the radio</li>
              <li className={`rs-step is-${step2}`} data-step="disc"><span className="rs-step-n" aria-hidden>{step2 === 'done' ? '✓' : '2'}</span>Drop the disc</li>
            </ol>
            <p className="rs-hint" role="status" aria-live="polite" data-hint={nudge ? 'nudge' : 'state'}><span className="rs-hint-arrow" aria-hidden>→</span>{hint}</p>
          </div>
        </header>

        {/* ── stage ──────────────────────────────────────────── */}
        <div className="rs-stage" ref={stageRef}>

          {/* vintage radio */}
          <div className={`rs-radio-wrap ${radioOn ? 'is-on' : ''}`} ref={radioWrapRef}>
            <VintageRadio powered={radioOn} playing={live} reduced={reduced} socketRef={socketHitRef} socketNear={plugNear} />
            {live && !reduced && (
              <div className="rs-notes" aria-hidden>
                <span className="rs-note" style={{ animationDelay: '0s' }}>♪</span>
                <span className="rs-note" style={{ animationDelay: '.85s' }}>♫</span>
                <span className="rs-note" style={{ animationDelay: '1.65s' }}>♪</span>
              </div>
            )}
          </div>

          {/* CD deck */}
          <div className={`rs-deck-wrap ${deny ? 'is-deny' : ''} ${radioOn ? 'is-on' : ''}`} ref={deckWrapRef}>
            <CdDeck powered={radioOn} discIn={discIn} playing={live} reduced={reduced} bayRef={bayRef} bayNear={cdNear} bayDeny={cdDenyNear}
              readout={{ trackNo: idx + 1, title: tr.title, status: lcdStatus, time: fmt(time), dur: fmt(dur), pct }} />
            <DeckLid closed={discIn && !flying} />
            <div className="rs-deck-controls" role="group" aria-label="CD deck controls">
              <button type="button" className={deckBtn('is-prev')} onClick={() => step(-1)} aria-label="Previous track"><IconPrev /></button>
              <button type="button" className={deckBtn('is-play')} onClick={playPause} aria-label={playing && discIn ? 'Pause' : 'Play'} aria-pressed={live}>{playing && discIn ? <IconPause /> : <IconPlay />}</button>
              <button type="button" className={deckBtn('is-next')} onClick={() => step(1)} aria-label="Next track"><IconNext /></button>
              <button type="button" className={deckBtn('is-eject')} onClick={eject} aria-label="Eject disc" aria-disabled={!discIn}><IconEject /></button>
            </div>
          </div>

          {/* cable */}
          <svg className="rs-cable" aria-hidden>
            {cable && (
              <>
                <path d={cable.d} className="rs-cable-shadow" />
                <path d={cable.d} className="rs-cable-wire" />
                <path d={cable.d} className="rs-cable-shine" />
                <circle cx={cable.anchor.x} cy={cable.anchor.y} r="7.5" fill="#141414" />
                <circle cx={cable.anchor.x} cy={cable.anchor.y} r="3" fill="#4a4a4a" />
              </>
            )}
          </svg>

          {/* power plug */}
          <div className="rs-plug-anchor" ref={plugAnchorRef}>
            <button type="button"
              className={`rs-plug ${S.radioOn ? 'is-on' : ''} ${drag?.kind === 'plug' ? 'is-dragging' : ''} ${plugNear ? 'is-near' : ''} ${wiggle === 'plug' ? 'is-wiggle' : ''}`}
              style={{ transform: plugT }} onPointerDown={onDown('plug')} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel}
              onClick={onPropClick('plug')} aria-label={S.radioOn ? 'Power plug — connected' : 'Power plug — drag it into the socket on the radio'}
              aria-pressed={S.radioOn} aria-disabled={S.radioOn || undefined} data-rs-plug>
              <PowerPlug />
            </button>
          </div>

          {/* CD */}
          <div className="rs-cd-anchor" ref={cdAnchorRef}>
            <button type="button"
              className={`rs-cd ${inTray ? 'is-tray' : ''} ${S.discIn ? 'is-in' : ''} ${flying ? 'is-flying' : ''} ${S.discIn && playing && !flying ? 'is-spinning' : ''} ${drag?.kind === 'cd' ? 'is-dragging' : ''} ${cdNear ? 'is-near' : ''} ${cdDenyNear ? 'is-deny' : ''} ${wiggle === 'cd' ? 'is-wiggle' : ''}`}
              style={{ transform: cdT }} onPointerDown={onDown('cd')} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel}
              onClick={onPropClick('cd')}
              aria-label={inTray ? `${tr.title} — ${S.discIn ? (playing ? 'spinning' : 'paused') : 'loading'} in the deck` : `CD — ${tr.title}. Drag it onto the deck`}
              aria-disabled={inTray || undefined} data-rs-cd>
              <span className="rs-cd-spin"><CdDisc track={tr} /></span>
            </button>
          </div>
        </div>

        {/* ── red torn table: console + playlist ─────────────── */}
        <div className="rs-table">
          <svg className="rs-ridge" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id="rs-ridge-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f5502f" /><stop offset=".55" stopColor="#e8341c" /><stop offset="1" stopColor="#e23018" />
              </linearGradient>
            </defs>
            <polyline points={ridgeLine} fill="none" stroke="rgba(40,8,0,.35)" strokeWidth="14" vectorEffect="non-scaling-stroke" transform="translate(0 0.9)" />
            <polygon points={`0,32 ${ridgeLine} 100,32`} fill="url(#rs-ridge-grad)" />
            <polyline points={ridgeLine} fill="none" stroke="#ffffff" strokeWidth="7" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <polyline points={ridgeLine} fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="2.2" vectorEffect="non-scaling-stroke" transform="translate(0 -0.5)" strokeDasharray="14 8 4 9" />
          </svg>

          <div className="rs-table-inner">
            <div className="rs-console">
              <div className="rs-now">
                <span className="rs-now-kicker">{kicker}</span>
                <div className="rs-now-line">
                  <strong className="rs-now-title">{tr.title}</strong>
                  <span className="rs-now-artist">{tr.artist}</span>
                </div>
                <div className="rs-progress" aria-hidden>
                  <span>{fmt(time)}</span>
                  <i><b style={{ width: `${(pct * 100).toFixed(2)}%` }} /></i>
                  <span>{fmt(dur)}</span>
                </div>
              </div>
              <div className="rs-transport" role="group" aria-label="Music controls">
                <button type="button" className="rs-tbtn" onClick={() => step(-1)} aria-label="Previous track"><IconPrev /></button>
                <button type="button" className={`rs-tbtn is-main ${!discIn ? 'is-idle' : ''}`} onClick={playPause} aria-label={live ? 'Pause' : 'Play'} aria-pressed={live}>{live ? <IconPause /> : <IconPlay />}</button>
                <button type="button" className="rs-tbtn" onClick={() => step(1)} aria-label="Next track"><IconNext /></button>
                <button type="button" className={`rs-tbtn is-eject ${!discIn ? 'is-idle' : ''}`} onClick={eject} aria-label="Eject disc" aria-disabled={!discIn}><IconEject /></button>
              </div>
            </div>

            <div className="rs-playlist no-scrollbar" ref={stripRef} role="group" aria-label="CD collection">
              {tracks.map((t, i) => {
                const on = i === idx
                return (
                  <button key={t.title} type="button" ref={el => { itemRefs.current[i] = el }}
                    className={`rs-track ${on ? 'is-on' : ''}`} aria-pressed={on}
                    aria-label={`${on ? 'Selected' : 'Select'} ${t.title} by ${t.artist}${on && discIn && playing ? ' — spinning' : ''}`}
                    onClick={() => pick(i)} data-track={i}>
                    <span className="rs-track-disc">
                      <span className={`rs-track-inner ${on && discIn && playing && !reduced ? 'is-spin' : ''}`}><CdDisc track={t} flat /></span>
                    </span>
                    <span className="rs-track-text"><b>{t.title}</b><i>{t.artist}</i></span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
