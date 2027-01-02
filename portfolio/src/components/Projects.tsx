import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { profile, projects, resumeOnlyProjects, type Project } from '../data/portfolioData'

/* ── shared bits ────────────────────────────────────────────── */
function Badges({ items, tone = 'paper' }: { items: string[]; tone?: 'paper' | 'ghost' }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map(s => (
        <li key={s}
          className={`rounded-full px-2.5 py-1 font-mono text-[10.5px] font-medium uppercase leading-none tracking-[.06em] ${
            tone === 'paper'
              ? 'border border-ink/20 bg-paper/90 text-ink/75'
              : 'border border-paper/30 bg-paper/10 text-paper/90'
          }`}>
          {s}
        </li>
      ))}
    </ul>
  )
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
      <path d="M12 1.8a10.2 10.2 0 0 0-3.23 19.88c.51.1.7-.22.7-.49v-1.9c-2.84.62-3.44-1.2-3.44-1.2-.46-1.18-1.13-1.5-1.13-1.5-.93-.63.07-.62.07-.62 1.03.07 1.57 1.05 1.57 1.05.91 1.56 2.39 1.11 2.97.85.1-.66.36-1.11.65-1.37-2.27-.26-4.65-1.13-4.65-5.03 0-1.11.4-2.02 1.05-2.73-.11-.26-.46-1.3.1-2.7 0 0 .86-.27 2.8 1.04a9.7 9.7 0 0 1 5.1 0c1.94-1.31 2.8-1.04 2.8-1.04.56 1.4.21 2.44.1 2.7.65.71 1.05 1.62 1.05 2.73 0 3.91-2.39 4.77-4.66 5.02.37.32.7.94.7 1.9v2.82c0 .27.18.6.7.49A10.2 10.2 0 0 0 12 1.8z" />
    </svg>
  )
}

function ProjectLinks({ p, size = 'sm' }: { p: Project; size?: 'sm' | 'lg' }) {
  const base = `inline-flex items-center justify-center gap-1.5 rounded-full font-mono font-semibold uppercase transition duration-300 hover:-translate-y-0.5 ${
    size === 'lg' ? 'px-4 py-2 text-[11px] tracking-[.13em]' : 'px-3.5 py-2 text-[10.5px] tracking-[.1em]'
  }`
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={p.href} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} source code on GitHub (opens in a new tab)`}
        className={`${base} bg-ink text-paper hover:bg-signal`}>
        <GithubIcon /> GitHub <span aria-hidden>↗</span>
      </a>
      {p.demo && (
        <a href={p.demo} target="_blank" rel="noopener noreferrer" aria-label={`Open the live ${p.title} demo (opens in a new tab)`}
          className={`${base} border border-signal/35 bg-signal/[.07] text-signal-deep hover:bg-signal-deep hover:text-paper`}>
          Live demo <span aria-hidden>↗</span>
        </a>
      )}
    </div>
  )
}

/* ── floating, parallaxing thumbnail ────────────────────────── */
interface Pos { x: number; y: number; w: number; r: number; depth: number }
const POS: Pos[] = [
  { x: 2.2, y: 7, w: 24, r: -6, depth: 1.15 },
  { x: 71.5, y: 5, w: 25.5, r: 5, depth: -1.0 },
  { x: 0.8, y: 54, w: 23, r: 3.5, depth: -0.8 },
  { x: 74.5, y: 50, w: 23, r: -3.5, depth: 0.95 },
  { x: 25.5, y: 72, w: 20.5, r: -4, depth: 0.7 },
  { x: 54.5, y: 74, w: 20.5, r: 4, depth: -0.65 },
]

function FloatingThumb({ p, i, progress, active, onSelect, reduced }: {
  p: Project; i: number; progress: MotionValue<number>; active: boolean; onSelect: () => void; reduced: boolean
}) {
  const pos = POS[i % POS.length]
  const y = useTransform(progress, [0, 1], [pos.depth * 54, pos.depth * -54])
  return (
    <motion.div className={`absolute ${active ? 'z-40' : 'z-20'}`}
      style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.w}%`, y }}>
      <motion.button type="button" onClick={onSelect} onMouseEnter={onSelect} onFocus={onSelect}
        aria-pressed={active} aria-label={`${p.title} — ${p.stack.join(', ')}. ${p.blurb} Show details and links.`}
        initial={reduced ? false : { opacity: 0, scale: 0.88, filter: 'blur(14px)', y: 26 }}
        whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)', y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.75, delay: 0.1 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
        whileHover={reduced ? undefined : { rotate: 0, scale: 1.08 }}
        whileFocus={reduced ? undefined : { rotate: 0, scale: 1.08 }}
        whileTap={reduced ? undefined : { scale: 0.97 }}
        className="group block w-full origin-center rounded-[14px] border-[5px] border-white bg-white text-left shadow-lift transition-shadow duration-300 hover:shadow-[0_28px_50px_-16px_rgba(40,10,0,.55)]"
        style={{ rotate: `${active ? 0 : pos.r}deg`, scale: active ? 1.04 : undefined }}>
        <span className="relative block overflow-hidden rounded-[9px] bg-paper-deep ring-1 ring-black/15">
          <span className="block aspect-[16/10] overflow-hidden">
            <img src={p.image} alt={p.imageAlt} width={960} height={600} loading="lazy" decoding="async" draggable={false}
              className={`block h-full w-full object-cover transition-transform duration-700 ${active ? 'scale-[1.03]' : 'scale-100 group-hover:scale-[1.06]'}`} />
          </span>
          <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/90 via-black/75 to-transparent px-3 pb-2.5 pt-8 text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
            <span className="block text-[12px] font-bold leading-tight">{p.title}</span>
            <span className="mt-1 block font-mono text-[10px] uppercase leading-snug tracking-[.06em] text-white/85">{p.stack.join(' · ')}</span>
          </span>
          <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[.08em] text-ink shadow-sm">
            {String(i + 1).padStart(2, '0')}
          </span>
          {p.demo && (
            <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-ink/85 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[.06em] text-paper backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7dffb0]" aria-hidden /> Live
            </span>
          )}
        </span>
      </motion.button>
    </motion.div>
  )
}

/* ── section ────────────────────────────────────────────────── */
export default function Projects() {
  const reduced = !!useReducedMotion()
  const [sel, setSel] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'end start'] })
  const cur = projects[sel]

  return (
    <section id="built" className="relative px-3 pb-10 pt-16 sm:px-7 sm:pb-16 sm:pt-24">
      <motion.div
        initial={reduced ? false : { y: 110, opacity: 0.35 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto max-w-[1240px] rounded-[28px] bg-cream px-4 pb-6 pt-5 text-ink shadow-card sm:rounded-[40px] sm:px-8 sm:pb-8 sm:pt-7">
        {/* top meta row */}
        <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[.15em] text-ink/65">
          <span className="inline-flex items-center gap-2"><span className="text-signal">✦</span> Selected work · public repos</span>
          <span>{String(projects.length).padStart(2, '0')} projects</span>
        </div>

        {/* desktop stage: centered title + floating real screenshots */}
        <div ref={stage} className="relative hidden h-[680px] md:block xl:h-[730px]">
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-30 w-[54%] -translate-x-1/2 -translate-y-[54%] text-center">
            <motion.h2
              initial={reduced ? false : { opacity: 0, y: 30, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-[clamp(64px,8.6vw,128px)] font-black leading-[.88] tracking-[-.055em] text-ink">
              Things I&rsquo;ve<br />Built.
            </motion.h2>
            <motion.p
              initial={reduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mt-5 max-w-[280px] text-[14.5px] leading-relaxed text-ink/70 lg:max-w-[360px] lg:text-[15.5px]">
              Real screenshots from things I&rsquo;ve shipped — hover or click a card to inspect it.
            </motion.p>
          </div>
          {projects.map((p, i) => (
            <FloatingThumb key={p.title} p={p} i={i} progress={scrollYProgress} active={sel === i}
              onSelect={() => setSel(i)} reduced={reduced} />
          ))}
          <p className="absolute bottom-0 left-0 font-mono text-[11px] uppercase tracking-[.15em] text-ink/60">Hover or click a screenshot · details below</p>
        </div>

        {/* mobile: stacked list with real thumbnails, badges and links */}
        <div className="mt-6 md:hidden">
          <h2 className="text-center text-[clamp(52px,15vw,84px)] font-black leading-[.9] tracking-[-.055em] text-ink">Things I&rsquo;ve<br />Built.</h2>
          <p className="mx-auto mt-3 max-w-[330px] text-center text-[14.5px] leading-relaxed text-ink/70">
            Real screenshots from projects I&rsquo;ve shipped — tap through for code and live demos.
          </p>
          <div className="mt-6 space-y-4">
            {projects.map((p, i) => (
              <motion.article key={p.title}
                initial={reduced ? false : { opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.6, delay: (i % 3) * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-ink/10 bg-white p-2.5 shadow-sm">
                <div className="relative overflow-hidden rounded-xl bg-paper-deep ring-1 ring-black/10">
                  <div className="aspect-[16/10] overflow-hidden">
                    <img src={p.image} alt={p.imageAlt} width={960} height={600} loading="eager" decoding="async" draggable={false}
                      className="block h-full w-full object-cover" />
                  </div>
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[.08em] text-ink shadow-sm">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {p.demo && (
                    <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-ink/85 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[.06em] text-paper backdrop-blur-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#7dffb0]" aria-hidden /> Live demo
                    </span>
                  )}
                </div>
                <div className="px-1.5 pb-1.5 pt-3.5">
                  <h3 className="text-[17px] font-bold leading-tight tracking-[-.01em]">{p.title}</h3>
                  <div className="mt-2"><Badges items={p.stack} /></div>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-ink/80">{p.blurb}</p>
                  <div className="mt-3.5"><ProjectLinks p={p} /></div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* detail strip (desktop) — always shows one project with badges + GitHub + optional demo */}
        <div className="mt-5 hidden rounded-2xl border border-ink/10 bg-white px-5 py-4 md:block">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={cur.title}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -10, transition: { duration: 0.14 } }}
              transition={{ duration: 0.26, ease: 'easeOut' }}>
              <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
                <div className="flex min-w-0 flex-1 basis-[420px] items-start gap-4">
                  <span className="mt-0.5 inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-signal px-3.5 font-mono text-[11px] font-semibold tracking-[.04em] text-paper">
                    {String(sel + 1).padStart(2, '0')}&nbsp;/&nbsp;{String(projects.length).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[19px] font-bold leading-tight tracking-[-.015em]">{cur.title}</h3>
                    <p className="mt-1 max-w-[62ch] text-[14px] leading-relaxed text-ink/80">{cur.blurb}</p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-start gap-2.5 sm:items-end">
                  <ProjectLinks p={cur} size="lg" />
                  <span className="font-mono text-[11px] uppercase tracking-[.1em] text-ink/60">
                    {cur.demo ? 'Code on GitHub · live demo online' : 'Code on GitHub · no public demo'}
                  </span>
                </div>
              </div>
              <div className="mt-3 border-t border-dashed border-ink/10 pt-3">
                <Badges items={cur.stack} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* resume-only projects: honest, no fake repo links */}
        <div className="mt-6 rounded-2xl border border-ink/10 bg-paper/70 px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-ink/65">
              <span className="text-signal-deep">✦</span> Also on the resume · code shared on request
            </p>
            <a href={profile.resume} download={profile.resumeFileName}
              className="font-mono text-[11px] font-semibold uppercase tracking-[.1em] text-signal-deep underline decoration-signal/45 underline-offset-4 transition hover:decoration-signal-deep">
              Read the resume (PDF) ↓
            </a>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {resumeOnlyProjects.map(p => (
              <div key={p.title} className="rounded-xl border border-ink/10 bg-white/70 px-3.5 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <h3 className="text-[14.5px] font-bold tracking-[-.01em]">{p.title}</h3>
                  <span className="font-mono text-[10px] uppercase tracking-[.08em] text-ink/60">{p.stack}</span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink/80">{p.blurb}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex justify-center">
          <a href={profile.github} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white px-5 py-2.5 font-mono text-[11px] font-semibold tracking-[.13em] text-ink transition hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-paper">
            <GithubIcon /> More on GitHub <span aria-hidden>↗</span>
          </a>
        </div>
      </motion.div>
    </section>
  )
}
