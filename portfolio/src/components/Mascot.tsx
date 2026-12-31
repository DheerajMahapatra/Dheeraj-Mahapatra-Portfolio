import type { Pose } from '../data/portfolioData'

/* Hero mascot. By default this renders the hand-drawn inline-SVG character
   (seven poses sharing the same body), but passing `customSrc` swaps it for
   a supplied illustration. The portfolio uses Dheeraj's die-cut portrait
   from `src/data/portfolioData.ts` (`mascot.src`). */

const INK = '#141414'
const PAPER = '#F6F1E7'
const SWEATER = '#85888d'
const SWEATER_SHADE = '#686b71'
const WHITE_BAND = '#f5f2ea'
const STRIPE_BLUE = '#2e5fa3'
const STRIPE_BLACK = '#1c1c1e'
const PANTS = '#3f6aa3'
const PANTS_LIGHT = '#6b90c2'
const SKIN = '#c98e63'
const SKIN_SHADE = '#b0764e'

/* torso + scoop neckline (the bands are clipped to this silhouette) */
const TORSO = 'M100 190 C 108 176, 122 168, 136 166 C 142 182, 150 188, 160 188 C 170 188, 178 182, 184 166 C 198 168, 212 176, 220 190 L 236 264 C 238 274, 232 281, 224 281 L 96 281 C 88 281, 82 274, 84 264 Z'
const COLLAR = 'M136 166 C 142 182, 150 188, 160 188 C 170 188, 178 182, 184 166 L 190 169 C 184 190, 173 197, 160 197 C 147 197, 136 190, 130 169 Z'

const ARMS: Record<Pose, { l: string; r: string; hands: [number, number][] }> = {
  think:  { l: 'M100 196 C 72 212, 56 250, 78 264 C 98 276, 124 214, 140 160', r: 'M220 196 C 242 220, 248 254, 226 278', hands: [[141, 153], [224, 281]] },
  laptop: { l: 'M100 196 C 78 222, 82 252, 110 268', r: 'M220 196 C 242 222, 238 252, 210 268', hands: [[113, 270], [207, 270]] },
  sketch: { l: 'M100 196 C 76 226, 78 262, 106 272', r: 'M220 196 C 256 176, 250 112, 206 88', hands: [[110, 272], [202, 86]] },
  cube:   { l: 'M100 196 C 78 224, 88 254, 128 238', r: 'M220 196 C 242 224, 232 254, 192 238', hands: [[130, 238], [190, 238]] },
  read:   { l: 'M100 196 C 78 224, 84 254, 118 258', r: 'M220 196 C 242 224, 236 254, 202 258', hands: [[119, 257], [201, 257]] },
  water:  { l: 'M100 196 C 80 224, 86 254, 108 278', r: 'M220 196 C 254 204, 262 226, 246 234', hands: [[112, 280], [244, 236]] },
  card:   { l: 'M100 196 C 78 224, 86 254, 108 278', r: 'M220 196 C 260 186, 272 152, 250 106', hands: [[112, 280], [248, 103]] },
}

/* ── Rubik's cube cells ─────────────────────────────────────── */
type Pt = [number, number]
const CUBE_COL: Record<string, string> = { w: PAPER, r: '#E8341C', y: '#f2b632', b: '#3a78b5', g: '#3f9d6b', k: '#141414' }

function Face({ p00, p10, p11, p01, cells }: { p00: Pt; p10: Pt; p11: Pt; p01: Pt; cells: string[][] }) {
  const pt = (u: number, v: number): Pt => {
    const a: Pt = [p00[0] + (p10[0] - p00[0]) * u, p00[1] + (p10[1] - p00[1]) * u]
    const b: Pt = [p01[0] + (p11[0] - p01[0]) * u, p01[1] + (p11[1] - p01[1]) * u]
    return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]
  }
  return (
    <g>
      {cells.map((row, r) => row.map((c, k) => {
        const s = 0.055
        const u0 = k / 3 + s, u1 = (k + 1) / 3 - s, v0 = r / 3 + s, v1 = (r + 1) / 3 - s
        const a = pt(u0, v0), b = pt(u1, v0), d = pt(u1, v1), e = pt(u0, v1)
        return <polygon key={`${r}${k}`} points={`${a} ${b} ${d} ${e}`} fill={CUBE_COL[c]} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      }))}
    </g>
  )
}
/* ── props ──────────────────────────────────────────────────── */
function Props({ pose }: { pose: Pose }) {
  switch (pose) {
    case 'laptop':
      return (
        <g>
          <path d="M92 284 L228 284 L214 298 L106 298 Z" fill="#cfccc4" stroke={INK} strokeWidth={4.5} />
          <rect x={106} y={210} width={108} height={76} rx={9} fill="#e4e1db" stroke={INK} strokeWidth={4.5} />
          <rect x={112} y={216} width={96} height={64} rx={5} fill="none" stroke={INK} strokeWidth={1.6} opacity={0.28} />
          {/* apple-ish logo */}
          <g fill={INK}>
            <path d="M161 247c-4 0-7 3-7 8 0 6 4 11 8 11 2 0 3-1 5-1s2 1 4 1c4 0 8-5 8-10-4-2-5-6-2-9-2-2-4-2-6-2-2 0-4 2-5 2s-3-1-5 0z" />
            <path d="M161 245c0-4 3-7 7-8 0 4-3 7-7 8z" />
          </g>
          {/* lid stickers */}
          <circle cx={194} cy={228} r={8} fill="#E8341C" stroke={INK} strokeWidth={2.4} />
          <path d="M118 232 l4 8 M122 232 l-4 8 M126 232 v8" stroke={INK} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        </g>
      )
    case 'sketch':
      return (
        <g transform="rotate(-11 104 254)">
          <rect x={62} y={216} width={84} height={100} rx={6} fill="#fbf8f1" stroke={INK} strokeWidth={4.5} />
          {[0, 1, 2, 3, 4, 5, 6].map(i => <circle key={i} cx={62} cy={228 + i * 13} r={3.6} fill="none" stroke={INK} strokeWidth={3} />)}
          <circle cx={92} cy={244} r={9} fill="#E8341C" stroke={INK} strokeWidth={3} />
          <path d="M78 286 L96 264 L110 280 L120 268 L134 286 Z" fill={PAPER} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
          <path d="M82 294 h44 M82 302 h28" stroke={INK} strokeWidth={2.6} strokeLinecap="round" opacity={0.6} />
        </g>
      )
    case 'cube': {
      const A: Pt = [160, 205], B: Pt = [192, 221], C: Pt = [160, 237], D: Pt = [128, 221]
      const D2: Pt = [128, 256], B2: Pt = [192, 256], C2: Pt = [160, 272]
      return (
        <g>
          <polygon points={`${A} ${B} ${C} ${D}`} fill={INK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <polygon points={`${D} ${C} ${C2} ${D2}`} fill={INK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <polygon points={`${C} ${B} ${B2} ${C2}`} fill={INK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <Face p00={A} p10={B} p11={C} p01={D} cells={[['w', 'r', 'y'], ['b', 'w', 'g'], ['r', 'y', 'w']]} />
          <Face p00={D} p10={C} p11={C2} p01={D2} cells={[['y', 'w', 'r'], ['r', 'b', 'y'], ['w', 'g', 'r']]} />
          <Face p00={C} p10={B} p11={B2} p01={C2} cells={[['w', 'g', 'r'], ['y', 'w', 'b'], ['r', 'y', 'w']]} />
        </g>
      )
    }
    case 'read':
      return (
        <g>
          <polygon points="106,236 160,247 160,282 106,272" fill="#fbf8f1" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <polygon points="214,236 160,247 160,282 214,272" fill="#eee9dd" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M116 248 l34 8 M116 257 l30 7 M116 266 l22 5 M204 248 l-34 8 M204 257 l-28 7 M204 266 l-18 5" stroke={INK} strokeWidth={2.2} strokeLinecap="round" opacity={0.55} fill="none" />
          <path d="M160 246 v36" stroke={INK} strokeWidth={2} opacity={0.3} />
          <path d="M184 246 v22 l6 -4 l6 4 v-27 z" fill="#E8341C" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        </g>
      )
    case 'water':
      return (
        <g>
          {/* reusable water bottle with H₂O label */}
          <rect x={216} y={156} width={16} height={13} rx={3.5} fill={STRIPE_BLUE} stroke={INK} strokeWidth={4} />
          <rect x={220} y={168} width={8} height={10} fill="#d7eef8" stroke={INK} strokeWidth={3.4} />
          <rect x={208} y={176} width={32} height={62} rx={10} fill="#c7e8f6" stroke={INK} strokeWidth={4.5} />
          <path d="M211 199 C 214 195, 234 195, 237 199 L 237 229 C 237 234, 233 236, 224 236 C 215 236, 211 234, 211 229 Z" fill="#4aa3d8" opacity={0.85} />
          <rect x={208} y={202} width={32} height={16} fill="#fbf8f1" stroke={INK} strokeWidth={3.2} />
          <text x={224} y={214} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={9.5} fill={INK}>H₂O</text>
          <path d="M213.5 183 C 213 191, 213 197, 213.5 201" fill="none" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" opacity={0.75} />
        </g>
      )
    case 'card':
      return (
        <g>
          <g transform="rotate(9 248 84)">
            <rect x={224} y={54} width={48} height={62} rx={5} fill="#fbf8f1" stroke={INK} strokeWidth={4.5} />
            <rect x={230} y={60} width={36} height={34} fill="#f7c9b6" stroke={INK} strokeWidth={2.6} />
            <circle cx={240} cy={71} r={4.5} fill="#E8341C" />
            <path d="M231 92 L242 78 L250 88 L256 81 L265 92 Z" fill="#3f9d6b" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
            <path d="M232 104 h32 M232 110 h20" stroke={INK} strokeWidth={2.8} strokeLinecap="round" opacity={0.6} />
          </g>
          {[[284, 44, 0.62], [212, 38, 0.5], [290, 112, 0.42]].map(([x, y, s], i) => (
            <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -12 Q1.5 -1.5 12 0 Q1.5 1.5 0 12 Q-1.5 1.5 -12 0 Q-1.5 -1.5 0 -12 Z"
              fill={i === 1 ? '#f2b632' : '#E8341C'} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          ))}
        </g>
      )
    default:
      return null
  }
}

function Doodles({ pose }: { pose: Pose }) {
  if (pose === 'think') return (
    <g fill="#fbf8f1" stroke={INK} strokeWidth={4}>
      <circle cx={234} cy={74} r={5} /><circle cx={250} cy={54} r={8} /><circle cx={272} cy={28} r={12} />
      <path d="M266 28 h12 M272 22 v12" stroke="#E8341C" strokeWidth={3.6} strokeLinecap="round" />
    </g>
  )
  if (pose === 'sketch') return (
    <g fill="#9fd3f2" stroke={INK} strokeWidth={3.4} strokeLinejoin="round">
      <path d="M84 44 c-9 14 -8 20 0 21 c8 -1 9 -7 0 -21 z" />
      <path d="M64 66 c-7 11 -6 16 0 17 c6 -1 7 -6 0 -17 z" />
      <path d="M98 26 c-6 9 -5 13 0 14 c5 -1 6 -5 0 -14 z" />
    </g>
  )
  if (pose === 'read') return (
    <g fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.6}>
      <path d="M238 62 q8 -8 16 0 q8 8 16 0" /><path d="M252 44 q6 -6 12 0 q6 6 12 0" />
    </g>
  )
  if (pose === 'cube') return (
    <g fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.55}>
      <path d="M70 66 q-8 10 0 20" /><path d="M58 56 q-14 20 0 40" />
    </g>
  )
  if (pose === 'water') return (
    <g fill="#9bd7f2" stroke={INK} strokeWidth={3.4} strokeLinejoin="round">
      <path d="M86 46 c-8 13 -7 18 0 19 c7 -1 8 -6 0 -19 z" />
      <path d="M64 72 c-6 10 -5 14 0 15 c5 -1 6 -5 0 -15 z" />
      <path d="M102 26 c-5 8 -4 11 0 12 c4 -1 5 -4 0 -12 z" />
    </g>
  )
  return null
}
/* ── headphones resting around the neck ─────────────────────── */
function Headphones() {
  const band = 'M118 186 C 107 158, 128 140, 160 140 C 192 140, 213 158, 202 186'
  return (
    <g>
      <path d={band} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
      <path d={band} fill="none" stroke="#2f2f33" strokeWidth={7} strokeLinecap="round" />
      <path d="M125 178 C 119 156, 135 146, 155 146" fill="none" stroke="#6a6a70" strokeWidth={2.4} strokeLinecap="round" opacity={0.85} />
      <g transform="rotate(-22 122 184)">
        <rect x={106} y={166} width={32} height={38} rx={12} fill="#1d1d1f" stroke={INK} strokeWidth={4.2} />
        <rect x={114} y={172} width={16} height={26} rx={8} fill="#3b3b40" />
        <circle cx={122} cy={185} r={3.2} fill="#E8341C" />
      </g>
      <g transform="rotate(22 198 184)">
        <rect x={182} y={166} width={32} height={38} rx={12} fill="#1d1d1f" stroke={INK} strokeWidth={4.2} />
        <rect x={190} y={172} width={16} height={26} rx={8} fill="#3b3b40" />
        <circle cx={198} cy={185} r={3.2} fill="#E8341C" />
      </g>
    </g>
  )
}

/* ── face: stubble, round glasses, brows, eyes, moustache, mouth ── */
function FaceBits({ pose }: { pose: Pose }) {
  const brow = pose === 'sketch' ? ['M128 98 Q140 88 152 94', 'M168 94 Q179 88 192 98']
    : pose === 'think' ? ['M128 100 Q140 92 152 97', 'M168 91 Q180 84 192 94']
      : ['M129 98 Q141 90 152 95', 'M168 95 Q179 90 191 98']
  const mouth = pose === 'card' ? 'M144 140 Q160 158 177 140 Q160 147 144 140 Z'
    : pose === 'sketch' ? 'M146 143 q5 -5 10 0 t10 0 t9 -3'
      : pose === 'think' ? 'M151 142 Q161 145 170 140'
        : pose === 'laptop' || pose === 'cube' ? 'M150 143 Q160 147 172 142'
          : 'M146 141 Q160 152 176 141'
  const eyeY = pose === 'think' ? 114 : 117
  return (
    <g>
      {/* jaw stubble + short beard */}
      <path d="M112 118 C 116 144, 136 159, 160 160 C 184 159, 204 144, 208 118 C 201 140, 184 150, 160 151 C 136 150, 119 140, 112 118 Z"
        fill="#22150f" opacity={0.6} />
      {/* sideburns */}
      <path d="M109 108 C 107 118, 108 125, 111 131 L 115 120 Z M211 108 C 213 118, 212 125, 209 131 L 205 120 Z" fill={INK} />
      <ellipse cx={123} cy={133} rx={8} ry={4.5} fill="#E8341C" opacity={0.16} />
      <ellipse cx={197} cy={133} rx={8} ry={4.5} fill="#E8341C" opacity={0.16} />
      {/* brows */}
      <g fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round">
        <path d={brow[0]} /><path d={brow[1]} />
      </g>
      {/* round black-rimmed glasses */}
      <g fill="rgba(255,255,255,.16)" stroke={INK} strokeWidth={4.2}>
        <circle cx={141.5} cy={116} r={17.5} />
        <circle cx={178.5} cy={116} r={17.5} />
        <path d="M124 114 L 109 112 M196 114 L 211 112" fill="none" strokeWidth={4} />
        <path d="M159 115 Q160 112.5 161 115" fill="none" strokeWidth={4} />
      </g>
      <g fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.5}>
        <path d="M132 108 Q136 103 142 102" /><path d="M173 108 Q177 103 183 102" />
      </g>
      {/* eyes */}
      <g fill={INK}>
        <circle cx={141} cy={eyeY} r={4.7} /><circle cx={179} cy={eyeY} r={4.7} />
      </g>
      <g fill="#fff">
        <circle cx={139.4} cy={eyeY - 1.6} r={1.5} /><circle cx={177.4} cy={eyeY - 1.6} r={1.5} />
      </g>
      <path d="M160 126 q-4 7 2 9" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
      {/* moustache */}
      <path d="M143 133 Q151 127 160 131 Q169 127 177 133 Q169 137 160 135 Q151 137 143 133 Z" fill="#1d120c" />
      {pose === 'card'
        ? <path d={mouth} fill={INK} stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
        : <path d={mouth} fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />}
    </g>
  )
}

/* ── sneaker (left, pointing outwards; right is mirrored) ───── */
function Sneaker({ flip }: { flip?: boolean }) {
  return (
    <g transform={flip ? 'translate(320 0) scale(-1 1)' : undefined}>
      <path d="M150 324 C 138 322, 120 322, 106 324 C 92 326, 82 335, 74 344 C 70 349, 72 353, 79 353 L150 353 Z" fill="#fdfdfb" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M84 351 C 92 340, 104 336, 118 338 L150 339 L150 351 Z" fill="#E8341C" opacity={0.9} />
      <path d="M108 328 L128 333 M104 334 L124 339 M100 340 L118 344" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
      <rect x={68} y={351} width={86} height={13} rx={6.5} fill="#fbfaf7" stroke={INK} strokeWidth={4.5} />
      <path d="M84 358 h8 M104 358 h8 M124 358 h8" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  )
}

export default function Mascot({ pose, className = '', customSrc, alt = '' }: { pose: Pose; className?: string; customSrc?: string; alt?: string }) {
  if (customSrc) {
    return <img src={customSrc} alt={alt} className={`mascot-art ${className}`} draggable={false} decoding="async" />
  }
  const a = ARMS[pose]
  return (
    <svg viewBox="0 0 320 430" className={`sticker ${className}`} role="img" aria-label={`Mascot sitting on a block, ${pose} pose`}>
      <defs>
        <clipPath id="mascot-torso"><path d={TORSO} /></clipPath>
      </defs>
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* ground shadow */}
        <ellipse cx={160} cy={412} rx={126} ry={10} fill="rgba(20,10,0,.24)" />

        {/* little doodles floating around the head */}
        <Doodles pose={pose} />

        {/* the grey block */}
        <polygon points="70,322 92,304 286,304 264,322" fill="#efebe3" stroke={INK} strokeWidth={4.5} />
        <polygon points="264,322 286,304 286,382 264,400" fill="#b7b1a7" stroke={INK} strokeWidth={4.5} />
        <rect x={70} y={322} width={194} height={78} rx={3} fill="#d8d3ca" stroke={INK} strokeWidth={4.5} />
        <path d="M82 388 l22 -14 M92 390 l26 -16 M104 390 l24 -15" stroke={INK} strokeWidth={2.2} opacity={0.25} />
        <circle cx={230} cy={360} r={17} fill="#E8341C" stroke={INK} strokeWidth={3.4} />
        <text x={230} y={367} textAnchor="middle" fontFamily="'Instrument Serif', Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={24} fill={PAPER}>D</text>

        {/* blue jeans + cuffs */}
        <path d="M90 258 C 80 288, 80 308, 86 326 L150 326 C 153 304, 150 280, 146 258 Z" fill={PANTS} stroke={INK} strokeWidth={4.5} />
        <path d="M174 258 C 170 280, 167 304, 170 326 L234 326 C 240 308, 240 288, 230 258 Z" fill={PANTS} stroke={INK} strokeWidth={4.5} />
        <path d="M100 278 C 96 294, 96 306, 98 318 M218 278 C 222 294, 222 306, 220 318 M128 282 C 132 294, 130 304, 128 314 M194 286 C 192 298, 194 308, 196 316" fill="none" stroke={INK} strokeWidth={2.8} opacity={0.38} />
        <path d="M93 272 C 87 292, 88 310, 92 322 M227 272 C 233 292, 232 310, 228 322" fill="none" stroke="#e9c27a" strokeWidth={2} strokeDasharray="4 5" opacity={0.65} />
        <rect x={84} y={322} width={68} height={15} rx={5} fill={PANTS_LIGHT} stroke={INK} strokeWidth={4.5} />
        <rect x={168} y={322} width={68} height={15} rx={5} fill={PANTS_LIGHT} stroke={INK} strokeWidth={4.5} />

        {/* sneakers */}
        <Sneaker /><Sneaker flip />

        {/* neck */}
        <rect x={146} y={142} width={28} height={44} rx={9} fill={SKIN_SHADE} stroke={INK} strokeWidth={4.5} />

        {/* grey crew-neck sweater with white chest band + blue/black stripes */}
        <path d={TORSO} fill={SWEATER} />
        <g clipPath="url(#mascot-torso)">
          <rect x={70} y={206} width={180} height={25} fill={WHITE_BAND} />
          <rect x={70} y={206} width={180} height={2.6} fill={INK} opacity={0.55} />
          <rect x={70} y={228.4} width={180} height={2.6} fill={INK} opacity={0.55} />
          <rect x={70} y={236} width={180} height={11} fill={STRIPE_BLUE} />
          <rect x={70} y={250} width={180} height={9} fill={STRIPE_BLACK} />
          <path d="M70 270 H250" stroke={INK} strokeWidth={2.4} opacity={0.22} />
          <path d="M96 200 C 100 220, 102 240, 104 268 M224 200 C 220 220, 218 240, 216 268" fill="none" stroke={INK} strokeWidth={2.4} opacity={0.18} />
        </g>
        <path d={TORSO} fill="none" stroke={INK} strokeWidth={4.5} />
        <path d={COLLAR} fill={SWEATER_SHADE} stroke={INK} strokeWidth={4} />
        <path d="M134 173 C 140 188, 149 193, 160 193 C 171 193, 180 188, 186 173" fill="none" stroke={INK} strokeWidth={2} strokeDasharray="3 4" opacity={0.3} />

        {/* headphones around the neck */}
        <Headphones />

        {/* ears + head */}
        <circle cx={105} cy={114} r={11} fill={SKIN} stroke={INK} strokeWidth={4.5} />
        <circle cx={215} cy={114} r={11} fill={SKIN} stroke={INK} strokeWidth={4.5} />
        <ellipse cx={160} cy={108} rx={53} ry={53} fill={SKIN} stroke={INK} strokeWidth={4.5} />

        {/* straight, side-swept black hair */}
        <g fill={INK} stroke={INK} strokeWidth={4}>
          <path d="M105 108 C 99 68, 120 32, 166 31 C 206 30, 226 60, 218 102 C 215 94, 211 86, 204 79 C 186 60, 148 62, 124 84 C 114 92, 108 99, 105 108 Z" />
          <path d="M121 80 C 136 52, 184 46, 208 78 C 202 86, 190 92, 172 94 C 178 87, 179 81, 172 75 C 158 66, 138 67, 121 80 Z" />
          <path d="M204 80 C 213 90, 217 102, 214 114 L 206 110 C 208 100, 206 90, 199 84 Z" />
        </g>
        <g fill="none" stroke="#4a4a4e" strokeWidth={2.8} strokeLinecap="round" opacity={0.9}>
          <path d="M134 54 C 152 42, 180 42, 200 58" />
          <path d="M126 68 C 144 54, 172 52, 194 66" />
          <path d="M150 72 C 166 62, 186 66, 198 78" />
        </g>
        <FaceBits pose={pose} />

        {/* arms: sweater sleeves with matching stripes near the shoulder */}
        <g fill="none">
          <path d={a.l} stroke={INK} strokeWidth={37} /><path d={a.l} stroke={SWEATER} strokeWidth={27} />
          <path d={a.r} stroke={INK} strokeWidth={37} /><path d={a.r} stroke={SWEATER} strokeWidth={27} />
        </g>
        <g fill="none">
          {[a.l, a.r].map((d, i) => (
            <g key={i}>
              <path d={d} pathLength={100} stroke={WHITE_BAND} strokeWidth={27} strokeDasharray="9 91" strokeDashoffset={-30} />
              <path d={d} pathLength={100} stroke={STRIPE_BLUE} strokeWidth={27} strokeDasharray="7 93" strokeDashoffset={-39} />
              <path d={d} pathLength={100} stroke={STRIPE_BLACK} strokeWidth={27} strokeDasharray="6 94" strokeDashoffset={-46} />
            </g>
          ))}
        </g>

        <Props pose={pose} />

        {/* hands */}
        {a.hands.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={12.5} fill={SKIN} stroke={INK} strokeWidth={4.5} />
            <path d={`M${x - 5} ${y - 2} q5 3 10 0`} fill="none" stroke={INK} strokeWidth={2.2} opacity={0.5} />
          </g>
        ))}
      </g>
    </svg>
  )
}
