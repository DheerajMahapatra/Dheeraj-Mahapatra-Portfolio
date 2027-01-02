import type { ReactNode } from 'react'
import type { Spread } from '../data/portfolioData'

/* ── illustrated "vintage photo" placeholders (no photos needed) ── */
function Scene({ art }: { art: string }) {
  const svg = (children: ReactNode) => (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" aria-hidden>{children}</svg>
  )
  switch (art) {
    case 'family': return svg(<>
      <defs><linearGradient id="ph-fam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7d293" /><stop offset=".58" stopColor="#ee9a6c" /><stop offset="1" stopColor="#b9543f" /></linearGradient></defs>
      <rect width="400" height="300" fill="url(#ph-fam)" />
      <circle cx="296" cy="100" r="48" fill="#fbe6b4" opacity=".92" />
      <path d="M0 232 C 70 202, 140 214, 210 226 C 280 238, 340 214, 400 224 L400 300 L0 300 Z" fill="#6a3a2b" />
      <path d="M0 258 C 90 238, 170 250, 250 256 C 320 262, 360 252, 400 254 L400 300 L0 300 Z" fill="#42201a" />
      <g fill="#2c1713">
        <circle cx="172" cy="128" r="17" />
        <path d="M154 122 q3 -20 20 -19 q18 1 20 21 q-9 -9 -20 -9 q-11 0 -20 7z" fill="#1b0e0b" />
        <path d="M146 234 C 146 186, 157 150, 172 148 C 190 150, 200 188, 200 234 Z" />
        <rect x="155" y="228" width="14" height="44" rx="5" /><rect x="176" y="228" width="14" height="44" rx="5" />
      </g>
      <g fill="#341b16">
        <circle cx="230" cy="162" r="14" />
        {[213, 221, 230, 239, 247].map((x, i) => <circle key={x} cx={x} cy={150 + (i % 2) * 5} r="7.5" fill="#1b0e0b" />)}
        <path d="M210 234 C 210 198, 219 178, 230 176 C 243 178, 250 200, 250 234 Z" />
        <rect x="217" y="228" width="11" height="44" rx="4" /><rect x="232" y="228" width="11" height="44" rx="4" />
      </g>
      <path d="M326 52 l12 12 l20 -8 l-10 18 l8 18 l-20 -8 l-18 8 l6 -18 l-10 -18 l20 8 z" fill="#fbe6b4" opacity=".85" />
      <path d="M342 98 C 322 132, 300 152, 258 172" fill="none" stroke="#3b1c17" strokeWidth="1.6" opacity=".55" />
    </>)

    case 'spark': return svg(<>
      <defs><radialGradient id="ph-glow" cx=".5" cy=".42" r=".55"><stop offset="0" stopColor="#ffd66b" stopOpacity=".55" /><stop offset="1" stopColor="#ffd66b" stopOpacity="0" /></radialGradient></defs>
      <rect width="400" height="300" fill="#122630" />
      <circle cx="200" cy="136" r="150" fill="url(#ph-glow)" />
      <rect y="228" width="400" height="72" fill="#2a1a12" />
      <path d="M70 230 C 120 190, 110 150, 168 166 M330 230 C 290 196, 300 150, 234 166" fill="none" stroke="#ff6b4a" strokeWidth="4" strokeLinecap="round" />
      <path d="M86 230 C 140 206, 150 180, 176 170 M314 230 C 270 204, 262 180, 226 168" fill="none" stroke="#6fe3c1" strokeWidth="3" strokeLinecap="round" />
      <path d="M200 100 C 178 100, 166 124, 176 144 C 182 154, 190 160, 200 162 C 210 160, 218 154, 224 144 C 234 124, 222 100, 200 100 Z" fill="#ffd66b" stroke="#3b2a08" strokeWidth="2.5" />
      <path d="M188 162 h24 v14 h-24 z M191 176 h18 v8 h-18 z" fill="#9aa3a8" stroke="#3b2a08" strokeWidth="2" />
      <path d="M192 150 q8 -14 16 0" fill="none" stroke="#b46a00" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="52" y="192" width="56" height="30" rx="5" fill="#f2b632" stroke="#0b1a20" strokeWidth="3" />
      <rect x="108" y="201" width="7" height="12" rx="2" fill="#d9d9d9" /><text x="62" y="212" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="16" fill="#3b2a08">9V</text>
      <circle cx="316" cy="222" r="8" fill="#ff5a3c" /><circle cx="336" cy="222" r="8" fill="#6fe3c1" /><circle cx="326" cy="200" r="7" fill="#f2b632" />
      <path d="M100 250 h48 M112 260 h24 M246 252 l40 -16 M252 260 l34 -14" stroke="#6a4a35" strokeWidth="4" strokeLinecap="round" />
      <text x="24" y="30" fontFamily="'JetBrains Mono', monospace" fontSize="10" fill="#ffd66b" opacity=".7" letterSpacing="2">FIG. 01 — FIRST SPARK</text>
    </>)

    case 'code': return svg(<>
      <rect width="400" height="300" fill="#0f231d" />
      <circle cx="340" cy="40" r="90" fill="#1a3a30" opacity=".7" />
      <rect x="30" y="30" width="340" height="214" rx="14" fill="#081512" stroke="#2c5a4a" strokeWidth="3" />
      <circle cx="50" cy="48" r="4.5" fill="#ff6b57" /><circle cx="66" cy="48" r="4.5" fill="#f2b632" /><circle cx="82" cy="48" r="4.5" fill="#6fe3c1" />
      <text x="104" y="52" fontFamily="'JetBrains Mono', monospace" fontSize="9" fill="#6fa793">main.py — python</text>
      {([
        [82, [[48, 60, '#6fa793'], [112, 46, '#ffd166']]],
        [102, [[48, 34, '#ff8c74'], [86, 120, '#e9f3ee'], [210, 86, '#6fa793']]],
        [122, [[68, 96, '#6fe3c1'], [168, 200, '#e9f3ee']]],
        [142, [[48, 44, '#ffd166'], [96, 140, '#e9f3ee'], [240, 110, '#ff8c74']]],
        [162, [[92, 130, '#8fb8a7'], [226, 104, '#6fe3c1']]],
        [182, [[48, 50, '#ffd166'], [102, 160, '#e9f3ee'], [266, 84, '#8fb8a7']]],
        [202, [[48, 76, '#6fe3c1'], [128, 130, '#e9f3ee'], [262, 90, '#ffd166']]],
        [222, [[48, 34, '#6fa793'], [86, 110, '#8fb8a7'], [200, 54, '#ffd166']]],
      ] as [number, [number, number, string][]][]).map(([y, segs], i) => (
        <g key={i}>
          <text x="42" y={y + 3} fontFamily="'JetBrains Mono', monospace" fontSize="7" fill="#3d6b5a">{i + 1}</text>
          {segs.map(([x, w, c], k) => <rect key={k} x={x} y={y - 5} width={w} height="8" rx="4" fill={c} opacity=".95" />)}
        </g>
      ))}
      <rect y="244" width="400" height="56" fill="#16322a" />
      <rect x="322" y="228" width="30" height="26" rx="4" fill="#f6f1e7" /><path d="M352 234 q12 2 8 12 q-2 6 -9 6" fill="none" stroke="#f6f1e7" strokeWidth="3.5" />
      <text x="28" y="278" fontFamily="'JetBrains Mono', monospace" fontSize="8" fill="#8fb8a7" opacity=".8" letterSpacing="2">FIRST SCRIPT · HELLO, WORLD</text>
    </>)

    case 'desk': return svg(<>
      <rect width="400" height="300" fill="#ead9c0" />
      <rect x="22" y="24" width="120" height="140" rx="6" fill="#bfe0e8" stroke="#8a6a48" strokeWidth="7" />
      <path d="M82 24 v140 M22 94 h120" stroke="#8a6a48" strokeWidth="5" />
      <circle cx="56" cy="60" r="15" fill="#fbe3ad" />
      <rect y="208" width="400" height="92" fill="#9b6b43" /><rect y="204" width="400" height="12" fill="#c08a58" />
      <rect x="156" y="72" width="176" height="120" rx="10" fill="#243447" stroke="#141414" strokeWidth="5" />
      <rect x="166" y="82" width="156" height="100" rx="4" fill="#dbe7ef" />
      <rect x="166" y="82" width="156" height="18" rx="4" fill="#1d2a45" />
      <text x="174" y="95" fontFamily="'JetBrains Mono', monospace" fontSize="7" fill="#fff">QR Event System · check-in</text>
      {[0, 1, 2].map(r => (<g key={r}><rect x="176" y={110 + r * 20} width="44" height="12" rx="3" fill="#fff" stroke="#9fb0c2" /><rect x="226" y={110 + r * 20} width="84" height="12" rx="3" fill={r === 1 ? '#cdeee3' : '#fff'} stroke="#9fb0c2" /></g>))}
      <rect x="184" y="196" width="120" height="9" rx="4" fill="#e8e2d6" stroke="#8a6a48" strokeWidth="2" />
      <path d="M118 204 L128 104 L176 96" fill="none" stroke="#3b3b3b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M128 104 L176 96 L188 112 L140 124 Z" fill="#f2b632" stroke="#3b3b3b" strokeWidth="4" strokeLinejoin="round" />
      <path d="M146 124 L176 170 L236 176 L128 190 Z" fill="#ffe2a0" opacity=".35" />
      <rect x="344" y="168" width="28" height="34" rx="5" fill="#E8341C" /><path d="M372 176 q12 2 8 12 q-2 6 -9 6" fill="none" stroke="#E8341C" strokeWidth="4" />
      <path d="M352 156 q-6 -8 2 -14 M364 156 q-6 -8 2 -14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".85" />
      <circle cx="54" cy="236" r="20" fill="#5c8a5a" /><rect x="48" y="248" width="12" height="18" rx="3" fill="#7a4a2a" />
    </>)

    case 'bot': return svg(<>
      <rect width="400" height="300" fill="#cfe0d2" />
      <rect y="0" width="400" height="36" fill="#b9d1c0" />
      <path d="M0 236 h400 M0 260 h400 M0 284 h400 M60 236 v64 M160 236 v64 M260 236 v64 M360 236 v64" stroke="#9fbba7" strokeWidth="2" />
      <circle cx="200" cy="150" r="130" fill="#e3eede" opacity=".7" />
      <path d="M36 160 h64 M28 176 h50 M40 192 h42" stroke="#6f9b7f" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 10" />
      <rect x="150" y="128" width="112" height="86" rx="18" fill="#f8f4ec" stroke="#141414" strokeWidth="5" />
      <rect x="166" y="148" width="80" height="26" rx="10" fill="#141414" />
      <circle cx="188" cy="161" r="8" fill="#6fe3c1" /><circle cx="224" cy="161" r="8" fill="#6fe3c1" />
      <circle cx="190" cy="159" r="2.4" fill="#fff" /><circle cx="226" cy="159" r="2.4" fill="#fff" />
      <path d="M184 190 h44 M184 190 v8 M198 190 v8 M212 190 v8 M228 190 v8" stroke="#141414" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M206 128 v-22" stroke="#141414" strokeWidth="4" /><circle cx="206" cy="100" r="8" fill="#E8341C" stroke="#141414" strokeWidth="3.5" />
      <path d="M150 160 l-34 14 M262 160 l32 6" stroke="#141414" strokeWidth="5" strokeLinecap="round" />
      <circle cx="112" cy="176" r="9" fill="#f2b632" stroke="#141414" strokeWidth="3.5" /><rect x="286" y="156" width="26" height="20" rx="6" fill="#f2b632" stroke="#141414" strokeWidth="3.5" />
      {[[166, 224], [246, 224]].map(([x, y], i) => (<g key={i}><circle cx={x} cy={y} r="21" fill="#2a2a2a" stroke="#141414" strokeWidth="4.5" /><circle cx={x} cy={y} r="8" fill="#9aa3a8" /></g>))}
      <rect x="300" y="186" width="64" height="50" rx="4" fill="#d9a86a" stroke="#8a5a2a" strokeWidth="3.5" />
      <path d="M332 186 v50 M300 200 h64" stroke="#8a5a2a" strokeWidth="3" opacity=".6" />
      <text x="24" y="26" fontFamily="'JetBrains Mono', monospace" fontSize="9" fill="#3f6a52" letterSpacing="2">AUTOMATION_OS · v0.1</text>
    </>)

    case 'model': return svg(<>
      <defs><radialGradient id="ph-net" cx=".5" cy=".45" r=".6"><stop offset="0" stopColor="#3c3a86" stopOpacity=".6" /><stop offset="1" stopColor="#3c3a86" stopOpacity="0" /></radialGradient></defs>
      <rect width="400" height="300" fill="#12162e" />
      <circle cx="200" cy="130" r="170" fill="url(#ph-net)" />
      {[[36, 36], [92, 22], [340, 30], [368, 76], [26, 88], [310, 60]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#fff" opacity=".55" />)}
      {(() => {
        const layers = [[72, [96, 150, 204]], [190, [72, 122, 172, 222]], [308, [104, 160, 216]]]
        const nodes: [number, number][] = []
        layers.forEach(([, ys]) => (ys as number[]).forEach(y => nodes.push([0, y])))
        const lines: ReactNode[] = []
        for (let l = 0; l < 2; l++) {
          const [x0, y0s] = layers[l] as [number, number[]]; const [x1, y1s] = layers[l + 1] as [number, number[]]
          y0s.forEach((y0, a) => y1s.forEach((y1, b) => {
            const hot = (l === 0 && a === 1 && b === 2) || (l === 1 && a === 2 && b === 1)
            lines.push(<line key={`${l}-${a}-${b}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke={hot ? '#ffb347' : '#6fe3c1'} strokeOpacity={hot ? 0.95 : 0.22} strokeWidth={hot ? 2.2 : 1.2} />)
          }))
        }
        return (
          <g>
            {lines}
            {layers.map(([x, ys], l) => (ys as number[]).map((y, k) => (
              <circle key={`${l}-${k}`} cx={x as number} cy={y} r="10" fill={(l === 1 && k === 2) ? '#ffb347' : '#1d2450'} stroke={(l === 1 && k === 2) ? '#fff1cf' : '#6fe3c1'} strokeWidth="2.5" />
            )))}
          </g>
        )
      })()}
      <rect x="46" y="240" width="308" height="44" rx="9" fill="#1b2145" stroke="#3c4a8c" strokeWidth="2" />
      <polyline points="60,274 96,268 128,270 160,258 196,262 232,252 268,254 304,246 340,247" fill="none" stroke="#ff8c74" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <text x="60" y="256" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fill="#9aa1c8" letterSpacing="1.4">TRAINING LOSS ↓</text>
      <text x="22" y="28" fontFamily="'JetBrains Mono', monospace" fontSize="8.5" fill="#9aa1c8" opacity=".85" letterSpacing="2">EPOCH 048 · LSTM · MLFLOW</text>
    </>)

    case 'hackathon': return svg(<>
      <rect width="400" height="300" fill="#1b1535" />
      <path d="M40 0 L150 180 L110 180 L10 0 Z M360 0 L250 180 L290 180 L390 0 Z" fill="#ffd166" opacity=".1" />
      <rect x="58" y="34" width="284" height="142" rx="12" fill="#2c2358" stroke="#7c6be0" strokeWidth="3" />
      <text x="200" y="86" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="25" fill="#ffd166" letterSpacing="1">IBM HACKATHON</text>
      <text x="200" y="110" textAnchor="middle" fontFamily="'JetBrains Mono', monospace" fontSize="10" fill="#cfc6ff" letterSpacing="3">WINNER · TEAM OF BUILDERS</text>
      <path d="M188 122 h24 v18 q0 12 -12 16 q-12 -4 -12 -16 z" fill="#ffd166" stroke="#fff3cf" strokeWidth="2" />
      <path d="M188 126 h-8 q-8 0 -6 8 q2 8 12 8 M212 126 h8 q8 0 6 8 q-2 8 -12 8" fill="none" stroke="#ffd166" strokeWidth="3" />
      <rect x="192" y="156" width="16" height="7" rx="2" fill="#e9c46a" /><rect x="184" y="163" width="32" height="6" rx="2" fill="#d4a84c" />
      <rect y="206" width="400" height="94" fill="#100c22" />
      {[[28, 240, 50], [84, 226, 64], [146, 238, 46], [210, 224, 70], [276, 236, 56], [340, 246, 48]].map(([x, y, r], i) => (
        <g key={i} fill="#0a0716"><circle cx={x} cy={y} r="17" /><path d={`M${x - r} 300 C ${x - r} ${y + 26}, ${x - 18} ${y + 18}, ${x} ${y + 16} C ${x + 18} ${y + 18}, ${x + r} ${y + 26}, ${x + r} 300 Z`} /></g>
      ))}
      <path d="M120 214 l-10 -30 M300 210 l14 -30 M196 210 l-4 -28 M256 212 l10 -28" stroke="#0a0716" strokeWidth="9" strokeLinecap="round" />
      {[[72, 64, '#ffd166'], [320, 86, '#6fe3c1'], [106, 130, '#ff8c74'], [298, 140, '#ffd166'], [40, 160, '#6fe3c1'], [352, 190, '#ff8c74'], [154, 60, '#ff8c74'], [248, 54, '#6fe3c1']].map(([x, y, c], i) => (
        <rect key={i} x={x as number} y={y as number} width="7" height="12" rx="1.5" fill={c as string} transform={`rotate(${i * 37} ${x} ${y})`} />
      ))}
    </>)

    case 'dashboard': return svg(<>
      <rect width="400" height="300" fill="#dbe4ec" />
      <circle cx="40" cy="40" r="90" fill="#f3c9c0" opacity=".6" /><circle cx="370" cy="270" r="100" fill="#f2d8a6" opacity=".6" />
      <rect x="28" y="24" width="344" height="252" rx="16" fill="#fbfaf6" stroke="#141414" strokeWidth="3.5" />
      <rect x="28" y="24" width="344" height="34" rx="16" fill="#1d2a45" /><rect x="28" y="44" width="344" height="14" fill="#1d2a45" />
      <text x="46" y="46" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="12" fill="#fff">Titanic · Survival Analytics</text>
      <text x="350" y="46" textAnchor="end" fontFamily="'JetBrains Mono', monospace" fontSize="7.5" fill="#9fb0d0">5 PAGES · 45+ VISUALS</text>
      {[['38.4%', '#E8341C'], ['891', '#1d2a45'], ['0.47', '#2a9d8f'], ['2,224', '#f2b632']].map(([v, c], i) => (
        <g key={v} transform={`translate(${44 + i * 80} 72)`}>
          <rect width="72" height="42" rx="6" fill="#fff" stroke="#e2dccf" />
          <rect x="7" y="9" width="4" height="24" rx="2" fill={c} />
          <text x="17" y="22" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="15" fill="#1d2a45">{v}</text>
          <rect x="17" y="29" width="32" height="4" rx="2" fill="#c9c3b7" />
        </g>
      ))}
      <rect x="44" y="126" width="176" height="132" rx="6" fill="#fff" stroke="#e2dccf" />
      {[34, 52, 44, 72, 60, 88, 70, 58].map((h, i) => (<rect key={i} x={60 + i * 19} y={246 - h} width="11" height={h} rx="2.5" fill={i % 2 ? '#2a9d8f' : '#E8341C'} />))}
      <rect x="232" y="126" width="124" height="62" rx="6" fill="#fff" stroke="#e2dccf" />
      <circle cx="266" cy="157" r="20" fill="none" stroke="#efe9dc" strokeWidth="10" />
      <circle cx="266" cy="157" r="20" fill="none" stroke="#E8341C" strokeWidth="10" strokeDasharray="48 126" transform="rotate(-90 266 157)" strokeLinecap="round" />
      <circle cx="266" cy="157" r="20" fill="none" stroke="#1d2a45" strokeWidth="10" strokeDasharray="34 126" strokeDashoffset="-52" transform="rotate(-90 266 157)" strokeLinecap="round" />
      {[142, 155, 168].map((y, i) => (<rect key={y} x="302" y={y} width={i === 0 ? 42 : 32} height="5" rx="2.5" fill={['#1d2a45', '#E8341C', '#c9c3b7'][i]} />))}
      <rect x="232" y="198" width="124" height="60" rx="6" fill="#fff" stroke="#e2dccf" />
      <polyline points="244,246 262,234 280,240 298,222 316,228 344,212" fill="none" stroke="#2a9d8f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>)

    case 'campus': return svg(<>
      <defs><linearGradient id="ph-cam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8dba9" /><stop offset=".62" stopColor="#eda76e" /><stop offset="1" stopColor="#bf6849" /></linearGradient></defs>
      <rect width="400" height="300" fill="url(#ph-cam)" />
      <circle cx="86" cy="78" r="36" fill="#fce9bd" opacity=".95" />
      <rect x="0" y="228" width="400" height="72" fill="#6f4231" />
      <rect x="104" y="128" width="192" height="104" fill="#b5523b" />
      <rect x="172" y="58" width="56" height="174" fill="#c9644a" />
      <polygon points="164,58 200,20 236,58" fill="#7d3325" />
      <circle cx="200" cy="84" r="15" fill="#fbe9c4" stroke="#7d3325" strokeWidth="3" /><path d="M200 84 v-9 M200 84 l6 4" stroke="#7d3325" strokeWidth="2.5" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map(i => (<g key={i}><rect x={120 + i * 34} y="148" width="18" height="26" rx="2" fill="#f6d9a8" opacity=".9" /><rect x={120 + i * 34} y="192" width="18" height="26" rx="2" fill="#f6d9a8" opacity=".65" /></g>))}
      <rect x="184" y="196" width="32" height="36" rx="14" fill="#5a2a1e" />
      {/* trees */}
      <rect x="52" y="196" width="10" height="40" fill="#4a2c1d" /><circle cx="57" cy="184" r="34" fill="#3f5f3a" /><circle cx="34" cy="198" r="22" fill="#4a6d42" />
      <rect x="340" y="196" width="10" height="40" fill="#4a2c1d" /><circle cx="345" cy="182" r="36" fill="#3f5f3a" /><circle cx="370" cy="198" r="22" fill="#4a6d42" />
      {/* two friends */}
      <g fill="#2a1713">
        <circle cx="286" cy="228" r="13" /><path d="M268 300 C 268 262, 276 244, 286 242 C 297 244, 304 262, 304 300 Z" />
        <circle cx="318" cy="236" r="12" /><path d="M302 300 C 302 268, 308 252, 318 250 C 328 252, 334 268, 334 300 Z" />
      </g>
      <path d="M292 250 l22 20 M312 254 l-16 18" stroke="#2a1713" strokeWidth="7" strokeLinecap="round" />
    </>)

    default: return svg(<>
      <defs>
        <linearGradient id="ph-hor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2c63" /><stop offset=".42" stopColor="#c9556b" /><stop offset=".74" stopColor="#f59a5d" /><stop offset="1" stopColor="#ffd693" /></linearGradient>
        <linearGradient id="ph-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd693" /><stop offset="1" stopColor="#e9a25c" /></linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#ph-hor)" />
      {[[40, 30], [110, 52], [300, 28], [356, 62], [220, 22], [70, 90]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#fff" opacity=".7" />)}
      <circle cx="200" cy="188" r="52" fill="#ffe2a4" />
      <path d="M0 204 C 70 176, 140 186, 200 204 C 270 224, 330 190, 400 200 L400 300 L0 300 Z" fill="#5b3566" opacity=".92" />
      <path d="M0 232 C 90 214, 150 224, 210 238 C 280 254, 340 232, 400 240 L400 300 L0 300 Z" fill="#3a2350" />
      <path d="M176 204 C 150 232, 250 246, 196 300 L236 300 C 300 250, 190 236, 214 204 Z" fill="url(#ph-road)" />
      <path d="M196 218 l4 12 M204 244 l8 14 M196 276 l14 14" stroke="#c27a3f" strokeWidth="3" strokeLinecap="round" />
      <g fill="#1f1533">
        <circle cx="152" cy="232" r="9" /><path d="M140 272 C 140 252, 146 242, 152 241 C 160 242, 165 252, 165 272 Z" /><rect x="138" y="240" width="12" height="22" rx="5" />
      </g>
      <path d="M90 84 q10 -10 20 0 q10 -10 20 0 M280 104 q8 -8 16 0 q8 -8 16 0" fill="none" stroke="#2a1d4a" strokeWidth="2.5" strokeLinecap="round" />
      <text x="24" y="30" fontFamily="'JetBrains Mono', monospace" fontSize="8.5" fill="#ffe2a4" opacity=".85" letterSpacing="2">NEXT CHAPTER · 2026</text>
    </>)
  }
}

export function SpreadPhoto({ s }: { s: Spread }) {
  return (
    <div className="photo-grain relative aspect-[4/3] w-full overflow-hidden bg-[#d9cfbf]">
      {s.photo ? <img src={s.photo} alt={s.caption} className="h-full w-full object-cover" loading="lazy" /> : <Scene art={s.art} />}
    </div>
  )
}

/* ── left page: chapter stamp, title, story, footer ─────────── */
export function LeftPage({ s }: { s: Spread }) {
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden p-4 pb-4 pl-5 sm:p-6 sm:pl-7 md:p-7 lg:p-10"
      style={{ background: 'linear-gradient(to right, #f4eee1 0%, #f7f2e7 72%, #e2dbcb 92%, #c3bbaa 100%)' }}>
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="-rotate-6 rounded-full border-[1.5px] border-dashed border-ink/60 px-2.5 py-1.5 text-center font-mono text-[8px] font-medium uppercase leading-[1.35] tracking-[.1em] text-ink/80 md:h-[62px] md:w-[62px] md:rounded-full md:p-0 md:text-[8.5px] md:leading-[1.5] lg:h-[78px] lg:w-[78px] lg:pt-[21px] lg:text-[9.5px]"
            style={{ display: 'inline-block' }}>
            <span className="hidden md:inline">{s.stamp}<br />CHAPTER {s.stamp}</span>
            <span className="md:hidden">CH {s.stamp}</span>
          </span>
          <span className="pr-1 pt-1 text-right font-mono text-[8px] font-medium uppercase leading-snug tracking-[.08em] text-ink/60 lg:text-[9px] lg:tracking-[.12em]">Dheeraj Mahapatra<br />Journal · 2026</span>
        </div>

        {s.plate ? (
          <div className="mt-5 rounded-md border border-ink/15 bg-[#d8d3c8] px-4 py-5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,.6),0_4px_10px_-6px_rgba(0,0,0,.35)] sm:mt-7 sm:px-6 sm:py-7 lg:mt-10 lg:py-9">
            <p className="font-mono text-[9px] font-medium uppercase tracking-[.16em] text-ink/65 lg:text-[10px]">This journal belongs to</p>
            <p className="mt-2 font-serif text-[clamp(24px,3vw,42px)] italic leading-none text-ink">{s.plate.name}</p>
            <p className="mt-3 font-mono text-[9.5px] font-medium uppercase tracking-[.14em] text-ink/70 lg:text-[11px]">{s.plate.sub}</p>
          </div>
        ) : (
          <div className="mt-4 sm:mt-5 lg:mt-7">
            <h3 className="font-serif text-[clamp(22px,2.5vw,40px)] italic leading-[1.02] text-ink">{s.title}</h3>
            <p className="mt-2.5 max-w-[40ch] text-[clamp(11.5px,1.02vw,15px)] leading-[1.6] text-ink/80 lg:mt-4">{s.note}</p>
          </div>
        )}
        {s.plate && (
          <p className="mt-4 max-w-[40ch] text-[clamp(11.5px,1.02vw,15px)] leading-[1.6] text-ink/80 lg:mt-6">{s.note}</p>
        )}
      </div>

      {/* faint ruled lines + footer */}
      <div className="relative mt-3">
        <div className="rule-paper pointer-events-none absolute inset-x-0 -top-2 hidden h-[70px] opacity-70 sm:block" aria-hidden />
        <div className="relative flex items-end justify-between gap-2 pt-2">
          <p className="font-mono text-[8.5px] font-medium uppercase leading-snug tracking-[.12em] text-ink/65 lg:text-[9.5px]">
            {s.plate ? 'A WORK IN PROGRESS' : `CHAPTER ${s.stamp} · ${s.title.toUpperCase()}`}
          </p>
          <svg viewBox="0 0 80 26" className="hidden h-5 w-14 text-signal sm:block" fill="none" aria-hidden>
            <path d="M4 18 C 20 4, 34 26, 48 12 S 68 6, 76 14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  )
}

/* ── right page: framed photo, caption, story, tag + page number ── */
export function RightPage({ s, total }: { s: Spread; total: number }) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden p-4 pr-5 sm:p-6 sm:pr-7 md:p-7 lg:p-10"
      style={{ background: 'linear-gradient(to left, #f4eee1 0%, #f7f2e7 72%, #e2dbcb 92%, #c3bbaa 100%)' }}>
      <div className="rotate-[1.1deg] bg-[#fdfbf6] p-2 pb-2.5 shadow-[0_12px_20px_-12px_rgba(30,15,0,.5)] ring-1 ring-ink/15 sm:p-2.5">
        <SpreadPhoto s={s} />
      </div>
      <h4 className="mt-3 font-serif text-[clamp(16px,1.55vw,24px)] font-semibold leading-tight text-ink sm:mt-4">{s.caption}</h4>
      <p className="mt-1 max-w-[42ch] text-[clamp(11.5px,1vw,14.5px)] leading-[1.55] text-ink/80">{descFor(s)}</p>
      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
        <p className="font-mono text-[8.5px] font-medium uppercase leading-snug tracking-[.1em] text-ink/65 lg:text-[9.5px]">{s.sub}</p>
        <span className="shrink-0 font-serif text-[16px] leading-none text-ink/80 lg:text-[20px]">{s.n} <span className="font-mono text-[10px] tracking-[.06em] text-ink/60">/ {String(total).padStart(2, '0')}</span></span>
      </div>
    </div>
  )
}

/* each spread gets a short photo description, separate from the diary note */
const DESCS: Record<string, string> = {
  '01': 'An old photo from back before I had any idea what I wanted to make or do.',
  '02': 'A borrowed screwdriver, a dead battery and the first taste of making something light up.',
  '03': 'The first working script that did exactly what I told it to — eventually.',
  '04': 'A modest desk where two offline apps were written, tested and shipped.',
  '05': 'Wires, motors and a lot of “why didn’t it move?” before it finally rolled.',
  '06': 'Training night: prints scrolling, graphs updating and the fan working overtime.',
  '07': 'Halls full of energy, last-minute demos and a trophy to carry home.',
  '08': 'The Titanic report on screen, one page at a time, every number with a reason.',
  '09': 'An ordinary evening on campus that I would happily repeat.',
  '10': 'The road ahead, opening up towards the next chapter.',
}
export const descFor = (s: Spread) => DESCS[s.n] ?? ''
