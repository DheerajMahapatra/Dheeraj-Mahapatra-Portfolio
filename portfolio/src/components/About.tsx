import { motion, useReducedMotion } from 'framer-motion'
import { about, profile } from '../data/portfolioData'

export default function About() {
  const reduced = !!useReducedMotion()
  const reveal = (delay = 0) => ({
    initial: reduced ? false : { opacity: 0, y: 26 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] as const },
  })

  return (
    <section id="about" aria-label={`About ${profile.name}`}
      className="paper-surface relative overflow-hidden px-4 pb-24 pt-14 text-ink sm:px-8 sm:pb-28 sm:pt-20 lg:pb-32">
      {/* halftone accents */}
      <div aria-hidden className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full opacity-70"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(232,52,28,.3) 0 28%, transparent 30%)', backgroundSize: '9px 9px' }} />
      <div aria-hidden className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-signal/10 blur-3xl" />

      <div className="relative mx-auto max-w-[1180px]">
        {/* header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <motion.p {...reveal()} className="font-hand text-[28px] font-semibold leading-none text-signal sm:text-[34px]">
              {about.kicker}
            </motion.p>
            <motion.h2 {...reveal(0.06)} className="ht ht-ink mt-2 whitespace-nowrap text-[clamp(46px,7vw,100px)]">
              {about.title}
            </motion.h2>
          </div>
          <motion.span {...reveal(0.12)}
            className="mb-2 inline-flex items-center gap-2 rounded-full border border-ink/20 bg-cream/80 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[.14em] text-ink/75">
            <span className="text-signal" aria-hidden>✦</span> {profile.location}
          </motion.span>
        </div>

        <div className="mt-8 grid items-start gap-12 sm:mt-10 lg:grid-cols-[minmax(0,350px)_minmax(0,1fr)] lg:gap-14 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:gap-20">
          {/* portrait print */}
          <motion.figure
            initial={reduced ? false : { opacity: 0, y: 44, rotate: -3.5, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-auto w-full max-w-[300px] sm:max-w-[340px] lg:mx-0 lg:max-w-none">
            <div aria-hidden className="absolute -inset-1.5 rotate-[3deg] rounded-[22px] bg-signal shadow-[10px_12px_0_rgba(20,20,20,.16)]" />
            <div className="relative -rotate-[1.4deg] rounded-[18px] border border-ink/10 bg-cream p-2.5 pb-11 shadow-lift sm:p-3 sm:pb-12">
              <div className="overflow-hidden rounded-[11px] bg-paper-deep">
                <img src={about.photo} alt={about.photoAlt} width={768} height={1309} loading="lazy" decoding="async"
                  className="block h-auto w-full" />
              </div>
              <figcaption className="absolute inset-x-4 bottom-2.5 flex items-end justify-between gap-3">
                <span className="font-hand text-[22px] font-semibold leading-none text-ink/75 sm:text-[25px]">{about.caption}</span>
                <span className="font-mono text-[10px] font-medium uppercase tracking-[.14em] text-ink/60">{profile.year}</span>
              </figcaption>
            </div>
            {/* washi tape */}
            <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 rounded-[2px] border border-black/5 bg-[#f1e3be]/85 shadow-sm" />
            {/* status badge */}
            <div className="absolute -bottom-5 right-0 flex items-center gap-2 whitespace-nowrap rounded-full border border-ink/15 bg-ink px-3.5 py-2 font-mono text-[10px] uppercase tracking-[.13em] text-paper shadow-lift sm:right-2 sm:text-[11px]">
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className={`absolute inline-flex h-full w-full rounded-full bg-signal opacity-70 ${reduced ? '' : 'animate-ping'}`} />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
              </span>
              {about.status}
            </div>
          </motion.figure>

          {/* bio */}
          <div className="min-w-0">
            <motion.div {...reveal(0.08)}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-signal-deep px-3 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[.14em] text-paper">Hello!</span>
                <span className="font-mono text-[11px] uppercase tracking-[.14em] text-ink/65">Final year · AI &amp; Data Science</span>
              </div>
              <p className="mt-5 font-serif text-[clamp(23px,2.5vw,34px)] italic leading-[1.22] text-ink">
                {about.lead}
              </p>
              <div className="mt-5 space-y-4 text-[clamp(15px,1.3vw,17px)] leading-[1.72] text-ink/85">
                {about.paragraphs.map((para, i) => <p key={i}>{para}</p>)}
              </div>
            </motion.div>

            {/* toolkit */}
            <motion.div {...reveal(0.14)} className="mt-7">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[.16em] text-ink/60">Hands-on toolkit</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {about.skills.map((s, i) => (
                  <motion.li key={s}
                    initial={reduced ? false : { opacity: 0, y: 12, scale: 0.92 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.4, delay: 0.12 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-cream/80 px-3 py-1.5 font-mono text-[11px] font-medium tracking-[.06em] text-ink/85 shadow-[2px_2px_0_rgba(20,20,20,.08)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden /> {s}
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* quick facts */}
            <motion.dl {...reveal(0.2)}
              className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-ink/15 bg-ink/10 grid-cols-2 xl:grid-cols-4">
              {about.facts.map(f => (
                <div key={f.label} className="bg-cream/85 px-4 py-3.5">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[.14em] text-ink/60">{f.label}</dt>
                  <dd className="mt-1 text-[14.5px] font-bold leading-snug tracking-[-.01em] text-ink">{f.value}</dd>
                </div>
              ))}
            </motion.dl>

            {/* actions */}
            <motion.div {...reveal(0.26)} className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#contact"
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[.13em] text-paper transition hover:-translate-y-0.5 hover:bg-signal">
                Let&rsquo;s work together
                <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
              </a>
              <a href="#timeline"
                className="inline-flex items-center gap-2 rounded-full border border-ink/25 px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[.13em] text-ink transition hover:-translate-y-0.5 hover:border-ink hover:bg-cream">
                See the journey
              </a>
              <a href={profile.resume} download={profile.resumeFileName}
                className="inline-flex items-center gap-2 rounded-full border border-ink/25 px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[.13em] text-ink transition hover:-translate-y-0.5 hover:border-ink hover:bg-cream">
                Résumé (PDF) <span aria-hidden>↓</span>
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
