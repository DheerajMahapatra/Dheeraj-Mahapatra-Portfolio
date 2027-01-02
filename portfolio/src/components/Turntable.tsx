import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { tracks, type Track } from '../data/portfolioData'
import { useSoundtrack } from '../lib/SoundtrackContext'
import PaperCard from './Card'
import RadioScene from './RadioScene'

const fmt = (s: number) => { const v = Math.max(0, Math.floor(s)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}` }
const INK = '#141414', PAPER = '#F6F1E7', MONO = '"JetBrains Mono", monospace', SANS = 'Inter, sans-serif'

/* ── album cover (used for thumbnails and CDs) ──────────────── */
function Cover({ t, px, round = false, className = '' }: { t: Track; px: number; round?: boolean; className?: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden ${round ? 'rounded-full' : 'rounded-2xl'} ${className}`}
      style={{ background: `linear-gradient(135deg, ${t.c1} 0%, ${t.c2} 100%)`, color: t.ink, fontSize: px }}>
      <span className="pointer-events-none absolute -right-[14%] -top-[18%] h-[62%] w-[62%] rounded-full border-[6px] border-current opacity-20" />
      <span className="pointer-events-none absolute -bottom-[26%] -left-[14%] h-[70%] w-[70%] rounded-full opacity-20" style={{ background: 'currentColor' }} />
      {round && <span className="pointer-events-none absolute inset-0 rounded-full"
        style={{ background: 'conic-gradient(from 15deg, rgba(255,255,255,.42), transparent 16%, transparent 30%, rgba(255,255,255,.24) 46%, transparent 60%, transparent 76%, rgba(255,255,255,.34) 88%, transparent)' }} />}
      <span className="relative font-black leading-none tracking-[-.05em]" style={{ fontSize: px * 0.36 }}>{t.art}</span>
    </span>
  )
}

/* ── icons ──────────────────────────────────────────────────── */
const IconPrev = () => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden><path d="M6 5h2.4v14H6z" /><path d="M20 5.7v12.6a.9.9 0 0 1-1.4.75L9.3 12.75a.9.9 0 0 1 0-1.5l9.3-6.3a.9.9 0 0 1 1.4.75z" /></svg>
const IconNext = () => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden><path d="M15.6 5H18v14h-2.4z" /><path d="M4 5.7v12.6a.9.9 0 0 0 1.4.75l9.3-6.3a.9.9 0 0 0 0-1.5L5.4 4.95A.9.9 0 0 0 4 5.7z" /></svg>
const IconPlay = () => <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill="currentColor" aria-hidden><path d="M7 4.6v14.8a.8.8 0 0 0 1.22.68l12-7.4a.8.8 0 0 0 0-1.36l-12-7.4A.8.8 0 0 0 7 4.6z" /></svg>
const IconPause = () => <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden><rect x="6" y="4.5" width="4.4" height="15" rx="1.3" /><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.3" /></svg>
const IconVolume = ({ muted }: { muted: boolean }) => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 9.6v4.8h3.3l4.2 3.5V6.1L7.3 9.6z" fill="currentColor" stroke="none" />
    {muted ? <><path d="M15.5 9.5l4.5 5M20 9.5l-4.5 5" /></> : <><path d="M15 9.2a4 4 0 0 1 0 5.6" /><path d="M17.6 6.8a7.4 7.4 0 0 1 0 10.4" /></>}
  </svg>
)

/* ── the deck (top-down Technics-style turntable) ───────────── */
function Deck({ playing, tr, reduced }: { playing: boolean; tr: Track; reduced: boolean }) {
  const idle = !playing
  const lab = idle
    ? { c1: '#f65a36', c2: '#bf1e0a', text: 'D', ink: '#fbf8f1', sub: 'DHEERAJ · 2026', serif: true }
    : { c1: tr.c1, c2: tr.c2, text: tr.art, ink: tr.ink, sub: tr.artist.split(',')[0].toUpperCase(), serif: false }
  const armAngle = playing ? 1.5 : -86
  const grooves = [146, 141.5, 137, 132, 127, 121, 115, 109, 103, 97, 91, 85, 79, 73, 67, 61]
  return (
    <svg viewBox="0 0 640 470" className="w-full drop-shadow-[0_28px_34px_rgba(70,10,0,.45)]" role="img"
      aria-label={`Turntable — ${playing ? `spinning ${tr.title} by ${tr.artist}` : 'idle, pick a CD to spin'}`}>
      <defs>
        <linearGradient id="tt-plinth" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff7e48" /><stop offset=".32" stopColor="#f14d26" /><stop offset=".72" stopColor="#d92e15" /><stop offset="1" stopColor="#a01a07" />
        </linearGradient>
        <linearGradient id="tt-bevel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".6" /><stop offset=".45" stopColor="#fff" stopOpacity=".06" /><stop offset="1" stopColor="#000" stopOpacity=".35" />
        </linearGradient>
        <radialGradient id="tt-vinyl" cx=".42" cy=".38" r=".72">
          <stop offset="0" stopColor="#262626" /><stop offset=".4" stopColor="#131313" /><stop offset=".82" stopColor="#1c1c1c" /><stop offset="1" stopColor="#070707" />
        </radialGradient>
        <linearGradient id="tt-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".45" stopColor="#c2c2c2" /><stop offset="1" stopColor="#6d6d6d" />
        </linearGradient>
        <linearGradient id="tt-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdeeb4" /><stop offset=".5" stopColor="#d3b057" /><stop offset="1" stopColor="#86641f" />
        </linearGradient>
        <linearGradient id="tt-brass-arm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff2c0" /><stop offset=".5" stopColor="#d9b965" /><stop offset="1" stopColor="#8a6824" />
        </linearGradient>
        <radialGradient id="tt-pivot" cx=".4" cy=".34" r=".82">
          <stop offset="0" stopColor="#525252" /><stop offset=".58" stopColor="#1d1d1d" /><stop offset="1" stopColor="#050505" />
        </radialGradient>
        <radialGradient id="tt-knob" cx=".35" cy=".3" r=".85">
          <stop offset="0" stopColor="#5c5c5c" /><stop offset=".6" stopColor="#232323" /><stop offset="1" stopColor="#070707" />
        </radialGradient>
        <linearGradient id="tt-btn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#505050" /><stop offset=".5" stopColor="#272727" /><stop offset="1" stopColor="#0e0e0e" />
        </linearGradient>
        <linearGradient id="tt-label" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lab.c1} /><stop offset="1" stopColor={lab.c2} />
        </linearGradient>
        <filter id="tt-glow" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="4.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="tt-arm-shadow" x="-25%" y="-25%" width="160%" height="160%">
          <feDropShadow dx="9" dy="13" stdDeviation="4.5" floodColor="#2a0500" floodOpacity=".42" />
        </filter>
      </defs>

      {/* feet peeking out */}
      {[[46, 28], [594, 28], [46, 442], [594, 442]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="19" fill="#171717" stroke="#000" strokeWidth="3" />)}

      {/* plinth */}
      <rect x="8" y="8" width="624" height="454" rx="24" fill="url(#tt-plinth)" stroke={INK} strokeWidth="5" />
      <rect x="15" y="15" width="610" height="440" rx="18" fill="none" stroke="url(#tt-bevel)" strokeWidth="3" />
      {/* corner screws */}
      {[[26, 26], [614, 26], [26, 390], [618, 386]].map(([x, y], i) => (
        <g key={i}><circle cx={x} cy={y} r="5.5" fill="#7d1d0c" stroke={INK} strokeWidth="2" /><path d={`M${x - 3} ${y} h6`} stroke={PAPER} strokeWidth="1.6" opacity=".75" /></g>
      ))}

      {/* platter + record */}
      <g transform="translate(230 232)">
        <circle r="175" fill="rgba(50,8,0,.35)" transform="translate(5 7)" />
        <circle r="174" fill="#181818" stroke={INK} strokeWidth="5" />
        <circle r="167.5" fill="none" stroke="url(#tt-metal)" strokeWidth="4" />
        <circle r="161" fill="none" stroke={PAPER} strokeOpacity=".5" strokeWidth="5" strokeDasharray="1.2 9.5" />
        <circle r="155" fill="#0b0b0b" />

        <g className={playing && !reduced ? 'tt-spin' : ''} style={{ transformOrigin: '0px 0px' }}>
          <circle r="151" fill="url(#tt-vinyl)" stroke="#000" strokeWidth="1.5" />
          {grooves.map((r, i) => <circle key={r} r={r} fill="none" stroke="#fff" strokeOpacity={i % 2 ? 0.075 : 0.04} strokeWidth={i % 4 === 0 ? 1.7 : 1} />)}
          <circle r="124" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="3" />
          <circle r="104" fill="none" stroke="#fff" strokeOpacity=".13" strokeWidth="2.4" />
          <circle r="56" fill="none" stroke="#000" strokeOpacity=".6" strokeWidth="3" />
          {/* centre label */}
          <circle r="54" fill="url(#tt-label)" stroke="#fff" strokeOpacity=".4" strokeWidth="2" />
          <circle r="47" fill="none" stroke={lab.ink} strokeOpacity=".38" strokeWidth="1.4" strokeDasharray="2 4" />
          <text x="0" y="-30" textAnchor="middle" fontSize="10" fill={lab.ink} opacity=".9">✦</text>
          {lab.serif
            ? <text x="0" y="16" textAnchor="middle" fontFamily="'Instrument Serif', Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="46" fill={lab.ink}>{lab.text}</text>
            : <text x="0" y="10" textAnchor="middle" fontFamily={SANS} fontWeight="900" fontSize="27" letterSpacing="-1" fill={lab.ink}>{lab.text}</text>}
          <text x="0" y="28" textAnchor="middle" fontFamily={MONO} fontSize="5.6" letterSpacing="1.1" fill={lab.ink} opacity=".85">{lab.sub}</text>
          <text x="0" y="-14" textAnchor="middle" fontFamily={MONO} fontSize="5.2" letterSpacing="1.6" fill={lab.ink} opacity=".75">33⅓ RPM · STEREO</text>
        </g>

        {/* static light streaks on the vinyl */}
        <path d="M -50.8 -23.7 L -137.8 -64.2 A 152 152 0 0 1 -76 -131.6 L -28 -48.5 A 56 56 0 0 0 -50.8 -23.7 Z" fill="#fff" opacity=".085" />
        <path d="M 50.8 23.7 L 137.8 64.2 A 152 152 0 0 1 76 131.6 L 28 48.5 A 56 56 0 0 0 50.8 23.7 Z" fill="#fff" opacity=".06" />
        <path d="M -48.5 28 L -131.6 76 A 152 152 0 0 1 -150.5 21.2 L -55.5 7.8 A 56 56 0 0 0 -48.5 28 Z" fill="#fff" opacity=".045" />

        {/* spindle */}
        <circle r="10.5" fill="url(#tt-metal)" stroke={INK} strokeWidth="2.5" />
        <circle r="4.2" fill="#3b3b3b" />
        <circle cx="-3" cy="-3" r="2" fill="#fff" opacity=".85" />
      </g>

      {/* arm rest + cue lever */}
      <g>
        <rect x="477" y="287" width="27" height="12" rx="5" fill="#1b1b1b" stroke={INK} strokeWidth="3" />
        <rect x="487" y="297" width="8" height="32" rx="2" fill="#2a2a2a" stroke={INK} strokeWidth="3" />
        <g transform="rotate(-22 452 182)">
          <rect x="445" y="160" width="13" height="44" rx="5" fill="#1e1e1e" stroke={INK} strokeWidth="3" />
          <rect x="442" y="152" width="19" height="12" rx="4" fill="url(#tt-brass)" stroke={INK} strokeWidth="2.5" />
        </g>
        <path d="M 430 206 q 14 8 26 2" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
      </g>

      {/* tonearm */}
      <g transform="translate(486 100)">
        <circle r="45" fill="url(#tt-pivot)" stroke={INK} strokeWidth="4.5" />
        <circle r="36" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="2" />
        <circle r="24" fill="url(#tt-brass)" stroke={INK} strokeWidth="3.5" />
        <circle r="12" fill="url(#tt-knob)" stroke={INK} strokeWidth="2.5" />
        <circle cx="-3.5" cy="-3.5" r="2.4" fill="#fff" opacity=".4" />
        <g style={{ transform: `rotate(${armAngle}deg)`, transition: reduced ? 'none' : 'transform 1.05s cubic-bezier(.45,.05,.2,1)' }} filter="url(#tt-arm-shadow)">
          {/* counterweight */}
          <rect x="12" y="-14" width="56" height="28" rx="9" fill="url(#tt-knob)" stroke={INK} strokeWidth="3" />
          <rect x="21" y="-14" width="6" height="28" fill="url(#tt-brass)" opacity=".9" />
          <rect x="49" y="-14" width="5" height="28" fill="url(#tt-brass)" opacity=".75" />
          {/* tube */}
          <path d="M 2 0 L -192 0" stroke="url(#tt-brass-arm)" strokeWidth="9.5" strokeLinecap="round" />
          <path d="M 0 -2.6 L -190 -2.6" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
          <path d="M 0 3 L -190 3" stroke="#3a2a08" strokeOpacity=".55" strokeWidth="2.2" strokeLinecap="round" />
          {/* S-bend to the headshell */}
          <path d="M -190 0 C -206 0, -210 -7, -224 -7 C -236 -7, -240 1, -252 3 L -262 4" fill="none" stroke="url(#tt-brass-arm)" strokeWidth="9.5" strokeLinecap="round" />
          <path d="M -190 -2.6 C -206 -2.6, -210 -9.6, -224 -9.6 C -236 -9.6, -240 -1.6, -252 0.4" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
          <rect x="-208" y="-9.5" width="14" height="19" rx="4" fill="#1f1f1f" stroke={INK} strokeWidth="2.5" />
          {/* headshell + cartridge + stylus */}
          <g transform="rotate(20 -250 5)">
            <rect x="-276" y="-6" width="46" height="20" rx="5" fill="#1c1c1c" stroke={INK} strokeWidth="3" />
            <rect x="-271" y="-2" width="36" height="3.6" rx="1.8" fill="#fff" opacity=".2" />
            <circle cx="-266" cy="4" r="2.2" fill="#d9d9d9" /><circle cx="-232" cy="4" r="2.2" fill="#d9d9d9" />
            <path d="M -276 -5 L -288 -14" stroke={INK} strokeWidth="4" strokeLinecap="round" />
            <rect x="-270" y="14" width="31" height="14" rx="3" fill="#E8341C" stroke={INK} strokeWidth="2.5" />
            <rect x="-264" y="17.5" width="18" height="2.6" rx="1.3" fill="#fff" opacity=".7" />
            <path d="M -255 28 L -255 35" stroke={INK} strokeWidth="3" strokeLinecap="round" />
            <circle cx="-255" cy="36.5" r="2.2" fill="#f6f1e7" stroke={INK} strokeWidth="1.5" />
          </g>
        </g>
      </g>

      {/* pitch fader */}
      <g transform="translate(10 0)">
        <text x="576" y="71" textAnchor="middle" fontFamily={MONO} fontSize="6.6" letterSpacing="1.6" fill={PAPER} opacity=".85">PITCH ADJUST</text>
        <rect x="552" y="80" width="48" height="262" rx="9" fill="#1b1b1b" stroke={INK} strokeWidth="4" />
        <rect x="555.5" y="83.5" width="41" height="255" rx="6.5" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="1.5" />
        <rect x="571" y="96" width="10" height="230" rx="5" fill="#040404" />
        {Array.from({ length: 17 }, (_, i) => (
          <line key={i} x1={i % 4 === 0 ? 588 : 591} y1={100 + i * 14} x2="597" y2={100 + i * 14} stroke="#fff" strokeOpacity={i % 4 === 0 ? 0.6 : 0.28} strokeWidth="1.2" />
        ))}
        <g style={{ transform: `translateY(${playing ? 11 : 0}px)`, transition: reduced ? 'none' : 'transform .7s cubic-bezier(.3,1.3,.5,1)' }}>
          <rect x="563" y="98" width="26" height="30" rx="5" fill="url(#tt-btn)" stroke={INK} strokeWidth="3" />
          <rect x="567" y="112" width="18" height="2.4" rx="1.2" fill={PAPER} />
          <circle cx="576" cy="106" r="2" fill={playing ? '#ff6a4a' : '#777'} />
        </g>
        <rect x="552" y="350" width="48" height="30" rx="5" fill="#0a0a0a" stroke="#fff" strokeOpacity=".25" strokeWidth="1.5" />
        <text x="576" y="361" textAnchor="middle" fontFamily={MONO} fontSize="5.8" letterSpacing="1.2" fill="#fff" opacity=".55">PITCH</text>
        <text x="576" y="373.5" textAnchor="middle" fontFamily={MONO} fontSize="10" fontWeight="700" fill={playing ? '#ff8a6c' : '#e9e2d6'}>{playing ? '+0.8%' : '0.0%'}</text>
      </g>

      {/* bottom strip: start/stop, speeds, brand, spec plate */}
      <g>
        <rect x="26" y="409" width="100" height="44" rx="10" fill="url(#tt-btn)" stroke={INK} strokeWidth="4" />
        <circle cx="45" cy="431" r="5.5" fill={playing ? '#ff4a2e' : '#4d1510'} filter={playing ? 'url(#tt-glow)' : undefined} />
        <text x="58" y="428" fontFamily={SANS} fontSize="8.6" fontWeight="800" letterSpacing=".6" fill={PAPER}>START</text>
        <text x="58" y="438.5" fontFamily={SANS} fontSize="8.6" fontWeight="800" letterSpacing=".6" fill={PAPER} opacity=".75">STOP</text>

        <rect x="132" y="409" width="44" height="44" rx="10" fill="#151515" stroke={INK} strokeWidth="4" />
        <text x="154" y="431" textAnchor="middle" fontFamily={SANS} fontSize="12.5" fontWeight="800" fill={PAPER}>33</text>
        <circle cx="154" cy="440" r="2.6" fill="#ff4a2e" filter="url(#tt-glow)" />
        <rect x="181" y="409" width="44" height="44" rx="10" fill="rgba(0,0,0,.14)" stroke={PAPER} strokeOpacity=".75" strokeWidth="2.5" />
        <text x="203" y="431" textAnchor="middle" fontFamily={SANS} fontSize="12.5" fontWeight="800" fill={PAPER} opacity=".92">45</text>
        <circle cx="203" cy="440" r="2.2" fill={PAPER} opacity=".45" />

        <text x="330" y="440" textAnchor="middle" fontFamily={SANS} fontSize="31" fontWeight="900" fontStyle="italic" letterSpacing=".5" fill="#fbf8f1"
          style={{ filter: 'drop-shadow(2px 2px 0 rgba(70,8,0,.5))' }}>Technics</text>
        <text x="330" y="452" textAnchor="middle" fontFamily={MONO} fontSize="6" letterSpacing="2.4" fill={PAPER} opacity=".78">QUARTZ DIRECT DRIVE TURNTABLE SYSTEM</text>

        <rect x="520" y="416" width="88" height="34" rx="4" fill="rgba(0,0,0,.36)" stroke={PAPER} strokeOpacity=".35" strokeWidth="1.2" />
        <text x="527" y="428" fontFamily={MONO} fontSize="5.7" letterSpacing=".4" fill={PAPER} opacity=".85">SL-1200 · 33⅓ / 45 RPM</text>
        <text x="527" y="437" fontFamily={MONO} fontSize="5.7" letterSpacing=".4" fill={PAPER} opacity=".7">AC 220–240V · 50/60 Hz</text>
        <text x="527" y="446" fontFamily={MONO} fontSize="5.7" letterSpacing=".4" fill={PAPER} opacity=".55">MADE FOR LONG NIGHTS</text>
      </g>
    </svg>
  )
}

/* ── section ────────────────────────────────────────────────── */
export default function Turntable() {
  const reduced = !!useReducedMotion()
  /* shared engine: the turntable, player and radio/CD deck control the same player */
  const P = useSoundtrack()
  const playerRef = P.playerRef
  const tr = tracks[P.idx]
  const stripRef = useRef<HTMLDivElement>(null)
  const cdRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    const strip = stripRef.current; const btn = cdRefs.current[P.idx]
    if (!strip || !btn) return
    strip.scrollTo({ left: btn.offsetLeft - strip.clientWidth / 2 + btn.clientWidth / 2, behavior: reduced ? 'auto' : 'smooth' })
  }, [P.idx, reduced])

  const pct = Math.min(100, (P.time / Math.max(0.1, P.dur)) * 100)

  const aside = P.playing ? (
    <span className="pill-label border border-signal/40 bg-white text-signal-deep shadow-sm">
      <span className="inline-block h-2 w-2 rounded-full bg-signal" style={{ animation: 'pulse-dot 1.6s ease-in-out infinite' }} />
      {!reduced && (
        <span className="inline-flex h-3 items-end gap-[2px]" aria-hidden>
          {[0, 1, 2].map(k => <span key={k} className="eq-bar h-3" style={{ animationDelay: `${k * 0.16}s` }} />)}
        </span>
      )}
      SPINNING · #{String(P.idx + 1).padStart(2, '0')}
    </span>
  ) : (
    <span className="pill-label border border-ink/20 bg-white/70 text-ink/70">
      <span className="text-signal">✦</span> PICK A CD TO SPIN
    </span>
  )

  return (
    <PaperCard id="soundtrack" kicker="on heavy rotation while building" title="MY SOUNDTRACK" aside={aside}>
      <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-9">
        {/* turntable */}
        <div className="relative min-w-0 px-1 sm:px-3">
          <Deck playing={P.playing} tr={tr} reduced={reduced} />
        </div>

        {/* player */}
        <div className="flex min-w-0 flex-col gap-4">
          <div className="rounded-[24px] border border-ink/10 bg-white p-5 shadow-[0_20px_40px_-24px_rgba(70,10,0,.5)] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-[11px] font-semibold tracking-[.14em] text-signal-deep">TRACK {String(P.idx + 1).padStart(2, '0')} · DESI ROTATION</p>
              {P.engine === 'youtube' ? (
                <a href={`https://www.youtube.com/watch?v=${tr.yt}`} target="_blank" rel="noopener noreferrer"
                  className="shrink-0 font-mono text-[10px] font-medium tracking-[.1em] text-ink/60 transition hover:text-signal-deep">
                  STREAMING · YOUTUBE ↗
                </a>
              ) : (
                <span className="shrink-0 font-mono text-[10px] font-medium tracking-[.1em] text-ink/60">
                  {P.engine === 'file' ? 'AUDIO FILE' : 'SYNTH PREVIEW'}
                </span>
              )}
            </div>

            <motion.div key={tr.title}
              initial={reduced ? false : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 flex items-center gap-4">
              <Cover t={tr} px={76} className="h-[76px] w-[76px] shadow-[0_12px_20px_-8px_rgba(40,10,0,.5)] ring-1 ring-black/10" />
              <div className="min-w-0">
                <h3 className="break-words text-[25px] font-extrabold leading-[1.05] tracking-[-.025em] sm:text-[28px]">{tr.title}</h3>
                <p className="mt-1 break-words text-[13.5px] leading-snug text-ink/70">{tr.artist}</p>
              </div>
            </motion.div>

            {/* the disc on screen: official YouTube embed for the current track */}
            <div className="relative mt-4 h-[148px] w-full overflow-hidden rounded-2xl border border-ink/10 bg-ink shadow-[0_16px_30px_-24px_rgba(40,10,0,.7)] sm:h-[176px]">
              <div className="absolute inset-0 grid place-items-center px-4 text-center"
                style={{ background: `linear-gradient(135deg, ${tr.c1} 0%, ${tr.c2} 100%)`, color: tr.ink }}>
                <span className="font-hand text-[21px] leading-tight opacity-90">
                  press play — streams “{tr.title}” from YouTube
                </span>
              </div>
              <div ref={playerRef} className="absolute inset-0 [&_iframe]:h-full [&_iframe]:w-full" />
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => P.select(P.idx - 1)} aria-label="Previous track"
                  className="grid h-10 w-10 place-items-center rounded-full text-ink/65 transition hover:bg-ink/5 hover:text-ink active:scale-95"><IconPrev /></button>
                <button type="button" onClick={P.toggle} aria-label={P.playing ? 'Pause' : 'Play'} aria-pressed={P.playing}
                  className="grid h-[58px] w-[58px] place-items-center rounded-full bg-signal text-paper shadow-[0_12px_20px_-8px_rgba(232,52,28,.7),inset_0_-3px_0_rgba(0,0,0,.18)] transition hover:scale-105 active:scale-95">
                  {P.playing ? <IconPause /> : <IconPlay />}
                </button>
                <button type="button" onClick={() => P.select(P.idx + 1)} aria-label="Next track"
                  className="grid h-10 w-10 place-items-center rounded-full text-ink/65 transition hover:bg-ink/5 hover:text-ink active:scale-95"><IconNext /></button>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden font-mono text-[10px] font-medium tracking-[.14em] text-ink/60 sm:block">VOL</span>
                <input type="range" aria-label="Volume" min={0} max={1} step={0.01} value={P.muted ? 0 : P.vol}
                  onChange={e => P.setVol(Number(e.target.value))} className="h-1 w-20 cursor-pointer accent-[#E8341C]" />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <span className="w-9 shrink-0 font-mono text-[11px] tabular-nums text-ink/80">{fmt(P.time)}</span>
              <label className="relative h-6 min-w-0 flex-1 cursor-pointer rounded-full focus-within:ring-2 focus-within:ring-signal focus-within:ring-offset-2">
                <span className="absolute inset-x-0 top-1/2 block h-[5px] -translate-y-1/2 overflow-hidden rounded-full bg-ink/10">
                  <span className="block h-full rounded-full bg-signal" style={{ width: `${pct}%` }} />
                </span>
                <span className="pointer-events-none absolute top-1/2 block h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-signal bg-white shadow" style={{ left: `${pct}%` }} />
                <input type="range" aria-label="Seek through track" min={0} max={Math.max(0.1, P.dur)} step={0.1} value={Math.min(P.time, P.dur)}
                  onChange={e => P.seek(Number(e.target.value))} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
              </label>
              <span className="w-9 shrink-0 text-right font-mono text-[11px] tabular-nums text-ink/65">{fmt(P.dur)}</span>
              <button type="button" onClick={P.toggleMute} aria-label={P.muted ? 'Unmute' : 'Mute'} aria-pressed={P.muted}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink/70 transition hover:bg-ink/5 hover:text-ink">
                <IconVolume muted={P.muted} />
              </button>
            </div>
          </div>

          <p className="px-1 font-hand text-[23px] leading-tight text-ink/75">
            {P.playing ? 'Needle down. Volume up. Just water in hand.' : 'Pick a disc, drop the needle, keep building.'}
          </p>
        </div>
      </div>

      {/* interactive radio + CD deck, moved here from the intro */}
      <div className="mt-8 border-t border-ink/10 pt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[.14em] text-ink/65">
            On the air · plug the radio in &amp; drop a disc
          </p>
          <span className="pill-label border border-ink/20 bg-white/70 text-ink/70">
            Mouse · Touch · Keyboard
          </span>
        </div>
        <div className="rs-embed">
          <RadioScene active reduced={reduced} />
        </div>
      </div>

      {/* CD collection */}
      <div className="mt-7 border-t border-ink/10 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[.14em] text-ink/65">
          <span>CD collection · {tracks.length} discs</span>
          <span className="text-ink/55">Scroll &amp; click a CD to play</span>
        </div>
        <div ref={stripRef} className="no-scrollbar relative -mx-1 mt-3 flex gap-4 overflow-x-auto px-1 pb-3 pt-2 sm:gap-5">
          {tracks.map((t, i) => {
            const on = i === P.idx
            return (
              <button key={t.title} ref={el => { cdRefs.current[i] = el }} type="button" onClick={() => P.select(i)} aria-label={`Play ${t.title} by ${t.artist}`} aria-pressed={on}
                className="group w-[92px] shrink-0 text-center">
                <span className={`relative mx-auto block h-[68px] w-[68px] rounded-full p-[3px] transition-all duration-300 ${on ? 'ring-[2.5px] ring-signal ring-offset-[3px] ring-offset-[#f0eade]' : 'group-hover:-translate-y-1'}`}>
                  <span className={`block h-full w-full ${on && P.playing && !reduced ? 'spin-disc' : ''} ${reduced ? '' : 'transition-transform duration-500 group-hover:rotate-[28deg]'}`}>
                    <Cover t={t} px={68} round className="h-full w-full shadow-[0_8px_12px_-5px_rgba(40,10,0,.5)]" />
                  </span>
                  <span className="pointer-events-none absolute left-1/2 top-1/2 block h-[17px] w-[17px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#f0eade] bg-[#241712] shadow-[inset_0_1px_2px_rgba(0,0,0,.7)]" />
                </span>
                <span className={`mt-2 block line-clamp-2 min-h-[29px] text-[12px] font-bold leading-[1.2] transition-colors group-hover:text-ink ${on ? 'text-ink' : 'text-ink/75'}`}>{t.title}</span>
                <span className="mt-1 block text-[10.5px] leading-[1.3] text-ink/65">{t.artist}</span>
              </button>
            )
          })}
        </div>
      </div>
    </PaperCard>
  )
}
