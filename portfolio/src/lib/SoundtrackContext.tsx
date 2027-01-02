import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useTurntable } from './useTurntable'

/**
 * One soundtrack engine shared by the hero's radio + CD scene and the
 * "My Soundtrack" section further down the page, so a disc dropped into
 * the hero deck keeps spinning (and stays in sync) everywhere.
 */
type Engine = ReturnType<typeof useTurntable>

export interface SoundtrackApi extends Engine {
  /** on-screen box the hidden YouTube player iframe is mounted into (Turntable section) */
  playerRef: RefObject<HTMLDivElement>
  /** the power plug is in the radio's socket */
  radioOn: boolean
  /** a CD has been dropped into the hero deck */
  discIn: boolean
  powerOn: () => void
  insertDisc: () => void
  ejectDisc: () => void
}

const Ctx = createContext<SoundtrackApi | null>(null)

export function SoundtrackProvider({ children }: { children: ReactNode }) {
  const playerRef = useRef<HTMLDivElement>(null)
  const P = useTurntable(playerRef)
  const [radioOn, setRadioOn] = useState(false)
  const [discIn, setDiscIn] = useState(false)

  const { warmup, select, pause } = P
  const idxRef = useRef(P.idx)
  idxRef.current = P.idx

  const powerOn = useCallback(() => {
    setRadioOn(true)
    warmup()
  }, [warmup])

  const insertDisc = useCallback(() => {
    setDiscIn(true)
    select(idxRef.current, true)
  }, [select])

  const ejectDisc = useCallback(() => {
    setDiscIn(false)
    pause()
  }, [pause])

  const value = useMemo<SoundtrackApi>(
    () => ({ ...P, playerRef, radioOn, discIn, powerOn, insertDisc, ejectDisc }),
    [P, radioOn, discIn, powerOn, insertDisc, ejectDisc],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSoundtrack(): SoundtrackApi {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSoundtrack must be used inside <SoundtrackProvider>')
  return v
}
