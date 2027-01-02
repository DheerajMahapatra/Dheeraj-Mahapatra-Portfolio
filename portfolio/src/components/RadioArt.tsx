import type { Ref } from 'react'
import type { Track } from '../data/portfolioData'

const INK = '#141414'
const PAPER = '#F6F1E7'
const MONO = '"JetBrains Mono", monospace'
const SANS = 'Inter, sans-serif'
const HAND = '"Mrs Saint Delafield", "Caveat", cursive'

/* ─────────────────────────────────────────────────────────────
   Vintage table radio — ivory shell, ink speaker grille with a
   live equalizer, amber back-lit dial, brass knobs, pilot lamp,
   telescopic antenna and a side AC socket for the power plug.
   ───────────────────────────────────────────────────────────── */
export interface VintageRadioProps {
  powered: boolean
  playing: boolean
  reduced: boolean
  socketRef?: Ref<SVGCircleElement>
  /** the plug is hovering close enough to snap in */
  socketNear?: boolean
}

const EQ_STATIC = [8, 15, 11, 19, 13, 17, 9]
const EQ_LIVE = [22, 34, 26, 38, 24, 32, 20]

export function VintageRadio({ powered, playing, reduced, socketRef, socketNear = false }: VintageRadioProps) {
  const live = powered && playing && !reduced
  const slats = [142, 154, 166, 178, 190, 202, 214, 226, 238, 250, 262]
  return (
    <svg viewBox="0 0 600 410" className={`rs-radio-art block w-full ${powered ? 'rs-on' : ''} ${playing ? 'rs-playing' : ''}`}
      role="img" aria-label={powered ? `Vintage radio, switched on${playing ? ', playing music' : ''}` : 'Vintage radio, switched off — plug it in to switch it on'}>
      <defs>
        <linearGradient id="ra-shell" x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" stopColor="#fdfaf1" /><stop offset=".42" stopColor="#f3ead8" /><stop offset=".82" stopColor="#e3d6bf" /><stop offset="1" stopColor="#cfc0a6" />
        </linearGradient>
        <linearGradient id="ra-band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5502f" /><stop offset=".55" stopColor="#e8341c" /><stop offset="1" stopColor="#bf2410" />
        </linearGradient>
        <linearGradient id="ra-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdeeb4" /><stop offset=".48" stopColor="#d6b25a" /><stop offset="1" stopColor="#86641f" />
        </linearGradient>
        <linearGradient id="ra-brass-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff0bd" /><stop offset=".5" stopColor="#d8b45c" /><stop offset="1" stopColor="#8b6823" />
        </linearGradient>
        <radialGradient id="ra-speaker" cx=".42" cy=".36" r=".78">
          <stop offset="0" stopColor="#332e28" /><stop offset=".55" stopColor="#191613" /><stop offset="1" stopColor="#070606" />
        </radialGradient>
        <linearGradient id="ra-dial" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d2c16" /><stop offset=".55" stopColor="#241809" /><stop offset="1" stopColor="#140d06" />
        </linearGradient>
        <radialGradient id="ra-dial-lit" cx=".5" cy=".55" r=".7">
          <stop offset="0" stopColor="#ffcf7a" stopOpacity=".95" /><stop offset=".55" stopColor="#f59a3c" stopOpacity=".62" /><stop offset="1" stopColor="#c2561a" stopOpacity=".3" />
        </radialGradient>
        <radialGradient id="ra-knob" cx=".36" cy=".3" r=".85">
          <stop offset="0" stopColor="#5b4c33" /><stop offset=".55" stopColor="#2a2116" /><stop offset="1" stopColor="#0d0a07" />
        </radialGradient>
        <linearGradient id="ra-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".45" stopColor="#c9c4ba" /><stop offset="1" stopColor="#6f6a61" />
        </linearGradient>
        <linearGradient id="ra-socket" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3a3a" /><stop offset=".5" stopColor="#1c1c1c" /><stop offset="1" stopColor="#080808" />
        </linearGradient>
        <radialGradient id="ra-amber" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ffd88f" stopOpacity=".9" /><stop offset="1" stopColor="#ffd88f" stopOpacity="0" />
        </radialGradient>
        <filter id="ra-glow" x="-150%" y="-150%" width="400%" height="400%">
          <feGaussianBlur stdDeviation="3.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="ra-soft" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <clipPath id="ra-body-clip"><rect x="48" y="106" width="458" height="256" rx="36" /></clipPath>
        <clipPath id="ra-grille-clip"><circle cx="168" cy="209" r="67" /></clipPath>
        <clipPath id="ra-dial-clip"><rect x="302" y="138" width="172" height="80" rx="9" /></clipPath>
      </defs>

      {/* warm glow behind the shell when switched on */}
      <ellipse className="rs-radio-halo" cx="277" cy="228" rx="252" ry="168" fill="url(#ra-amber)" filter="url(#ra-soft)" />

      {/* telescopic antenna */}
      <g strokeLinecap="round">
        <path d="M474 112 L512 70" stroke={INK} strokeWidth="11" />
        <path d="M474 112 L512 70" stroke="url(#ra-metal)" strokeWidth="5.5" />
        <path d="M512 70 L562 20" stroke={INK} strokeWidth="7.5" />
        <path d="M512 70 L562 20" stroke="url(#ra-metal)" strokeWidth="3.2" />
        <circle className="rs-antenna-tip" cx="562" cy="20" r="6.5" fill="#e8341c" stroke={INK} strokeWidth="2.6" />
      </g>

      {/* carry handle */}
      <path d="M178 112 C 178 56 202 46 276 46 C 350 46 374 56 374 112" fill="none" stroke={INK} strokeWidth="17" strokeLinecap="round" />
      <path d="M178 112 C 178 56 202 46 276 46 C 350 46 374 56 374 112" fill="none" stroke="url(#ra-brass-v)" strokeWidth="8" strokeLinecap="round" />
      <path d="M195 84 C 204 62 226 54 262 52" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.4" strokeLinecap="round" />

      {/* shadow + feet */}
      <ellipse cx="277" cy="384" rx="228" ry="13" fill="rgba(40,14,4,.32)" />
      <rect x="92" y="352" width="64" height="26" rx="10" fill="#1b1611" stroke={INK} strokeWidth="4.5" />
      <rect x="392" y="352" width="64" height="26" rx="10" fill="#1b1611" stroke={INK} strokeWidth="4.5" />

      {/* shell */}
      <rect x="48" y="106" width="458" height="256" rx="36" fill="url(#ra-shell)" stroke={INK} strokeWidth="5.5" />
      <rect x="56.5" y="114.5" width="441" height="239" rx="29" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="2.4" />

      {/* red base band + signature */}
      <g clipPath="url(#ra-body-clip)">
        <rect x="48" y="309" width="458" height="56" fill="url(#ra-band)" />
        <path d="M48 309 H506" stroke={INK} strokeWidth="4.5" />
        <path d="M56 316.5 H498" stroke="#fff" strokeOpacity=".2" strokeWidth="2" />
        <text x="76" y="345" fontFamily={HAND} fontSize="30" fill={PAPER}>Dheeraj</text>
        <text x="492" y="336" textAnchor="end" fontFamily={MONO} fontSize="6.6" letterSpacing="1.7" fill={PAPER} opacity=".85">MODEL 2026 · SOLID STATE</text>
        <text x="492" y="346" textAnchor="end" fontFamily={MONO} fontSize="6.6" letterSpacing="1.7" fill={PAPER} opacity=".6">FM · AM · CD HI-FI</text>
      </g>

      {/* speaker grille */}
      <circle cx="168" cy="209" r="89" fill="url(#ra-brass)" stroke={INK} strokeWidth="4.5" />
      <circle cx="168" cy="209" r="80.5" fill={INK} />
      <circle cx="168" cy="209" r="76" fill="url(#ra-speaker)" />
      <g clipPath="url(#ra-grille-clip)">
        {slats.map(y => (
          <path key={y} d={`M 88 ${y} Q 168 ${y + 7} 248 ${y}`} fill="none" stroke={PAPER} strokeOpacity=".17" strokeWidth="2.6" />
        ))}
        <rect x="60" y="130" width="216" height="60" fill="url(#ra-amber)" className="rs-grille-warm" />
      </g>
      {/* brass badge on the grille */}
      <rect x="132" y="131" width="72" height="21" rx="7" fill="url(#ra-brass-v)" stroke={INK} strokeWidth="2.6" />
      <text x="168" y="145.2" textAnchor="middle" fontFamily={MONO} fontSize="7.6" fontWeight="800" letterSpacing="1.9" fill={INK}>AIRLINE</text>

      {/* live equalizer, drawn on the lower half of the grille */}
      <g filter={live ? 'url(#ra-glow)' : undefined}>
        {EQ_STATIC.map((h, i) => (
          <rect key={i} className={`rs-eq-bar ${live ? 'is-live' : ''}`} x={129 + i * 12} y={268 - (live ? EQ_LIVE[i] : powered ? h : h * 0.6)} width="6" height={live ? EQ_LIVE[i] : powered ? h : h * 0.6} rx="3"
            fill={live ? '#ffc46b' : powered ? '#e8b767' : '#8b8172'} opacity={powered ? 0.95 : 0.55}
            style={live ? { animationDelay: `${(i % 4) * 0.13 + i * 0.04}s`, animationDuration: `${0.82 + (i % 3) * 0.16}s` } : undefined} />
        ))}
      </g>
      <circle cx="168" cy="209" r="80" fill="none" stroke="url(#ra-brass)" strokeOpacity=".55" strokeWidth="1.6" />

      {/* power pilot lamp + dial window */}
      <circle cx="471" cy="132" r="10" fill="url(#ra-amber)" className="rs-pilot-halo" />
      <circle cx="471" cy="132" r="6.6" fill={powered ? '#ffb347' : '#5b1c0e'} stroke={INK} strokeWidth="2.6" className="rs-pilot" />
      <rect x="294" y="129" width="188" height="99" rx="17" fill="url(#ra-brass)" stroke={INK} strokeWidth="4.2" />
      <rect x="302" y="138" width="172" height="80" rx="9" fill="url(#ra-dial)" stroke={INK} strokeWidth="2.6" />
      <g clipPath="url(#ra-dial-clip)">
        {/* amber backlight */}
        <rect className="rs-dial-lit" x="302" y="138" width="172" height="80" fill="url(#ra-dial-lit)" />
        {/* FM scale */}
        {Array.from({ length: 29 }, (_, i) => {
          const x = 314 + i * 5.3
          const tall = i % 4 === 0
          return <line key={i} x1={x} y1="152" x2={x} y2={tall ? 163 : 158.5} stroke="#ffe2ad" strokeOpacity={powered ? (tall ? 0.92 : 0.62) : 0.42} strokeWidth={tall ? 1.6 : 1.1} />
        })}
        {[['88', 314], ['92', 338], ['96', 362], ['100', 386], ['104', 410], ['108', 434], ['FM', 458]].map(([t, x]) => (
          <text key={t} x={x as number} y="175" textAnchor="middle" fontFamily={MONO} fontSize="7" fontWeight="700" fill="#ffe6ba" opacity={powered ? 0.95 : 0.5}>{t}</text>
        ))}
        <line x1="312" y1="184" x2="464" y2="184" stroke="#ffe2ad" strokeOpacity=".35" strokeWidth="1" />
        <text x="314" y="198" fontFamily={MONO} fontSize="6.4" letterSpacing="1.1" fill="#ffe2ad" opacity={powered ? 0.8 : 0.42}>AM · SW · 540 — 1600</text>
        <text x="460" y="198" textAnchor="end" fontFamily={MONO} fontSize="6.2" letterSpacing="1.2" fill="#ff8f6b" opacity={powered ? 0.95 : 0.45}>STEREO</text>
        {/* sweeping tuning needle */}
        <g className={`rs-needle ${powered && !reduced ? 'is-live' : ''}`}>
          <line x1="388" y1="140" x2="388" y2="187" stroke="#ff5a36" strokeWidth="2.6" strokeLinecap="round" filter={powered ? 'url(#ra-glow)' : undefined} />
          <circle cx="388" cy="143" r="3.4" fill="#ffd0a6" />
        </g>
        {/* glass reflection */}
        <path d="M302 138 L352 138 L318 218 L302 218 Z" fill="#fff" opacity=".07" />
      </g>
      <rect x="306" y="142" width="164" height="72" rx="6" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="1.4" />

      {/* brass knobs */}
      {[{ cx: 336, label: 'TUNE', rot: powered ? 26 : -44 }, { cx: 408, label: 'VOLUME', rot: powered ? 34 : -58 }].map((k, i) => (
        <g key={k.label}>
          <circle cx={k.cx} cy={272} r="27" fill="url(#ra-brass)" stroke={INK} strokeWidth="4" />
          <circle cx={k.cx} cy={272} r="20" fill="url(#ra-knob)" stroke={INK} strokeWidth="2.6" />
          <circle cx={k.cx} cy={272} r="14.5" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="1.4" />
          <g transform={`translate(${k.cx} 272)`}>
            <g style={{ transform: `rotate(${k.rot}deg)`, transition: reduced ? 'none' : `transform .7s cubic-bezier(.3,1.25,.4,1) ${0.12 + i * 0.08}s` }}>
              <line x1="0" y1="-4" x2="0" y2="-17" stroke="#ffcf7a" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="0" cy="-17" r="2.2" fill="#ffe7bd" />
            </g>
          </g>
          <text x={k.cx} y="310" textAnchor="middle" fontFamily={MONO} fontSize="6.4" fontWeight="700" letterSpacing="1.3" fill={INK} opacity=".55">{k.label}</text>
        </g>
      ))}

      {/* power toggle */}
      <rect x="450" y="246" width="32" height="52" rx="9" fill="#1f1a15" stroke={INK} strokeWidth="3.6" />
      <rect x="454" y="250" width="24" height="44" rx="6" fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth="1.4" />
      <g transform="translate(466 262)">
        <g style={{ transform: `translateY(${powered ? 23 : 0}px)`, transition: reduced ? 'none' : 'transform .32s cubic-bezier(.3,1.5,.5,1)' }}>
          <rect x="-8" y="-8" width="16" height="16" rx="5" fill="url(#ra-brass-v)" stroke={INK} strokeWidth="2.4" />
          <circle cx="0" cy="-2" r="2" fill="#fff" opacity=".7" />
        </g>
      </g>
      <text x="466" y="310" textAnchor="middle" fontFamily={MONO} fontSize="6.4" fontWeight="700" letterSpacing="1.3" fill={INK} opacity=".55">POWER</text>

      {/* side AC socket — the plug snaps in here */}
      <text x="524" y="244" textAnchor="middle" fontFamily={MONO} fontSize="6.4" fontWeight="700" letterSpacing="1.2" fill={INK} opacity=".62">AC IN</text>
      <g data-rs-socket>
        {socketNear && (
          <circle cx="524" cy="284" r="46" fill="none" stroke="#ffcf7a" strokeWidth="3" strokeDasharray="5 6" className="rs-socket-ring" filter="url(#ra-glow)" />
        )}
        <rect x="503" y="252" width="43" height="64" rx="12" fill="url(#ra-socket)" stroke={INK} strokeWidth="4" />
        <rect x="508" y="257" width="33" height="54" rx="8" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="1.5" />
        <circle cx="524.5" cy="274" r="7.2" fill="#040404" stroke="url(#ra-brass)" strokeWidth="2.6" />
        <circle cx="524.5" cy="294" r="7.2" fill="#040404" stroke="url(#ra-brass)" strokeWidth="2.6" />
        <circle cx="524.5" cy="284" r="1.6" fill="#fff" opacity=".3" />
        <circle className="rs-socket-led" cx="524.5" cy="308" r="2.2" fill={powered ? '#ffb347' : '#3a2c1c'} />
        {/* invisible, transform-free hit box used to aim the snapping plug */}
        <circle ref={socketRef} data-rs-socket-hit cx="524.5" cy="284" r="30" fill="transparent" />
      </g>
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────
   Top-loading CD deck — ink shell, circular bay, LCD readout,
   transport wells and a glass lid that closes over the disc.
   ───────────────────────────────────────────────────────────── */
export interface DeckReadout {
  trackNo: number
  title: string
  status: string
  time: string
  dur: string
  /** 0..1 progress */
  pct: number
}

export interface CdDeckProps {
  powered: boolean
  discIn: boolean
  playing: boolean
  reduced: boolean
  readout: DeckReadout
  bayRef?: Ref<SVGCircleElement>
  bayNear?: boolean
  bayDeny?: boolean
}

export function CdDeck({ powered, discIn, playing, reduced, readout, bayRef, bayNear = false, bayDeny = false }: CdDeckProps) {
  const pct = Math.min(1, Math.max(0, readout.pct))
  return (
    <svg viewBox="0 0 520 400" className={`rs-deck-art block w-full ${powered ? 'rs-on' : ''} ${discIn ? 'rs-has-disc' : ''} ${playing ? 'rs-playing' : ''}`}
      role="img" aria-label={`CD deck, ${powered ? 'powered' : 'no power'}, ${discIn ? (playing ? 'spinning' : 'paused') : 'empty'}`}>
      <defs>
        <linearGradient id="rd-shell" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#3a3a3a" /><stop offset=".35" stopColor="#1f1f1f" /><stop offset="1" stopColor="#0a0a0a" />
        </linearGradient>
        <linearGradient id="rd-panel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#161616" /><stop offset="1" stopColor="#050505" />
        </linearGradient>
        <radialGradient id="rd-bay" cx=".42" cy=".36" r=".78">
          <stop offset="0" stopColor="#2b2b2b" /><stop offset=".55" stopColor="#111" /><stop offset="1" stopColor="#030303" />
        </radialGradient>
        <linearGradient id="rd-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdeeb4" /><stop offset=".48" stopColor="#d6b25a" /><stop offset="1" stopColor="#86641f" />
        </linearGradient>
        <linearGradient id="rd-lcd" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2c20" /><stop offset="1" stopColor="#0a130d" />
        </linearGradient>
        <radialGradient id="rd-bay-glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ffc46b" stopOpacity=".38" /><stop offset=".7" stopColor="#ff9a3c" stopOpacity=".12" /><stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rd-lid" cx=".34" cy=".26" r=".85">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".34" /><stop offset=".34" stopColor="#ffffff" stopOpacity=".08" /><stop offset=".72" stopColor="#9fd0ff" stopOpacity=".05" /><stop offset="1" stopColor="#000000" stopOpacity=".22" />
        </radialGradient>
        <filter id="rd-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <clipPath id="rd-lcd-clip"><rect x="309" y="93" width="154" height="60" rx="7" /></clipPath>
      </defs>

      {/* warm halo behind the deck when powered */}
      <ellipse className="rs-deck-halo" cx="260" cy="212" rx="236" ry="150" fill="url(#rd-bay-glow)" filter="url(#rd-glow)" />

      {/* carry handle */}
      <path d="M126 62 C 126 22 152 16 260 16 C 368 16 394 22 394 62" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />
      <path d="M126 62 C 126 22 152 16 260 16 C 368 16 394 22 394 62" fill="none" stroke="#2c2c2c" strokeWidth="7" strokeLinecap="round" />
      <path d="M142 36 C 154 24 182 21 228 20" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="112" y="50" width="28" height="16" rx="6" fill="url(#rd-brass)" stroke={INK} strokeWidth="3" />
      <rect x="380" y="50" width="28" height="16" rx="6" fill="url(#rd-brass)" stroke={INK} strokeWidth="3" />

      {/* shadow + feet */}
      <ellipse cx="260" cy="382" rx="224" ry="13" fill="rgba(20,8,4,.38)" />
      <rect x="72" y="358" width="56" height="22" rx="9" fill="#0c0c0c" stroke={INK} strokeWidth="4.5" />
      <rect x="392" y="358" width="56" height="22" rx="9" fill="#0c0c0c" stroke={INK} strokeWidth="4.5" />

      {/* shell */}
      <rect x="30" y="58" width="460" height="306" rx="32" fill="url(#rd-shell)" stroke={INK} strokeWidth="5.5" />
      <rect x="38.5" y="66.5" width="443" height="289" rx="26" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="2.2" />
      <path d="M40 96 C 110 78 410 78 480 96" fill="none" stroke="#fff" strokeOpacity=".08" strokeWidth="3" />

      {/* brand + red stripe */}
      <rect x="306" y="72" width="160" height="6" rx="3" fill="#e8341c" opacity=".9" />
      <text x="306" y="70" fontFamily={MONO} fontSize="6.6" fontWeight="700" letterSpacing="1.8" fill={PAPER} opacity=".55">DHEERAJ · CD-26</text>

      {/* circular bay */}
      <circle cx="180" cy="200" r="124" fill="#0b0b0b" stroke={INK} strokeWidth="4.5" />
      <circle cx="180" cy="200" r="118" fill="none" stroke="#fff" strokeOpacity=".07" strokeWidth="1.6" />
      <circle cx="180" cy="200" r="110" fill="#141414" stroke="url(#rd-brass)" strokeWidth="3" />
      <circle ref={bayRef} data-rs-bay cx="180" cy="200" r="97" fill="url(#rd-bay)" stroke="#000" strokeWidth="3" />
      <circle className={`rs-bay-ring ${bayNear ? 'is-near' : ''} ${bayDeny ? 'is-deny' : ''}`} cx="180" cy="200" r="86" fill="none" stroke={PAPER} strokeOpacity=".34" strokeWidth="2.6" strokeDasharray="6 8" strokeLinecap="round" />
      {/* empty-bay prompt (hidden once a disc is in) */}
      <g className="rs-bay-prompt">
        <path d="M180 172 v-16 m-7 7 l7 7 l7 -7" fill="none" stroke={PAPER} strokeOpacity=".5" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="180" y="212" textAnchor="middle" fontFamily={MONO} fontSize="10.5" fontWeight="700" letterSpacing="3.2" fill={PAPER} opacity=".58">DROP DISC</text>
        <text x="180" y="228" textAnchor="middle" fontFamily={MONO} fontSize="6.6" letterSpacing="1.8" fill={PAPER} opacity=".34">TOP-LOADING · 1-BIT</text>
      </g>
      <path d="M 150 92 l 60 -10 l 0 14 l -60 10 z" fill="#000" opacity=".35" />

      {/* LCD */}
      <rect x="304" y="88" width="164" height="70" rx="11" fill="#040404" stroke="#3b3b3b" strokeWidth="2.4" />
      <rect x="309" y="93" width="154" height="60" rx="7" fill="url(#rd-lcd)" />
      <rect x="309" y="93" width="154" height="8" rx="4" fill="#fff" opacity=".05" />
      <g clipPath="url(#rd-lcd-clip)" className="rs-lcd">
        <text x="317" y="108.5" fontFamily={MONO} fontSize="6.6" fontWeight="700" letterSpacing="1.35" fill="#ffd18c" opacity=".9">TRACK {String(readout.trackNo).padStart(2, '0')}</text>
        <text x="456" y="108.5" textAnchor="end" fontFamily={MONO} fontSize="6.6" fontWeight="700" letterSpacing="1.2" fill={readout.status === 'PLAYING' ? '#b8f5c8' : '#ffd18c'} opacity=".95">{readout.status}</text>
        <text x="317" y="128" fontFamily={SANS} fontSize="13" fontWeight="800" letterSpacing="-.2" fill="#ffe3b0">{readout.title.slice(0, 17)}</text>
        <text x="317" y="146" fontFamily={MONO} fontSize="7" fill="#ffd18c" opacity=".8">{readout.time} / {readout.dur}</text>
        <rect x="376" y="140.5" width="78" height="4" rx="2" fill="#ffd18c" opacity=".22" />
        <rect x="376" y="140.5" width={Math.max(0.01, 78 * pct)} height="4" rx="2" fill="#ffd18c" opacity=".9" />
        <rect x="309" y="93" width="154" height="22" fill="#fff" opacity=".035" />
      </g>
      <circle className="rs-lcd-led" cx="462" cy="170" r="2.6" fill="#ff8a4a" />

      {/* transport well (real buttons are DOM overlays; ghost icons show on touch layouts) */}
      <rect x="285" y="182" width="188" height="110" rx="15" fill="url(#rd-panel)" stroke="#fff" strokeOpacity=".1" strokeWidth="1.8" />
      <g className="rs-deck-ghost">
        <g transform="translate(309 228) scale(0.882) translate(-316 -226)">
          <circle cx="316" cy="226" r="17" fill="#181818" stroke="#fff" strokeOpacity=".18" strokeWidth="1.6" />
          <path d="M311 218 v16 M326 218.5 v15 a.7.7 0 0 1 -1.1.6 l-8.4 -7.5 a.8.8 0 0 1 0 -1.2 l8.4 -7.5 a.7.7 0 0 1 1.1.6z" fill={PAPER} opacity=".8" />
        </g>
        <g transform="translate(359 228) scale(0.909) translate(-370 -226)">
          <circle cx="370" cy="226" r="22" fill="#e8341c" stroke={INK} strokeWidth="3" />
          <path d="M365 217.6 v16.8 a.8.8 0 0 0 1.2.7 l13 -8.4 a.8.8 0 0 0 0 -1.4 l-13 -8.4 a.8.8 0 0 0 -1.2.7z" fill={PAPER} />
        </g>
        <g transform="translate(409 228) scale(0.882) translate(-424 -226)">
          <circle cx="424" cy="226" r="17" fill="#181818" stroke="#fff" strokeOpacity=".18" strokeWidth="1.6" />
          <path d="M429 218 v16 M414 218.5 v15 a.7.7 0 0 0 1.1.6 l8.4 -7.5 a.8.8 0 0 0 0 -1.2 l-8.4 -7.5 a.7.7 0 0 0 -1.1.6z" fill={PAPER} opacity=".8" />
        </g>
        <g transform="translate(451 228) scale(0.867) translate(-468 -226)">
          <circle cx="468" cy="226" r="15" fill="#181818" stroke="#fff" strokeOpacity=".18" strokeWidth="1.6" />
          <path d="M462.5 225 l5.5 -6 l5.5 6z M462.5 228.5 h11" fill={PAPER} opacity=".8" />
        </g>
        {[{ x: 309, l: 'PREV' }, { x: 359, l: 'PLAY' }, { x: 409, l: 'NEXT' }, { x: 451, l: 'EJECT' }].map(s => (
          <text key={s.l} x={s.x} y="267" textAnchor="middle" fontFamily={MONO} fontSize="5.8" fontWeight="700" letterSpacing="1.1" fill={PAPER} opacity=".45">{s.l}</text>
        ))}
      </g>

      {/* volume strip + vents */}
      <g opacity=".8">
        <text x="294" y="318" fontFamily={MONO} fontSize="6" fontWeight="700" letterSpacing="1.4" fill={PAPER} opacity=".5">VOLUME</text>
        <line x1="294" y1="331" x2="470" y2="331" stroke="#fff" strokeOpacity=".18" strokeWidth="3" strokeLinecap="round" />
        <line x1="294" y1="331" x2="392" y2="331" stroke="#e8341c" strokeWidth="3" strokeLinecap="round" />
        <circle cx="392" cy="331" r="7.5" fill="url(#rd-brass)" stroke={INK} strokeWidth="2.4" />
        <circle cx="392" cy="331" r="2.4" fill="#fff" opacity=".5" />
      </g>
      <g stroke={PAPER} strokeOpacity=".14" strokeWidth="2.6" strokeLinecap="round">
        <line x1="64" y1="338" x2="246" y2="338" /><line x1="64" y1="346" x2="212" y2="346" />
      </g>
      <text x="486" y="352" textAnchor="end" fontFamily={MONO} fontSize="6" letterSpacing="1.4" fill={PAPER} opacity=".32">COMPACT DISC · STEREO</text>
    </svg>
  )
}

/** Closing glass lid — rendered above the inserted CD (stage stacking context). */
export function DeckLid({ closed }: { closed: boolean }) {
  return (
    <svg viewBox="0 0 520 400" className="rs-lid" data-closed={closed} aria-hidden>
      <defs>
        <radialGradient id="rd-lid-glass" cx=".34" cy=".26" r=".85">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".36" /><stop offset=".34" stopColor="#ffffff" stopOpacity=".08" /><stop offset=".7" stopColor="#a9d4ff" stopOpacity=".07" /><stop offset="1" stopColor="#000000" stopOpacity=".26" />
        </radialGradient>
      </defs>
      <circle cx="180" cy="200" r="112" fill="url(#rd-lid-glass)" />
      <circle cx="180" cy="200" r="112" fill="none" stroke="#ffffff" strokeOpacity=".5" strokeWidth="3.2" />
      <circle cx="180" cy="200" r="102" fill="none" stroke="#ffffff" strokeOpacity=".16" strokeWidth="1.8" />
      {/* reflections */}
      <path d="M 96 148 C 118 112 156 96 200 94" fill="none" stroke="#ffffff" strokeOpacity=".62" strokeWidth="6" strokeLinecap="round" />
      <path d="M 254 118 C 266 128 274 140 280 154" fill="none" stroke="#ffffff" strokeOpacity=".32" strokeWidth="4" strokeLinecap="round" />
      <path d="M 118 276 C 148 302 190 312 228 308" fill="none" stroke="#ffd9a0" strokeOpacity=".22" strokeWidth="4" strokeLinecap="round" />
      {/* hinge */}
      <rect x="146" y="76" width="68" height="20" rx="9" fill="#262626" stroke={INK} strokeWidth="4" />
      <circle cx="160" cy="86" r="2.4" fill="#fff" opacity=".35" /><circle cx="200" cy="86" r="2.4" fill="#fff" opacity=".35" />
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────
   The CD itself — iridescent silver disc with a track-coloured
   label. Used for the draggable disc, the inserted disc, the
   playlist strip and the artwork thumbnails.
   ───────────────────────────────────────────────────────────── */
export function CdDisc({ track, className = '', flat = false }: { track: Track; className?: string; flat?: boolean }) {
  return (
    <span className={`rs-disc ${flat ? 'is-flat' : ''} ${className}`}>
      <span className="rs-disc-sheen" aria-hidden />
      <span className="rs-disc-label" style={{ background: `linear-gradient(135deg, ${track.c1} 0%, ${track.c2} 100%)`, color: track.ink }}>
        <span className="rs-disc-art">{track.art}</span>
      </span>
      <span className="rs-disc-hole" aria-hidden />
      <span className="rs-disc-streak" aria-hidden />
    </span>
  )
}

/* ─────────────────────────────────────────────────────────────
   Chunky two-pin power plug (pins point left → into the socket)
   ───────────────────────────────────────────────────────────── */
export function PowerPlug() {
  return (
    <svg viewBox="0 0 96 78" className="rs-plug-art block w-full" aria-hidden>
      <defs>
        <linearGradient id="rp-body" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#4a4a4a" /><stop offset=".4" stopColor="#242424" /><stop offset="1" stopColor="#0a0a0a" />
        </linearGradient>
        <linearGradient id="rp-pin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".45" stopColor="#d2cdc3" /><stop offset="1" stopColor="#7c766c" />
        </linearGradient>
        <linearGradient id="rp-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdeeb4" /><stop offset=".5" stopColor="#d6b25a" /><stop offset="1" stopColor="#86641f" />
        </linearGradient>
      </defs>
      {/* pins */}
      <rect x="2" y="23.5" width="30" height="8.5" rx="2.6" fill="url(#rp-pin)" stroke={INK} strokeWidth="3" />
      <rect x="11" y="26.2" width="2.4" height="3" rx="1" fill={INK} opacity=".55" /><rect x="20" y="26.2" width="2.4" height="3" rx="1" fill={INK} opacity=".55" />
      <rect x="2" y="44.5" width="30" height="8.5" rx="2.6" fill="url(#rp-pin)" stroke={INK} strokeWidth="3" />
      <rect x="11" y="47.2" width="2.4" height="3" rx="1" fill={INK} opacity=".55" /><rect x="20" y="47.2" width="2.4" height="3" rx="1" fill={INK} opacity=".55" />
      {/* strain relief */}
      <rect x="78" y="27" width="16" height="22" rx="6" fill="#1c1c1c" stroke={INK} strokeWidth="3.4" />
      <path d="M83 32 h6 M83 37 h6 M83 42 h6" stroke="#fff" strokeOpacity=".22" strokeWidth="1.8" strokeLinecap="round" />
      {/* body */}
      <rect x="26" y="10" width="56" height="56" rx="15" fill="url(#rp-body)" stroke={INK} strokeWidth="4" />
      <path d="M38 16 C 54 12 68 13 76 18" fill="none" stroke="#fff" strokeOpacity=".26" strokeWidth="3" strokeLinecap="round" />
      <path d="M42 20 v36 M49 18 v40 M56 20 v36" stroke="#000" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
      <path d="M42.8 20 v36 M49.8 18 v40" stroke="#fff" strokeOpacity=".1" strokeWidth="1.4" strokeLinecap="round" />
      {/* dot-matrix mark + screw */}
      <rect x="61" y="28" width="15" height="20" rx="4" fill="#0c0c0c" stroke="#fff" strokeOpacity=".12" strokeWidth="1.4" />
      <text x="68.5" y="38.4" textAnchor="middle" fontFamily={SANS} fontSize="7" fontWeight="900" fill="#f6f1e7">DH</text>
      <text x="68.5" y="44.6" textAnchor="middle" fontFamily={MONO} fontSize="3.6" letterSpacing=".4" fill="#f6f1e7" opacity=".7">250V</text>
      <circle cx="34" cy="38" r="4.6" fill="url(#rp-brass)" stroke={INK} strokeWidth="2" />
      <path d="M31.8 38 h4.4" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
