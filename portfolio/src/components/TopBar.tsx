import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { chapters, profile } from '../data/portfolioData'

type Theme = 'paper' | 'red' | 'ink'
interface NavSection { id: string; label: string; menu: string; theme: Theme }

/* Order must match the DOM order of the sections in App.tsx. */
const SECTIONS: NavSection[] = [
  { id: 'hero', label: 'Portfolio', menu: 'Home', theme: 'paper' },
  { id: 'about', label: 'ABOUT ME', menu: 'About', theme: 'paper' },
  { id: 'timeline', label: 'THE JOURNEY SO FAR', menu: 'The Journey', theme: 'red' },
  { id: 'built', label: 'THINGS I’VE BUILT', menu: 'Things I’ve Built', theme: 'paper' },
  { id: 'experience', label: 'EXPERIENCE', menu: 'Experience', theme: 'paper' },
  { id: 'skills', label: 'TECHNICAL SKILLS', menu: 'Technical Skills', theme: 'paper' },
  { id: 'reading', label: 'THE READING QUEUE', menu: 'Reading Queue', theme: 'paper' },
  { id: 'soundtrack', label: 'MY SOUNDTRACK', menu: 'My Soundtrack', theme: 'paper' },
  { id: 'journal', label: 'THE JOURNAL', menu: 'Ten Chapters', theme: 'red' },
  { id: 'certifications', label: 'CERTIFICATIONS & AWARDS', menu: 'Certifications & Awards', theme: 'paper' },
  { id: 'contact', label: 'GET IN TOUCH', menu: 'Get in touch', theme: 'red' },
  { id: 'footer', label: 'Dheeraj Mahapatra', menu: 'Footer', theme: 'ink' },
]
const MENU_LINKS = SECTIONS.filter(s => s.id !== 'footer')

const pill = (dark: boolean, primary = false) =>
  `pointer-events-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[.11em] transition duration-300 hover:-translate-y-0.5 sm:px-3 sm:text-[10.5px] sm:tracking-[.11em] ${
    dark
      ? 'border-paper/70 bg-[#141414]/25 text-paper shadow-[2px_2px_0_rgba(0,0,0,.35)] backdrop-blur-sm hover:bg-paper hover:text-ink'
      : 'border-ink/70 bg-paper/75 text-ink shadow-[2px_2px_0_rgba(20,20,20,.85)] backdrop-blur-sm hover:bg-ink hover:text-paper'
  } ${primary ? 'sm:px-3.5' : ''}`

export default function TopBar() {
  const reduced = !!useReducedMotion()
  const [active, setActive] = useState<NavSection>(SECTIONS[0])
  const [heroTheme, setHeroTheme] = useState<Theme>('paper')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  /* Hero reports its current chapter theme (paper ↔ red) as you scroll through it. */
  useEffect(() => {
    const onTheme = (e: Event) => {
      const t = (e as CustomEvent<string>).detail === 'red' ? 'red' : 'paper'
      setHeroTheme(prev => (prev === t ? prev : t))
    }
    window.addEventListener('hero-theme', onTheme)
    return () => window.removeEventListener('hero-theme', onTheme)
  }, [])

  /* Scroll spy: which section sits under the header line, and which theme is it? */
  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      setScrolled(window.scrollY > 24)
      const probe = Math.min(72, window.innerHeight * 0.12)
      let found = SECTIONS[0]
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      if (atBottom) {
        /* short final sections (footer) can never reach the probe line — page bottom wins */
        found = SECTIONS[SECTIONS.length - 1]
      } else {
        for (const s of SECTIONS) {
          const el = document.getElementById(s.id)
          if (!el) continue
          const r = el.getBoundingClientRect()
          if (r.top <= probe) found = s
          if (r.top <= probe && r.bottom > probe) { found = s; break }
        }
      }
      setActive(prev => (prev.id === found.id ? prev : found))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure) }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  /* Close the menu on outside click or Escape (and return focus to the trigger). */
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus() }
    }
    window.addEventListener('mousedown', onDown)
    window.addEventListener('touchstart', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('touchstart', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const theme: Theme = active.id === 'hero' ? heroTheme : active.theme
  const dark = theme !== 'paper'
  const onHero = active.id === 'hero'
  const signature = onHero || active.id === 'footer'

  const scrollTop = () => {
    setOpen(false)
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[120] px-4 pt-4 transition-colors duration-500 sm:px-8 ${dark ? 'text-paper' : 'text-ink'}`}
      data-theme={theme}
    >
      {/* soft reading scrim once content starts sliding underneath */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-0 h-[96px] transition-opacity duration-500 ${scrolled ? 'opacity-100' : 'opacity-0'} ${
          theme === 'paper'
            ? 'bg-gradient-to-b from-[#f6f1e8]/95 via-[#f2ede3]/60 to-transparent'
            : theme === 'red'
              ? 'bg-gradient-to-b from-[#b8220d]/85 via-[#d92d15]/40 to-transparent'
              : 'bg-gradient-to-b from-[#141414]/90 via-[#141414]/45 to-transparent'
        }`}
      />

      <div className="relative mx-auto flex h-11 max-w-[1380px] items-center justify-between gap-3">
        {/* left: script handle (desktop) — on mobile the hero shows the script signature here
            instead, and the centred signature + section labels only appear from md up */}
        <div className="relative z-10 flex min-w-0 shrink items-center">
          <a
            href="#hero"
            onClick={e => { e.preventDefault(); scrollTop() }}
            tabIndex={onHero ? -1 : undefined}
            aria-hidden={onHero}
            className={`relative shrink-0 font-hand text-[22px] font-semibold leading-none transition-all duration-500 hover:-rotate-1 sm:text-[25px] md:text-[28px] ${
              signature ? 'pointer-events-none hidden -translate-x-2 opacity-0 md:block' : 'opacity-100'
            }`}
          >
            {profile.handle}
            <svg viewBox="0 0 220 10" className="mt-0.5 h-2 w-full" preserveAspectRatio="none" aria-hidden>
              <path d="M2 6 C 40 2, 70 9, 110 5 S 180 2, 218 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </a>
          {signature && (
            <a
              href="#hero"
              onClick={e => { e.preventDefault(); scrollTop() }}
              aria-label={`${profile.name} — back to top`}
              className="pointer-events-auto whitespace-nowrap font-script text-[25px] leading-none md:hidden"
            >
              {profile.scriptName}
            </a>
          )}
        </div>

        {/* centre (md+): script signature floats dead-centre over the hero and footer */}
        {signature && (
          <div className="pointer-events-none absolute inset-x-0 top-1/2 hidden -translate-y-1/2 justify-center px-2 md:flex">
            <a
              href="#hero"
              onClick={e => { e.preventDefault(); scrollTop() }}
              className="pointer-events-auto flex items-center lg:gap-5"
              aria-label={`${profile.name} — back to top`}
            >
              <span className="hidden h-px w-8 bg-current opacity-30 lg:block lg:w-24" />
              <span
                className="whitespace-nowrap font-script text-[34px] leading-none sm:text-[40px] lg:text-[42px]"
                style={{ textShadow: dark ? '0 2px 0 rgba(90,8,0,.35)' : '0 1px 0 rgba(255,255,255,.5)' }}
              >
                {profile.scriptName}
              </span>
              <span className="hidden h-px w-8 bg-current opacity-30 lg:block lg:w-24" />
            </a>
          </div>
        )}

        {/* centre (md+): halftone section title sits in the flex flow so it can never collide
            with the handle or the pills at tablet widths */}
        {!signature && (
          <div className="pointer-events-none relative z-0 hidden min-w-0 flex-1 justify-center px-2 md:flex">
            <div className="max-w-full overflow-hidden">
              <AnimatePresence initial={false}>
                <motion.span
                  key={active.id}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className={`ht block whitespace-nowrap text-[17px] leading-none lg:text-[clamp(19px,2.35vw,36px)] ${dark ? 'ht-paper' : 'ht-ink'}`}
                >
                  {active.label}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* right: resume + menu pills */}
        <div ref={wrapRef} className="relative z-10 ml-auto flex shrink-0 items-center gap-2">
          <a
            href={profile.resume}
            download={profile.resumeFileName}
            className={pill(dark, true)}
            aria-label="Download Dheeraj Mahapatra's resume (PDF)"
          >
            <span aria-hidden className="text-[12px] leading-none">↓</span>
            <span>Resume</span>
          </a>

          <button
            ref={btnRef}
            type="button"
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
            aria-haspopup="true"
            aria-controls="site-menu"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            className={pill(dark)}
          >
            <span className="text-signal" aria-hidden>✦</span>
            <span>{profile.year}</span>
            <span className={`text-[10px] transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden>▾</span>
          </button>

          <AnimatePresence>
            {open && (
              <motion.nav
                key="menu"
                id="site-menu"
                aria-label="Site sections"
                initial={reduced ? false : { opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="no-scrollbar absolute right-0 top-full mt-3 max-h-[calc(100vh-6rem)] w-[292px] max-w-[calc(100vw-2rem)] origin-top-right overflow-y-auto rounded-2xl border border-ink/15 bg-cream p-2.5 text-ink shadow-card"
              >
                <p className="px-2 pb-1 pt-1 font-mono text-[10px] font-medium tracking-[.16em] text-ink/70">SECTIONS</p>
                {MENU_LINKS.map((s, i) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active.id === s.id ? 'true' : undefined}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition hover:translate-x-0.5 hover:bg-signal hover:text-paper ${
                      active.id === s.id ? 'bg-ink/[.06]' : ''
                    }`}
                  >
                    <span>{s.menu}</span>
                    <span className="font-mono text-[10px] tracking-[.12em] text-ink/60">{String(i + 1).padStart(2, '0')}</span>
                  </a>
                ))}

                <p className="px-2 pb-1 pt-3 font-mono text-[10px] font-medium tracking-[.16em] text-ink/70">HERO CHAPTERS</p>
                <div className="grid grid-cols-2 gap-1">
                  {chapters.map((c, i) => (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        window.dispatchEvent(new CustomEvent('hero-jump', { detail: i }))
                      }}
                      className="rounded-lg px-2 py-1.5 text-left font-mono text-[10.5px] transition hover:translate-x-0.5 hover:bg-ink hover:text-paper"
                    >
                      {String(i + 1).padStart(2, '0')} · {c.label}
                    </button>
                  ))}
                </div>

                <a
                  href={profile.resume}
                  download={profile.resumeFileName}
                  onClick={() => setOpen(false)}
                  className="mt-3 flex items-center justify-between rounded-xl border border-ink/15 bg-white px-3 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[.11em] transition hover:border-ink hover:bg-ink hover:text-paper"
                >
                  <span>Download résumé</span>
                  <span aria-hidden>PDF ↓</span>
                </a>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
