import { Fragment, type CSSProperties } from 'react'
import type { Chapter } from '../data/portfolioData'
import { CornerCurl, Mound } from './PaperBits'

const INK = '#141414'
const PAPER = '#F2EDE3'

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/* ── one scrolling chapter (PROGRAMMER → … → JACK OF ALL TRADES) ──
   Matches the reference intro composition: a giant multi-row halftone
   word sits across the middle of the page, the handwritten script floats
   top-left above it, and a die-cut sticker cutout of Dheeraj on his cube
   stands in front of the word on the torn-paper mound. Curled corners and
   handwritten tags complete the page. */
export interface SideSceneProps {
  ch: Chapter
  seed: number
  /** 1 = settled; fades the word out when the next torn sheet rises over it */
  wordOpacity?: number
  /** 1 → 0 while arriving: the sticker "develops" from newsprint grey as the sheet lands */
  artGhost?: number
  artOpacity?: number
  tagsOpacity?: number
  enter?: number
  leave?: number
}

export default function SideScene({
  ch, seed, wordOpacity = 1, artGhost = 0, artOpacity = 1, tagsOpacity = 1, enter = 1, leave = 0,
}: SideSceneProps) {
  const paper = ch.theme === 'paper'
  const three = ch.lines.length > 2
  const maxLen = Math.max(...ch.lines.map(l => l.length))
  const f = three ? 9.2 : Math.min(14.4, 88 / (0.62 * maxLen))
  const fs = three ? 'clamp(40px, 9.2vw, 190px)' : `clamp(54px, ${f.toFixed(2)}vw, 320px)`
  const tagColor = paper ? PAPER : INK
  const wordShift = ['0vw', '0vw', '0vw']
  if (three) { wordShift[0] = '-3vw'; wordShift[1] = '5vw'; wordShift[2] = '-1vw' } else { wordShift[0] = '-1vw'; wordShift[1] = '2.8vw' }

  // choreography driven by the scroll transition: incoming content slides up & settles,
  // outgoing content drifts up and away while the torn sheet wipes across.
  const wordMove = `translateY(${((1 - enter) * 44 - leave * 34).toFixed(1)}px) scale(${(0.94 + 0.06 * enter - 0.03 * leave).toFixed(3)}) rotate(${((1 - enter) * -1.2).toFixed(2)}deg)`
  const artMove = `translate(-50%, ${((1 - enter) * 40 - leave * 22).toFixed(1)}px) scale(${(0.9 + 0.1 * enter).toFixed(3)})`
  const tagCount = ch.tags.length
  const tagIn = (k: number) => clamp01(tagsOpacity * (tagCount + 1.4) - k * 0.55)
  const edgeIn = clamp01(tagsOpacity * 2)

  const ghost = clamp01(artGhost)
  const imgStyle: CSSProperties | undefined = ghost > 0.01
    ? {
      filter: `grayscale(${ghost.toFixed(3)}) contrast(${(1 + 0.06 * ghost).toFixed(3)}) brightness(${(1 - 0.03 * ghost).toFixed(3)})`,
    }
    : undefined

  return (
    <div className={`absolute inset-0 overflow-hidden ${paper ? 'paper-surface' : 'red-surface'}`} data-side={ch.key}>
      <h2 className="sr-only">{ch.label}</h2>

      {/* giant halftone word + handwritten script */}
      <div className={`absolute inset-x-0 z-[2] flex justify-center px-3 ${three ? 'top-[15vh]' : 'top-[20vh]'}`}>
        <div className="relative text-center">
          <span aria-hidden
            className={`absolute -rotate-[5deg] whitespace-nowrap font-hand text-[clamp(22px,2.15vw,38px)] font-semibold leading-none ${three ? '-left-[6%] -top-[0.9em] sm:-left-[16%]' : 'left-[1%] -top-[1.35em]'}`}
            style={{ color: paper ? INK : PAPER, opacity: 0.92 }}>
            {ch.script}
          </span>
          <div aria-hidden
            style={{ opacity: clamp01(wordOpacity), transform: wordMove, transformOrigin: '50% 40%', willChange: 'transform' }}>
            {ch.lines.map((l, k) => (
              <div key={k} className={`giant ${paper ? 'giant-paper' : 'giant-red'}`}
                style={{ fontSize: fs, marginLeft: wordShift[k] }}>{l}</div>
            ))}
          </div>
        </div>
      </div>

      {/* torn-paper mound (sits behind the sticker, above the word) */}
      <div className="pointer-events-none absolute inset-0 z-[3]">
        <Mound seed={seed} red={paper} />
      </div>

      {/* die-cut sticker cutout of Dheeraj on his cube */}
      <div className="pointer-events-none absolute bottom-[27.5vh] left-1/2 z-[4] h-[clamp(280px,45vh,600px)]"
        style={{
          aspectRatio: `${ch.art.ar}`,
          opacity: clamp01(artOpacity),
          transform: artMove,
          transformOrigin: '50% 60%',
          willChange: 'transform',
        }}>
        <img src={ch.art.src} alt={ch.art.alt} draggable={false} decoding="async"
          className="side-art" style={imgStyle} />
      </div>

      <CornerCurl side="l" />
      <CornerCurl side="r" />

      {/* handwritten tags at the very bottom (staggered in) */}
      <ul className="absolute inset-x-0 bottom-[2.4vh] z-10 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 px-3 font-hand text-[clamp(13px,2.2vw,26px)] font-semibold leading-none sm:gap-x-2.5"
        style={{ color: tagColor, textShadow: paper ? '0 1px 3px rgba(90,10,0,.45)' : '0 1px 0 rgba(255,255,255,.4)' }}>
        <li aria-hidden className="text-[.62em]" style={{ opacity: edgeIn * 0.9 }}>✦</li>
        {ch.tags.map((t, k) => {
          const o = tagIn(k)
          return (
            <Fragment key={t}>
              {k > 0 && <li aria-hidden className="mx-0.5 h-[1.05em] w-px bg-current sm:mx-1.5" style={{ opacity: o * 0.55 }} />}
              <li className="whitespace-nowrap" style={{ opacity: o, transform: `translateY(${((1 - o) * 10).toFixed(1)}px)` }}>{t}</li>
            </Fragment>
          )
        })}
        <li aria-hidden className="text-[.62em]" style={{ opacity: edgeIn * 0.9 }}>✦</li>
      </ul>
    </div>
  )
}
