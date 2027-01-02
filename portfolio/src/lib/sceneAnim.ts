import { jag } from './torn'

/** Scroll / intro animation values passed to a hero scene imperatively. */
export interface SceneAnimState {
  /** landing only: true while the auto intro is still playing */
  live: boolean
  /** landing only: auto intro progress 0 → 1 */
  landingQ: number
  wordOpacity: number
  artGhost: number
  artOpacity: number
  tagsOpacity: number
  enter: number
  leave: number
  /** true while the scene is the incoming torn-paper sheet */
  sheet: boolean
  /** incoming sheet offset in vh (104 → -12) */
  sheetY: number
}

export interface SceneHandle {
  apply(state: SceneAnimState): void
}

export type StyleCache = Record<string, string>

/** Write a style only when its value actually changed. */
export function setStyle(
  cache: StyleCache,
  key: string,
  el: HTMLElement | SVGElement | null | undefined,
  prop: string,
  value: string,
) {
  if (!el || cache[key] === value) return
  cache[key] = value
  ;(el.style as unknown as Record<string, string>)[prop] = value
}

/* One static torn edge shared by every scene change. The sheet root is only
   translated; its content is counter-translated, so the jagged clip shape never
   has to be rebuilt while scrolling. */
const SHEET_JAG = jag(9, 64, 1.7)
const SHEET_CLIP =
  `polygon(${SHEET_JAG.map(([x, j]) => `${x.toFixed(2)}% ${j.toFixed(2)}%`).join(', ')}, 100% 200%, 0% 200%)`

export function applySceneLayer(
  cache: StyleCache,
  root: HTMLElement | null,
  inner: HTMLElement | null,
  sheet: boolean,
  sheetY: number,
) {
  if (!root || !inner) return
  if (sheet) {
    const y = Number(sheetY.toFixed(2))
    setStyle(cache, 'layer-t', root, 'transform', `translate3d(0, ${y.toFixed(2)}vh, 0)`)
    setStyle(cache, 'layer-c', root, 'clipPath', SHEET_CLIP)
    setStyle(cache, 'layer-wc', root, 'WebkitClipPath', SHEET_CLIP)
    setStyle(cache, 'layer-it', inner, 'transform', `translate3d(0, ${(-y).toFixed(2)}vh, 0)`)
  } else if (cache['layer-mode'] !== 'base') {
    setStyle(cache, 'layer-t', root, 'transform', '')
    setStyle(cache, 'layer-c', root, 'clipPath', '')
    setStyle(cache, 'layer-wc', root, 'WebkitClipPath', '')
    setStyle(cache, 'layer-it', inner, 'transform', '')
  }
  const mode = sheet ? 'sheet' : 'base'
  if (cache['layer-mode'] !== mode) {
    cache['layer-mode'] = mode
    const wc = sheet ? 'transform' : ''
    root.style.willChange = wc
    inner.style.willChange = wc
    root.style.backfaceVisibility = 'hidden'
    inner.style.backfaceVisibility = 'hidden'
  }
}

export { SHEET_JAG }
