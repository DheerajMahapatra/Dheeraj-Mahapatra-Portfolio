import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { profile } from '../data/portfolioData'
import ContactForm from './ContactForm'

/* ── icons ──────────────────────────────────────────────────── */
const IcoResume = () => (
  <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 3.5v11.5m0 0l-4.2-4.2M12 15l4.2-4.2M4.5 19.5h15" />
  </svg>
)
const IcoLinkedIn = () => (
  <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="currentColor" aria-hidden>
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.4h4V21H3zM9.3 9.4h3.84v1.6h.05c.53-.96 1.83-1.97 3.77-1.97 4.03 0 4.77 2.52 4.77 5.8V21h-4v-5.34c0-1.27-.03-2.9-1.86-2.9-1.86 0-2.15 1.38-2.15 2.8V21h-4z" />
  </svg>
)
const IcoGitHub = () => (
  <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="currentColor" aria-hidden>
    <path d="M12 1.8a10.2 10.2 0 0 0-3.23 19.88c.51.1.7-.22.7-.49v-1.9c-2.84.62-3.44-1.2-3.44-1.2-.46-1.18-1.13-1.5-1.13-1.5-.93-.63.07-.62.07-.62 1.03.07 1.57 1.05 1.57 1.05.91 1.56 2.39 1.11 2.97.85.1-.66.36-1.11.65-1.37-2.27-.26-4.65-1.13-4.65-5.03 0-1.11.4-2.02 1.05-2.73-.11-.26-.46-1.3.1-2.7 0 0 .86-.27 2.8 1.04a9.7 9.7 0 0 1 5.1 0c1.94-1.31 2.8-1.04 2.8-1.04.56 1.4.21 2.44.1 2.7.65.71 1.05 1.62 1.05 2.73 0 3.91-2.39 4.77-4.66 5.02.37.32.7.94.7 1.9v2.82c0 .27.18.6.7.49A10.2 10.2 0 0 0 12 1.8z" />
  </svg>
)
const IcoMail = () => (
  <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5.2" width="18" height="13.6" rx="3.2" />
    <path d="M4 7.4l7.1 5.2a1.5 1.5 0 0 0 1.8 0L20 7.4" />
  </svg>
)
/* ── social button ──────────────────────────────────────────── */
function Social({ label, href, children, download }: { label: string; href: string; children: ReactNode; download?: boolean }) {
  const cls = 'group relative grid h-[52px] w-[52px] place-items-center rounded-full bg-ink text-paper shadow-[0_10px_18px_-8px_rgba(40,5,0,.65),inset_0_-2px_0_rgba(255,255,255,.08)] transition duration-300 hover:-translate-y-1 hover:bg-paper hover:text-signal focus-visible:-translate-y-1'
  const external = download ? { download: profile.resumeFileName } : { target: '_blank', rel: 'noopener noreferrer' }
  return (
    <a href={href} aria-label={label} title={label} className={cls} {...external}>
      {children}
      <span className="sr-only">{label}</span>
    </a>
  )
}

/* ── the handheld ───────────────────────────────────────────── */
function RowLabel({ children }: { children: ReactNode }) {
  return <span className="block font-mono text-[10px] font-semibold uppercase leading-none tracking-[.13em] text-[#ffa48f]">{children}</span>
}

function Screen({ plugged, booted, copied, onCopy }: { plugged: boolean; booted: boolean; copied: boolean; onCopy: () => void }) {
  const shell = 'relative h-[292px] w-full overflow-hidden rounded-[26px] border-[3px] border-[#141414] shadow-[inset_0_2px_0_rgba(255,255,255,.25),0_2px_0_rgba(255,255,255,.18)] sm:h-[308px]'
  if (!plugged || !booted) {
    /* grey glossy idle / boot screen */
    return (
      <div className={`${shell} ${plugged ? 'bg-[#0d1310]' : 'bg-[linear-gradient(150deg,#dedad1_0%,#b8b3a9_38%,#8e897f_72%,#aba69c_100%)]'}`}>
        {plugged ? (
          <div className="flex h-full w-full flex-col justify-center px-5 font-mono text-[10.5px] leading-relaxed tracking-[.09em] text-[#8ff0b8]">
            <p className="text-[#4fe08e]">● LINK ESTABLISHED</p>
            <p className="mt-1 text-[#8ff0b8]/85">&gt; mounting contact card…</p>
            <p className="text-[#8ff0b8]/85">&gt; verifying handshake…</p>
            <div className="mt-3 h-[5px] w-full overflow-hidden rounded-full bg-[#16301f]">
              <span className="block h-full w-full origin-left rounded-full bg-[#4fe08e]" style={{ animation: 'boot-bar .9s ease-in-out both' }} />
            </div>
            <p className="mt-1.5 text-right text-[#8ff0b8]/75">booting</p>
          </div>
        ) : (
          <>
            <div className="absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,.62)_0%,rgba(255,255,255,.1)_30%,transparent_46%,rgba(255,255,255,.18)_72%,transparent_78%)]" />
            <div className="absolute -left-8 -top-10 h-28 w-28 rounded-full bg-white/30 blur-xl" />
            <div className="relative flex h-full flex-col items-center justify-center gap-2 text-[#4d4942]">
              <svg viewBox="0 0 24 24" className="h-8 w-8 opacity-50" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                <rect x="6.5" y="6.5" width="11" height="11" rx="3" /><path d="M9 2.5v4M15 2.5v4M9 17.5v4M15 17.5v4M2.5 9h4M2.5 15h4M17.5 9h4M17.5 15h4" />
              </svg>
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[.22em]">No signal</p>
              <p className="font-mono text-[9.5px] uppercase tracking-[.14em] opacity-80">plug in the cable below</p>
            </div>
            <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5 font-mono text-[8.5px] font-medium uppercase tracking-[.14em] text-[#4d4942]/80">
              <span className="inline-block h-1.5 w-3.5 rounded-[2px] border border-current"><span className="block h-full w-1/2 bg-current" /></span>
              pocket contact deck · v26
            </div>
          </>
        )}
      </div>
    )
  }

  /* online screen */
  return (
    <div className={`${shell} bg-[#070b09]`}>
      <div className="screen-scan pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_0%,rgba(79,224,142,.16),transparent_65%)]" />
      <div className="pointer-events-none absolute -left-10 top-0 h-32 w-24 rotate-[24deg] bg-white/[.07] blur-[2px]" />
      <div className="relative flex h-full flex-col px-4 pb-3 pt-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[.13em] text-[#4fe08e]">
            <span className="inline-block h-[7px] w-[7px] rounded-full bg-[#4fe08e] shadow-[0_0_8px_2px_rgba(79,224,142,.7)]" style={{ animation: 'pulse-dot 1.8s ease-in-out infinite' }} />
            ONLINE
          </span>
          <span className="font-mono text-[9px] font-medium tracking-[.13em] text-[#8ff0b8]/85">CONTACT · {profile.year}</span>
        </div>

        <p className="mt-2 font-hand text-[39px] font-semibold leading-[.95] text-[#f6f1e7]">{profile.scriptName}</p>
        <p className="mt-1 font-mono text-[9px] font-medium uppercase tracking-[.1em] text-[#8ff0b8]/80">{profile.handle} · {profile.location.split(',')[0]}</p>

        <div className="mt-auto space-y-2">
          <button type="button" onClick={onCopy} title={`Copy ${profile.email}`}
            className="block w-full rounded-[10px] border border-[#E8341C] bg-[#E8341C]/10 px-3 py-2 text-left transition hover:bg-[#E8341C]/25 active:scale-[.985]">
            <RowLabel>{copied ? 'COPIED TO CLIPBOARD ✓' : 'MAIL · TAP TO COPY'}</RowLabel>
            <span className="mt-1 block break-all font-mono text-[10.5px] font-medium leading-tight tracking-[-.01em] text-[#f6f1e7]">{profile.email}</span>
          </button>
          <a href={profile.phoneHref} title={`Call ${profile.phone}`}
            className="block w-full rounded-[10px] border border-[#E8341C] bg-[#E8341C]/10 px-3 py-2 transition hover:bg-[#E8341C]/25 active:scale-[.985]">
            <RowLabel>PHONE NUMBER · TAP TO CALL</RowLabel>
            <span className="mt-1 block font-mono text-[10.5px] font-medium tracking-[-.01em] text-[#f6f1e7]">{profile.phone}</span>
          </a>
        </div>
      </div>
    </div>
  )
}

/* ── section ────────────────────────────────────────────────── */
export default function ContactDock() {
  const reduced = !!useReducedMotion()
  const [plugged, setPlugged] = useState(false)
  const [booted, setBooted] = useState(false)
  const [copied, setCopied] = useState(false)
  const bootTimer = useRef<number | null>(null)
  const copyTimer = useRef<number | null>(null)

  useEffect(() => () => {
    if (bootTimer.current) window.clearTimeout(bootTimer.current)
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
  }, [])

  const togglePlug = () => {
    if (plugged) {
      if (bootTimer.current) window.clearTimeout(bootTimer.current)
      setPlugged(false)
      setBooted(false)
      return
    }
    setPlugged(true)
    if (reduced) { setBooted(true); return }
    bootTimer.current = window.setTimeout(() => { setBooted(true); bootTimer.current = null }, 980)
  }

  const copyMail = async () => {
    let ok = false
    try {
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(profile.email); ok = true }
    } catch { ok = false }
    if (!ok) {
      try {
        const ta = document.createElement('textarea')
        ta.value = profile.email; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove()
      } catch { /* clipboard unavailable — the address is visible on screen */ }
    }
    setCopied(true)
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => { setCopied(false); copyTimer.current = null }, 2000)
  }

  return (
    <section id="contact" className="relative overflow-hidden px-4 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-14">
      {/* backdrop doodles */}
      <span className="pointer-events-none absolute -left-10 top-16 select-none font-hand text-[220px] leading-none text-[#b31f0a]/30 sm:text-[300px]" aria-hidden>✳</span>
      <span className="pointer-events-none absolute -right-6 bottom-10 select-none font-serif text-[200px] italic leading-none text-paper/[.07] sm:text-[300px]" aria-hidden>D</span>
      <svg viewBox="0 0 300 60" className="pointer-events-none absolute right-[6%] top-[16%] hidden h-12 w-56 text-paper/30 lg:block" fill="none" aria-hidden>
        <path d="M6 40 C 60 6, 110 58, 160 24 S 250 10, 294 30" stroke="currentColor" strokeWidth="2.5" strokeDasharray="7 9" strokeLinecap="round" />
        <path d="M282 20 l14 10 l-15 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      <div className="relative mx-auto max-w-[1180px]">
        {/* heading */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[.18em] text-paper/90">
              <span className="text-paper">✦</span> One more thing
            </p>
            <h2 className="mt-1 font-hand text-[clamp(74px,11.5vw,168px)] font-bold leading-[.82] tracking-[-.01em] text-paper drop-shadow-[0_6px_0_rgba(110,12,0,.35)]">
              Get in touch
            </h2>
          </div>
          <p className="max-w-[320px] pb-2 font-mono text-[11px] uppercase leading-relaxed tracking-[.13em] text-paper/90 sm:text-right">
            Plug in the little orange deck,<br />
            <span className="text-paper/75">tap a button or drop a note below — same inbox.</span>
          </p>
        </motion.div>

        {/* main grid */}
        <div className="mt-8 grid items-start gap-12 sm:mt-10 lg:grid-cols-[1.02fr_1fr] lg:gap-12">
          {/* handheld */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 54, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.95, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-auto flex w-full max-w-[560px] flex-col items-center">
            {/* glow */}
            <div className={`pointer-events-none absolute left-1/2 top-[44%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff9a5c]/25 blur-3xl ${reduced ? '' : 'dock-glow'}`} aria-hidden />

            {/* sparkles */}
            {[
              { c: 'left-[8%] top-[10%] text-[26px]', d: '0s' },
              { c: 'right-[10%] top-[16%] text-[19px]', d: '.7s' },
              { c: 'left-[13%] bottom-[30%] text-[16px]', d: '1.4s' },
              { c: 'right-[7%] bottom-[34%] text-[28px]', d: '.35s' },
              { c: 'left-[24%] top-[40%] text-[12px]', d: '1.9s' },
            ].map((s, i) => (
              <span key={i} className={`twinkle pointer-events-none absolute z-20 select-none leading-none text-paper drop-shadow-[0_2px_0_rgba(110,12,0,.4)] ${s.c}`}
                style={{ animationDelay: reduced ? undefined : s.d }} aria-hidden>✦</span>
            ))}

            <div className="group relative">
              <div className={reduced ? '' : 'dock-float'}>
                <div className="relative" style={{ perspective: '1300px' }}>
                  <div className="relative w-[268px] transition-transform duration-700 sm:w-[300px]"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: plugged ? 'rotateX(7deg) rotateY(-13deg) rotateZ(-2deg)' : 'rotateX(10deg) rotateY(-20deg) rotateZ(-5deg)',
                    transition: reduced ? 'none' : 'transform .8s cubic-bezier(.2,.9,.25,1)',
                  }}>

                  {/* drop shadow */}
                  <div className="absolute -bottom-8 left-[12%] right-[10%] h-10 rounded-[50%] bg-[#4a0800]/55 blur-xl" aria-hidden />

                  {/* side switches (right edge) */}
                  <div className="absolute -right-[7px] top-[88px] h-[46px] w-[9px] rounded-r-[5px] border-2 border-l-0 border-[#5c1407] bg-gradient-to-b from-[#ffb07a] to-[#d13d16]" aria-hidden />
                  <div className="absolute -right-[6px] top-[150px] h-[30px] w-[8px] rounded-r-[5px] border-2 border-l-0 border-[#5c1407] bg-gradient-to-b from-[#ff8d56] to-[#b62a0c]" aria-hidden />
                  {/* side switch (left edge) */}
                  <div className="absolute -left-[6px] top-[112px] h-[38px] w-[8px] rounded-l-[5px] border-2 border-r-0 border-[#5c1407] bg-gradient-to-b from-[#ff9d64] to-[#c0320f]" aria-hidden />

                  {/* body */}
                  <div className="relative rounded-[46px] border-[3px] border-[#4f1006] p-[11px] shadow-[0_34px_50px_-20px_rgba(50,6,0,.75),inset_0_3px_0_rgba(255,255,255,.45),inset_0_-6px_0_rgba(80,10,0,.35)]"
                    style={{ background: 'linear-gradient(148deg,#ffb27c 0%,#ff7a45 17%,#f24f23 46%,#dc3315 72%,#a91f08 100%)' }}>
                    {/* glossy body highlights */}
                    <div className="pointer-events-none absolute inset-x-5 top-2 h-[38px] rounded-[40px] bg-gradient-to-b from-white/45 to-transparent blur-[1px]" aria-hidden />
                    <div className="pointer-events-none absolute bottom-5 left-[6px] top-24 w-[6px] rounded-full bg-gradient-to-b from-white/35 via-white/5 to-transparent" aria-hidden />
                    <div className="pointer-events-none absolute inset-0 rounded-[43px] ring-1 ring-inset ring-white/20" aria-hidden />

                    {/* screen bezel */}
                    <div className="relative rounded-[30px] bg-[#2b0803]/55 p-[5px] shadow-[inset_0_2px_4px_rgba(0,0,0,.5)]">
                      <Screen plugged={plugged} booted={booted} copied={copied} onCopy={copyMail} />
                    </div>

                    {/* controls */}
                    <div className="relative mt-3 flex items-center justify-between gap-2 px-2 pb-1">
                      {/* speaker grille */}
                      <div className="grid grid-cols-4 gap-[5px] pl-1 pt-2" aria-hidden>
                        {Array.from({ length: 20 }, (_, i) => (
                          <span key={i} className="block h-[3px] w-[11px] rounded-full bg-[#5c1205] shadow-[inset_0_1px_1px_rgba(0,0,0,.6),0_1px_0_rgba(255,255,255,.22)]" />
                        ))}
                      </div>

                      {/* smiley button */}
                      <button type="button" onClick={togglePlug} aria-label={plugged ? 'Unplug cable' : 'Plug in cable'}
                        className="group relative grid h-[50px] w-[50px] shrink-0 place-items-center rounded-full border-2 border-[#5c1407] bg-[radial-gradient(circle_at_35%_28%,#ffe08a,#f6b53c_55%,#c97a12)] shadow-[0_6px_0_#7e2a0c,inset_0_2px_0_rgba(255,255,255,.55)] transition active:translate-y-[3px] active:shadow-[0_3px_0_#7e2a0c]">
                        <svg viewBox="0 0 40 40" className="h-8 w-8 text-[#4f1006]" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
                          <circle cx="14.5" cy="16" r="1.6" fill="currentColor" stroke="none" />
                          <circle cx="25.5" cy="16" r="1.6" fill="currentColor" stroke="none" />
                          <path d="M12.5 23.5c2 4.4 5 6.3 7.5 6.3s5.5-1.9 7.5-6.3" />
                        </svg>
                      </button>

                      {/* rotary dial */}
                      <div className="relative h-[76px] w-[76px] shrink-0" aria-hidden>
                        <div className="absolute inset-0 rounded-full border-2 border-[#4f1006] shadow-[0_8px_12px_-4px_rgba(40,5,0,.65),inset_0_2px_0_rgba(255,255,255,.35)]"
                          style={{ background: 'conic-gradient(from 0deg,#8a8a8a,#f4f4f4 8%,#9c9c9c 16%,#efefef 25%,#8f8f8f 33%,#f7f7f7 42%,#909090 50%,#ededed 58%,#878787 66%,#f5f5f5 75%,#929292 83%,#f0f0f0 92%,#8a8a8a)' }}>
                          <div className="absolute inset-[9px] rounded-full border-2 border-[#3d0802] bg-[radial-gradient(circle_at_36%_30%,#ffb27c,#ee4e22_48%,#a21c07)] shadow-[inset_0_2px_4px_rgba(0,0,0,.45)] transition-transform duration-700"
                            style={{ transform: `rotate(${plugged ? 128 : 0}deg)`, transition: reduced ? 'none' : undefined }}>
                            <span className="absolute left-1/2 top-[5px] h-[13px] w-[4px] -translate-x-1/2 rounded-full bg-[#fbf4e6] shadow-[0_1px_1px_rgba(0,0,0,.35)]" />
                            <span className="absolute inset-[19px] rounded-full bg-[radial-gradient(circle_at_38%_32%,#ffd0a8,#f06a38_60%,#c2360f)] shadow-[0_2px_3px_rgba(0,0,0,.35),inset_0_1px_0_rgba(255,255,255,.5)]" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* USB-C port */}
                    <div className="mt-1 flex justify-center pb-[5px]">
                      <span className={`relative z-10 block h-[9px] w-[42px] rounded-full border border-[#3d0802] shadow-[inset_0_2px_3px_rgba(0,0,0,.8)] transition-colors duration-300 ${plugged ? 'bg-[#ffb27c]' : 'bg-[#1a0603]'}`}>
                        <span className="absolute left-1/2 top-1/2 h-[3px] w-[26px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/60" />
                      </span>
                    </div>
                  </div>

                    {/* ring ping */}
                    {plugged && (
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center" aria-hidden>
                        {[0, 1].map(k => (
                          <span key={k} className="absolute bottom-[2px] block h-10 w-10 rounded-full border-2 border-paper"
                            style={{ animation: reduced ? 'none' : `ring-ping 1.5s ease-out ${k * 0.5}s infinite` }} />
                        ))}
                      </div>
                    )}

                    {/* cable attached to the port — moves and tilts with the handheld */}
                    <svg viewBox="0 0 300 150" className="pointer-events-none absolute left-1/2 top-[calc(100%-20px)] z-20 block h-auto w-[280px] -translate-x-1/2 overflow-visible sm:w-[300px]" fill="none" aria-hidden>
                      <defs>
                        <linearGradient id="cdk-metal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor="#ffffff" /><stop offset=".45" stopColor="#d2cdc3" /><stop offset="1" stopColor="#7c766c" />
                        </linearGradient>
                        <linearGradient id="cdk-body" x1="0" y1="0" x2=".35" y2="1">
                          <stop offset="0" stopColor="#ffc08a" /><stop offset=".5" stopColor="#f26a36" /><stop offset="1" stopColor="#c22f0e" />
                        </linearGradient>
                      </defs>

                      {/* resting: coiled cable lying below, plug loose and tilted off the port */}
                      <motion.g initial={false}
                        animate={{ opacity: plugged ? 0 : 1, y: plugged ? 36 : 28, scale: plugged ? 0.97 : 1 }}
                        transition={{ duration: reduced ? 0 : 0.35, ease: [0.3, 0.8, 0.3, 1] }}
                        style={{ transformOrigin: '150px 80px' }}>
                        <ellipse cx="150" cy="140" rx="108" ry="7" fill="rgba(60,10,0,.3)" />
                        <g className={reduced ? '' : 'transition-transform duration-300 ease-out group-hover:-translate-y-[4px]'}>
                          {[
                            { stroke: '#4f1006', w: 15, dx: 0, dy: 2.5, o: 0.3 },
                            { stroke: '#ff8050', w: 9.5, dx: 0, dy: 0, o: 1 },
                            { stroke: '#ffd0b3', w: 2.4, dx: 0, dy: 0, o: 0.7 },
                          ].map((s, i) => (
                            <path key={i}
                              d="M150 64 C 150 84, 126 92, 98 92 C 66 92, 44 100, 48 112 C 52 124, 98 128, 142 120 C 178 113, 204 124, 228 118 C 252 112, 254 96, 230 90 C 206 84, 178 92, 166 106 C 156 118, 176 128, 200 122"
                              transform={`translate(${s.dx} ${s.dy})`} stroke={s.stroke} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" opacity={s.o} />
                          ))}
                          {/* cable tie */}
                          <rect x="160" y="111" width="9" height="16" rx="3" fill="#4f1006" transform="rotate(-14 164 119)" />
                          <rect x="161.5" y="113" width="5" height="12" rx="2" fill="#ffd0b3" opacity=".55" transform="rotate(-14 164 119)" />
                          {/* loose USB-C plug resting at an angle */}
                          <g transform="rotate(30 150 58)">
                            <rect x="142" y="6" width="16" height="18" rx="5" fill="url(#cdk-metal)" stroke="#4f1006" strokeWidth="3.2" />
                            <rect x="146" y="11" width="8" height="2.4" rx="1.2" fill="#4f1006" opacity=".5" />
                            <rect x="130" y="20" width="40" height="36" rx="12" fill="url(#cdk-body)" stroke="#4f1006" strokeWidth="3.8" />
                            <path d="M138 25 C 146 22 154 22 162 25" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="2.6" strokeLinecap="round" />
                            <rect x="143" y="49" width="14" height="13" rx="5" fill="#4f1006" />
                            <path d="M147 53 h6 M147 57 h6" stroke="#ffd0b3" strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" />
                          </g>
                        </g>
                      </motion.g>

                      {/* plugged: plug seated in the port, cable unspooling down */}
                      <motion.g initial={false}
                        animate={{ opacity: plugged ? 1 : 0 }}
                        transition={{ duration: reduced ? 0 : 0.22 }}>
                        <motion.path d="M150 40 C 152 64, 172 84, 200 102 C 224 118, 240 132, 246 148"
                          pathLength={1} strokeDasharray="1" stroke="#4f1006" strokeWidth="17" strokeLinecap="round"
                          initial={false} animate={{ strokeDashoffset: plugged ? 0 : 1 }}
                          transition={{ duration: reduced ? 0 : 0.55, ease: [0.3, 0.8, 0.3, 1] }} />
                        <motion.path d="M150 40 C 152 64, 172 84, 200 102 C 224 118, 240 132, 246 148"
                          pathLength={1} strokeDasharray="1" stroke="#ff8050" strokeWidth="11" strokeLinecap="round"
                          initial={false} animate={{ strokeDashoffset: plugged ? 0 : 1 }}
                          transition={{ duration: reduced ? 0 : 0.55, ease: [0.3, 0.8, 0.3, 1] }} />
                        <motion.path d="M150 40 C 152 64, 172 84, 200 102 C 224 118, 240 132, 246 148"
                          pathLength={1} strokeDasharray="1" stroke="#ffd0b3" strokeWidth="3" strokeLinecap="round" strokeOpacity=".65"
                          initial={false} animate={{ strokeDashoffset: plugged ? 0 : 1 }}
                          transition={{ duration: reduced ? 0 : 0.55, ease: [0.3, 0.8, 0.3, 1] }} />
                        <motion.g initial={false} animate={{ y: plugged ? 0 : 18 }}
                          transition={{ duration: reduced ? 0 : 0.45, ease: [0.2, 1.2, 0.3, 1] }}>
                          <rect x="142" y="-10" width="16" height="16" rx="5" fill="url(#cdk-metal)" stroke="#4f1006" strokeWidth="3.2" />
                          <rect x="130" y="2" width="40" height="36" rx="12" fill="url(#cdk-body)" stroke="#4f1006" strokeWidth="3.8" />
                          <path d="M138 7 C 146 4 154 4 162 7" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="2.6" strokeLinecap="round" />
                          <rect x="143" y="31" width="14" height="13" rx="5" fill="#4f1006" />
                          <path d="M147 35 h6 M147 39 h6" stroke="#ffd0b3" strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" />
                        </motion.g>
                      </motion.g>
                    </svg>
                  </div>
                </div>
              </div>

              {/* stable click target over the cable (not inside the floating animation) */}
              <button type="button" onClick={togglePlug} aria-pressed={plugged}
                aria-label={plugged ? 'Unplug cable from the handheld' : 'Plug the cable into the handheld'}
                title={plugged ? 'Unplug cable' : 'Plug in cable'}
                className="absolute left-1/2 top-[calc(100%-20px)] z-30 block h-[164px] w-[280px] -translate-x-1/2 cursor-pointer rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper/90 sm:h-[176px] sm:w-[300px]">
                <span className="sr-only">{plugged ? 'Unplug cable' : 'Plug in cable'}</span>
              </button>
            </div>

            {/* space reserved for the cable hanging below the handheld */}
            <div className="h-[154px] sm:h-[166px]" aria-hidden />

            <div className="relative z-30 flex flex-col items-center gap-2">
              <span className="font-mono text-[10.5px] font-medium uppercase tracking-[.14em] text-paper/80">
                {plugged ? (booted ? 'connected — say hello' : 'handshaking…') : 'tap the cable to plug in'}
              </span>
            </div>
          </motion.div>

          {/* right column */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 38 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.85, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10">
            <h3 className="max-w-[13ch] text-[clamp(36px,4.6vw,62px)] font-black leading-[.94] tracking-[-.045em] text-paper">
              Let&rsquo;s build something worth talking about.
            </h3>
            <p className="mt-5 max-w-[46ch] text-[15.5px] leading-relaxed text-paper/85 sm:text-[16.5px]">
              I&rsquo;m looking for a data science internship where the problems are real and the learning never stops.
              If you have a role, a project or just a dataset worth poking at, my inbox is open.
            </p>

            {/* socials */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Social label="Download résumé (PDF)" href={profile.resume} download><IcoResume /></Social>
              <Social label="LinkedIn profile (opens in a new tab)" href={profile.linkedin}><IcoLinkedIn /></Social>
              <Social label="GitHub profile (opens in a new tab)" href={profile.github}><IcoGitHub /></Social>
              <Social label="Send an email" href={`mailto:${profile.email}`}><IcoMail /></Social>
              <span className="ml-1 hidden font-mono text-[10.5px] uppercase leading-relaxed tracking-[.12em] text-paper/85 sm:block">
                @dheerajmahapatra<br /><span className="text-paper/65">across the internet</span>
              </span>
            </div>

            {/* contact form (validated; endpoint POST or honest mailto draft) */}
            <div className="mt-7">
              <ContactForm />
            </div>
          </motion.div>
        </div>

        {/* quick facts strip */}
        <motion.dl
          initial={reduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mt-12 grid grid-cols-1 gap-x-6 gap-y-5 border-t border-paper/25 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="font-mono text-[10.5px] font-medium uppercase tracking-[.15em] text-paper/80">Based in</dt>
            <dd className="mt-1 text-[14.5px] font-semibold text-paper">{profile.location}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10.5px] font-medium uppercase tracking-[.15em] text-paper/80">Status</dt>
            <dd className="mt-1 inline-flex items-center gap-2 text-[14.5px] font-semibold text-paper">
              <span className="inline-block h-2 w-2 rounded-full bg-[#7dffb0] shadow-[0_0_10px_2px_rgba(125,255,176,.6)]" aria-hidden />
              Open to DS internships · {profile.year}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10.5px] font-medium uppercase tracking-[.15em] text-paper/80">Mail</dt>
            <dd className="mt-1"><a href={`mailto:${profile.email}`} className="break-words text-[13.5px] font-medium text-paper underline decoration-paper/45 underline-offset-4 transition hover:decoration-paper">{profile.email}</a></dd>
          </div>
          <div>
            <dt className="font-mono text-[10.5px] font-medium uppercase tracking-[.15em] text-paper/80">Phone</dt>
            <dd className="mt-1"><a href={profile.phoneHref} className="text-[14px] font-medium text-paper underline decoration-paper/35 underline-offset-4 transition hover:decoration-paper">{profile.phone}</a></dd>
          </div>
        </motion.dl>
      </div>
    </section>
  )
}
