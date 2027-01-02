import { profile } from '../data/portfolioData'

const explore: [string, string][] = [
  ['About', 'about'], ['The Journey', 'timeline'], ['Things I’ve Built', 'built'], ['Experience', 'experience'], ['Technical Skills', 'skills'],
]
const more: [string, string][] = [
  ['Reading Queue', 'reading'], ['My Soundtrack', 'soundtrack'], ['Ten Chapters', 'journal'], ['Certifications & Awards', 'certifications'], ['Get in touch', 'contact'],
]

function IcoGitHub() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
      <path d="M12 1.8a10.2 10.2 0 0 0-3.23 19.88c.51.1.7-.22.7-.49v-1.9c-2.84.62-3.44-1.2-3.44-1.2-.46-1.18-1.13-1.5-1.13-1.5-.93-.63.07-.62.07-.62 1.03.07 1.57 1.05 1.57 1.05.91 1.56 2.39 1.11 2.97.85.1-.66.36-1.11.65-1.37-2.27-.26-4.65-1.13-4.65-5.03 0-1.11.4-2.02 1.05-2.73-.11-.26-.46-1.3.1-2.7 0 0 .86-.27 2.8 1.04a9.7 9.7 0 0 1 5.1 0c1.94-1.31 2.8-1.04 2.8-1.04.56 1.4.21 2.44.1 2.7.65.71 1.05 1.62 1.05 2.73 0 3.91-2.39 4.77-4.66 5.02.37.32.7.94.7 1.9v2.82c0 .27.18.6.7.49A10.2 10.2 0 0 0 12 1.8z" />
    </svg>
  )
}
function IcoLinkedIn() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.4h4V21H3zM9.3 9.4h3.84v1.6h.05c.53-.96 1.83-1.97 3.77-1.97 4.03 0 4.77 2.52 4.77 5.8V21h-4v-5.34c0-1.27-.03-2.9-1.86-2.9-1.86 0-2.15 1.38-2.15 2.8V21h-4z" />
    </svg>
  )
}
function IcoMail() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="5.2" width="18" height="13.6" rx="3.2" />
      <path d="M4 7.4l7.1 5.2a1.5 1.5 0 0 0 1.8 0L20 7.4" />
    </svg>
  )
}

export default function Footer() {
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const toTop = () => window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' })

  const chip = 'inline-flex items-center gap-2 rounded-full border border-paper/35 px-4 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[.11em] text-paper transition duration-300 hover:-translate-y-0.5 hover:border-paper hover:bg-paper hover:text-ink'

  return (
    <footer id="footer" className="on-red relative overflow-hidden bg-[#101010] text-paper">
      {/* top red seam */}
      <div className="h-[3px] w-full bg-gradient-to-r from-signal via-[#ffb347] to-signal" aria-hidden />
      <span aria-hidden className="pointer-events-none absolute -right-20 -top-16 h-72 w-72 rounded-full opacity-40"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(232,52,28,.8) 0 28%, transparent 31%)', backgroundSize: '10px 10px' }} />
      <span aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 select-none font-serif text-[300px] italic leading-none text-paper/[.035]">D</span>

      <div className="relative mx-auto max-w-[1240px] px-5 pb-8 pt-14 sm:px-8 sm:pt-20">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_.62fr_.78fr_.95fr] lg:gap-8">
          {/* brand */}
          <div>
            <p className="font-hand text-[26px] font-semibold leading-none text-signal">thanks for scrolling</p>
            <button type="button" onClick={toTop}
              className="mt-2 block text-left font-script text-[54px] leading-[.9] text-paper transition hover:text-signal sm:text-[68px]"
              aria-label={`${profile.name} — back to top`}>
              {profile.scriptName}
            </button>
            <p className="mt-4 max-w-[40ch] text-[14.5px] leading-relaxed text-paper/80">
              {profile.role} — building ML, BI and the occasional very useful bot from Jamshedpur, India.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className={chip} aria-label="GitHub profile (opens in a new tab)">
                <IcoGitHub /> GitHub <span aria-hidden>↗</span>
              </a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={chip} aria-label="LinkedIn profile (opens in a new tab)">
                <IcoLinkedIn /> LinkedIn <span aria-hidden>↗</span>
              </a>
              <a href={`mailto:${profile.email}`} className={chip}>
                <IcoMail /> Email
              </a>
              <a href={profile.resume} download={profile.resumeFileName} className={chip}>
                Résumé <span aria-hidden>↓</span>
              </a>
            </div>
          </div>

          {/* explore */}
          <nav aria-label="Footer: explore">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[.16em] text-paper/75">Explore</p>
            <ul className="mt-4 space-y-2.5">
              {explore.map(([label, id]) => (
                <li key={id}>
                  <a href={`#${id}`} className="group inline-flex items-center gap-2 text-[14.5px] font-medium text-paper/90 transition hover:text-paper">
                    <span aria-hidden className="h-px w-3 bg-signal transition-all duration-300 group-hover:w-5" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* more */}
          <nav aria-label="Footer: more sections">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[.16em] text-paper/75">More</p>
            <ul className="mt-4 space-y-2.5">
              {more.map(([label, id]) => (
                <li key={id}>
                  <a href={`#${id}`} className="group inline-flex items-center gap-2 text-[14.5px] font-medium text-paper/90 transition hover:text-paper">
                    <span aria-hidden className="h-px w-3 bg-signal transition-all duration-300 group-hover:w-5" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* contact */}
          <div>
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[.16em] text-paper/75">Get in touch</p>
            <ul className="mt-4 space-y-2.5 text-[14.5px]">
              <li>
                <a href={`mailto:${profile.email}`} className="break-all font-medium text-paper/95 underline decoration-paper/40 underline-offset-4 transition hover:decoration-paper">
                  {profile.email}
                </a>
              </li>
              <li>
                <a href={profile.phoneHref} className="font-medium text-paper/95 underline decoration-paper/40 underline-offset-4 transition hover:decoration-paper">
                  {profile.phone}
                </a>
              </li>
              <li className="text-paper/80">{profile.location}</li>
            </ul>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-paper/30 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[.11em] text-paper/85">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7dffb0]" aria-hidden /> Open to DS internships · {profile.year}
            </p>
          </div>
        </div>

        {/* bottom bar */}
        <div className="mt-12 flex flex-col-reverse items-start justify-between gap-4 border-t border-paper/15 pt-5 sm:flex-row sm:items-center">
          <p className="font-mono text-[10.5px] uppercase leading-relaxed tracking-[.12em] text-paper/70">
            © {profile.year} {profile.name} · built by hand with React, Vite &amp; Tailwind
          </p>
          <button type="button" onClick={toTop}
            className="inline-flex items-center gap-2 rounded-full border border-paper/35 px-4 py-2 font-mono text-[10.5px] font-medium uppercase tracking-[.13em] text-paper transition hover:-translate-y-0.5 hover:bg-paper hover:text-ink">
            Back to top <span aria-hidden>↑</span>
          </button>
        </div>
      </div>
    </footer>
  )
}
