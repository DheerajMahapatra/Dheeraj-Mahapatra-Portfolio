import { forwardRef, memo, Fragment, useImperativeHandle, useRef } from 'react'
import type { Chapter } from '../data/portfolioData'
import { applySceneLayer, setStyle, type SceneAnimState, type SceneHandle, type StyleCache } from '../lib/sceneAnim'
import { CornerCurl, Mound } from './PaperBits'

const INK = '#141414'
const PAPER = '#F2EDE3'

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/* ── one scrolling chapter (PROGRAMMER → … → JACK OF ALL TRADES) ──
   Matches the reference intro composition: a giant multi-row halftone
   word sits across the middle of the page, the handwritten script floats
   top-left above it, and a die-cut sticker cutout of Dheeraj on his cube
   stands in front of the word on the torn-paper mound. Curled corners and
   handwritten tags complete the page.

   The scroll choreography is written straight to the DOM through the
   imperative `apply()` handle so scrolling never triggers React renders. */
export interface SideSceneProps {
  ch: Chapter
  seed: number
}

const SideScene = forwardRef<SceneHandle, SideSceneProps>(function SideScene({ ch, seed }, ref) {
  const paper = ch.theme === 'paper'
  const three = ch.lines.length > 2
  const maxLen = Math.max(...ch.lines.map(l => l.length))
  const f = three ? 9.2 : Math.min(14.4, 88 / (0.62 * maxLen))
  const fs = three ? 'clamp(40px, 9.2vw, 190px)' : `clamp(54px, ${f.toFixed(2)}vw, 320px)`
  const tagColor = paper ? PAPER : INK
  const wordShift = ['0vw', '0vw', '0vw']
  if (three) { wordShift[0] = '-3vw'; wordShift[1] = '5vw'; wordShift[2] = '-1vw' } else { wordShift[0] = '-1vw'; wordShift[1] = '2.8vw' }

  const rootRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLDivElement>(null)
  const artRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const leftStarRef = useRef<HTMLLIElement>(null)
  const rightStarRef = useRef<HTMLLIElement>(null)
  const tagRefs = useRef<(HTMLLIElement | null)[]>([])
  const divRefs = useRef<(HTMLLIElement | null)[]>([])
  const cache = useRef<StyleCache>({})

  const tagCount = ch.tags.length

  useImperativeHandle(ref, () => ({
    apply(a: SceneAnimState) {
      const c = cache.current
      applySceneLayer(c, rootRef.current, innerRef.current, a.sheet, a.sheetY)

      const enter = clamp01(a.enter)
      const leave = clamp01(a.leave)

      // giant word slides up & settles on entry, drifts up and away while leaving
      const wordMove = `translate3d(0, ${((1 - enter) * 44 - leave * 34).toFixed(1)}px, 0) scale(${(0.94 + 0.06 * enter - 0.03 * leave).toFixed(3)}) rotate(${((1 - enter) * -1.2).toFixed(2)}deg)`
      setStyle(c, 'word-t', wordRef.current, 'transform', wordMove)
      setStyle(c, 'word-o', wordRef.current, 'opacity', clamp01(a.wordOpacity).toFixed(3))

      // sticker art
      const artMove = `translate3d(-50%, ${((1 - enter) * 40 - leave * 22).toFixed(1)}px, 0) scale(${(0.9 + 0.1 * enter).toFixed(3)})`
      setStyle(c, 'art-t', artRef.current, 'transform', artMove)
      setStyle(c, 'art-o', artRef.current, 'opacity', clamp01(a.artOpacity).toFixed(3))

      const ghost = clamp01(a.artGhost)
      setStyle(
        c, 'art-f', imgRef.current, 'filter',
        ghost > 0.01
          ? `grayscale(${ghost.toFixed(3)}) contrast(${(1 + 0.06 * ghost).toFixed(3)}) brightness(${(1 - 0.03 * ghost).toFixed(3)})`
          : '',
      )

      // handwritten tags + separators, staggered
      const tags = clamp01(a.tagsOpacity)
      const edge = clamp01(tags * 2) * 0.9
      setStyle(c, 'tag-s0', leftStarRef.current, 'opacity', edge.toFixed(3))
      setStyle(c, 'tag-s1', rightStarRef.current, 'opacity', edge.toFixed(3))
      for (let k = 0; k < tagCount; k++) {
        const o = clamp01(tags * (tagCount + 1.4) - k * 0.55)
        const el = tagRefs.current[k]
        setStyle(c, `tag-o${k}`, el, 'opacity', o.toFixed(3))
        setStyle(c, `tag-t${k}`, el, 'transform', `translate3d(0, ${((1 - o) * 10).toFixed(1)}px, 0)`)
        const dv = divRefs.current[k]
        if (dv) setStyle(c, `tag-d${k}`, dv, 'opacity', (o * 0.55).toFixed(3))
      }
    },
  }))

  return (
    <div ref={rootRef} data-side={ch.key} className="hero-layer absolute inset-0 isolate">
      <div ref={innerRef} className={`absolute inset-0 overflow-hidden ${paper ? 'paper-surface' : 'red-surface'}`}>
        <h2 className="sr-only">{ch.label}</h2>

        {/* giant halftone word + handwritten script */}
        <div className={`absolute inset-x-0 z-[2] flex justify-center px-3 ${three ? 'top-[15vh]' : 'top-[20vh]'}`}>
          <div className="relative text-center">
            <span aria-hidden
              className={`absolute -rotate-[5deg] whitespace-nowrap font-hand text-[clamp(22px,2.15vw,38px)] font-semibold leading-none ${three ? '-left-[6%] -top-[0.9em] sm:-left-[16%]' : 'left-[1%] -top-[1.35em]'}`}
              style={{ color: paper ? INK : PAPER, opacity: 0.92 }}>
              {ch.script}
            </span>
            <div ref={wordRef} aria-hidden
              style={{ transform: 'translate3d(0, 0px, 0) scale(1) rotate(0deg)', transformOrigin: '50% 40%', willChange: 'transform, opacity' }}>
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
        <div ref={artRef} className="pointer-events-none absolute bottom-[27.5vh] left-1/2 z-[4] h-[clamp(280px,45vh,600px)]"
          style={{
            aspectRatio: `${ch.art.ar}`,
            opacity: 1,
            transform: 'translate3d(-50%, 0px, 0) scale(1)',
            transformOrigin: '50% 60%',
            willChange: 'transform, opacity',
          }}>
          <img ref={imgRef} src={ch.art.src} alt={ch.art.alt} draggable={false} decoding="async"
            className="side-art" />
        </div>

        <CornerCurl side="l" />
        <CornerCurl side="r" />

        {/* handwritten tags at the very bottom (staggered in) */}
        <ul className="absolute inset-x-0 bottom-[2.4vh] z-10 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 px-3 font-hand text-[clamp(13px,2.2vw,26px)] font-semibold leading-none sm:gap-x-2.5"
          style={{ color: tagColor, textShadow: paper ? '0 1px 3px rgba(90,10,0,.45)' : '0 1px 0 rgba(255,255,255,.4)' }}>
          <li ref={leftStarRef} aria-hidden className="text-[.62em]" style={{ opacity: 0.9 }}>✦</li>
          {ch.tags.map((t, k) => (
            <Fragment key={t}>
              {k > 0 && <li ref={el => { divRefs.current[k] = el }} aria-hidden className="mx-0.5 h-[1.05em] w-px bg-current sm:mx-1.5" style={{ opacity: 0.55 }} />}
              <li ref={el => { tagRefs.current[k] = el }} className="whitespace-nowrap">{t}</li>
            </Fragment>
          ))}
          <li ref={rightStarRef} aria-hidden className="text-[.62em]" style={{ opacity: 0.9 }}>✦</li>
        </ul>
      </div>
    </div>
  )
})

export default memo(SideScene)
