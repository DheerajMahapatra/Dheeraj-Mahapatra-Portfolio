# Dheeraj Mahapatra — Portfolio

A scroll-driven, zine-style one-page portfolio built with **React 18 + Vite + Tailwind CSS + Framer Motion + TypeScript**.

Halftone lettering, torn-paper transitions, the illustrated mascot, the Technics-style turntable, the 3D journal and the orange handheld contact deck are all drawn in code. Project thumbnails are real screenshots (live apps, Power BI report, Streamlit UI, the PySide6 desktop app and EduAlert figures). Fonts are self-hosted in `public/fonts/` — no runtime Google Fonts request.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # tsc --noEmit
npm run build      # production build in /dist
npm run preview    # serve the production build
```

## What's on the page

| # | Section | Highlights |
|---|---------|-----------|
| 0 | **Preloader** | Paper sheet, pulsing red dot and a halftone icon burst (~1.8 s). Locks scroll only while it covers the page, becomes click-through as it lifts, and is skipped entirely for `prefers-reduced-motion`. |
| 1 | **Persistent nav** (`TopBar`) | Always-visible header: script handle on the left (the script signature replaces it on small screens), centred signature on the hero and footer, halftone section title elsewhere from `md` up — laid out in-flow so it never collides with the handle or pills — adaptive ink-on-paper / paper-on-red colours, Resume download pill and the **✦ 2026** menu (all sections + hero chapters). |
| 2 | **Hero** (`#hero`, scroll-driven) | Intro dot → halftone icons → **6 chapters** (Portfolio → Programmer → Designer → Problem Solver → Fast Learner → Jack of All Trades), alternating paper/red and ending on red, with torn-paper sheet wipes, chapter rail, counter and keyboard-accessible jump menu. |
| 3 | **About Me** (`#about`) | Taped portrait card, bio, hands-on toolkit chips, 4 quick facts, status badge, contact + résumé buttons. |
| 4 | **The Journey So Far** (`#timeline`) | Pinned horizontal snake timeline, 9 resume-grounded milestones, loop-de-loops, era ruler (the active pill scrolls into view; ← / → keys and arrow buttons step through milestones). |
| 5 | **Things I've Built.** (`#built`) | White card on red canvas: 6 floating real-screenshot thumbnails with parallax; hover/click pins a detail strip with tech badges, **GitHub** and **Live Demo** (only where a real deployment exists). Resume-only projects (HUKUM Builders AI Assistant, QR Event Management) are listed honestly as *code on request* with no fake repo links. |
| 6 | **Experience** (`#experience`) | Amigo Sollutions (Data Analyst Intern, May–Jul 2026) and YBI Foundation (Data Science & ML Intern, Jun–Jul 2025), education (B.Tech CSE AI & DS, 2023–2027, CGPA 9.26) and résumé download. |
| 7 | **Technical Skills** (`#skills`) | Eight grouped skill cards straight from the résumé: languages, data science, ML, GenAI/NLP, BI, databases/cloud, web, tools & core CS. |
| 8 | **The Reading Queue** (`#reading`) | Bookshelf of 22 spines; hover, focus or tap a spine to flip it into its front cover. |
| 9 | **My Soundtrack** (`#soundtrack`) | Top-view turntable, player panel, seek/volume and a scrollable CD strip (5 bhakti tracks, WebAudio synth preview until real MP3s are added). |
| 10 | **Ten Chapters. One Continuous Story.** (`#journal`) | Hardcover photo journal with 10 3D-turning spreads, dots, buttons, ← / → keys and click zones. |
| 11 | **Certifications & Awards** (`#certifications`) | Featured IBM National Hackathon win + IBM Data Science Program, NPTEL ML / Cryptography, NASSCOM FutureSkills Gold, NCC 'B' Certificate and SIH 2025. |
| 12 | **Get in touch** (`#contact`) | Orange handheld deck (plug in cable / copy mail / call) + validated contact form + social buttons incl. résumé. |
| 13 | **Footer** | Signature, quick links, contact details, socials, résumé download and back-to-top. |

## Contact form

The form in `src/components/ContactForm.tsx` validates name, email and message on blur/submit (inline errors, `aria-invalid`, focus moves to the first invalid field) and has a hidden honeypot field. Delivery works in one of two honest modes:

1. **Endpoint mode (recommended for production)** — set `VITE_CONTACT_ENDPOINT` in `.env` (see `.env.example`) to a URL that accepts a JSON `POST` such as Formspree (`https://formspree.io/f/xxxxxxx`), Basin, Getform or your own serverless function. The request body is `{ name, email, message, subject }`. The form only shows “Message sent” when the endpoint answers with a 2xx status; errors show a retry message and a mailto fallback.
2. **Mailto mode (default, zero config)** — with no endpoint configured the page has no backend, so after validation the form opens the visitor's mail app with the subject and body pre-filled (`mailto:dheeraj.mahapatra.ds@gmail.com`). The status panel clearly says nothing has been sent yet and asks the visitor to press Send in their mail app. It never fakes a success state.

```bash
# .env
VITE_CONTACT_ENDPOINT=https://formspree.io/f/yourFormId
```

## SEO & deployment notes

- `index.html` carries title/description, canonical, Open Graph, Twitter card, `theme-color`, a `<noscript>` contact fallback and JSON-LD (`ProfilePage` + `Person`). `public/og-image.jpg` (1200×630) is the social preview.
- **Replace the placeholder origin** `https://dheerajmahapatra.vercel.app` with your final domain in `index.html` (canonical, `og:url`, `og:image`, `twitter:image`, JSON-LD — see the comment at the top), `public/robots.txt` and `public/sitemap.xml`.
- `public/DheerajMahapatra_Resume.pdf` is the file served by every “Resume” link (`profile.resume`).

## Content

All personal copy lives in **`src/data/portfolioData.ts`**; components never hard-code personal facts.

- **Profile** — name, handle, role, location, email, phone, GitHub, LinkedIn, `resume`.
- **About** — portrait `/public/mascot-dheeraj.jpg`, alt text, caption, lead, paragraphs, toolkit chips, facts and status.
- **Chapters** — six hero chapters (`lines`, `script`, `theme`, mascot `pose`, tags).
- **Milestones** — nine timeline entries grounded in the résumé and public projects.
- **Projects** — six featured repos (`image`, `imageAlt`, `stack[]`, `blurb`, `href`, optional `demo`). Images live in `public/projects/` (960×600 WebP). `resumeOnlyProjects` holds résumé-only work with no public repo.
- **Skills / Experience / Education / Certifications** — grouped résumé data.
- **Books / Tracks / Spreads** — shelf of Dheeraj's picks followed by well-known staples for the same reader; five bhakti tracks (the first three are his picks); ten journal spreads with built-in illustrated scenes (`photo: ''`), ready for real photos in `public/photos/`.

Audio: drop `track-01.mp3 … track-05.mp3` into `public/audio/` (or change `src`) and the player streams the file instead of the WebAudio synth preview.

## Design system

- **Palette** — paper `#F2EDE3`, cream `#FBF8F1`, ink `#141414`, signal red `#E8341C` (Tailwind names `paper`, `paper-deep`, `cream`, `ink`, `signal`, `vermilion`).
- **Type** — Rubik Wet Paint (halftone display), Mrs Saint Delafield (signature), Caveat (handwriting), Instrument Serif (editorial), Inter (UI), JetBrains Mono (labels). Declared in `src/fonts.css`.
- **Texture** — paper grain and vignette are fixed overlays on `body::before/::after` in `src/index.css`; the scrollbar is hidden on `html` while native scrolling stays untouched (`html { position: relative }` also keeps Framer Motion's `useScroll` target measurement happy). Shared classes: `.paper-surface`, `.red-canvas`, `.ht` / `.giant`, `.sticker`, `.pill-label`, `.photo-grain`, `.flip-sheet`, `.preloader` / `.pre-icon` / `.pre-dot`.
- **Mascot** — `src/components/Mascot.tsx` is one inline SVG with seven poses: `think`, `laptop`, `sketch`, `cube`, `read`, `water`, `card`.
- **Torn paper** — `src/lib/torn.ts` generates the jagged ridges used by the hero transitions, mounds and timeline overlap.
- **Audio** — `src/lib/useTurntable.ts` handles real MP3 playback with a WebAudio synth fallback per track.

## Accessibility & motion

- `prefers-reduced-motion` is respected throughout: the preloader is skipped, hero becomes a simple stacked scroll (no torn wipe, no scroll lock), scroll reveals and floating cards are static, the journal swaps spreads with a fade, and turntable/CD/dial/eq animations stop.
- Keyboard: skip link, timeline ← / →, journal ← / →, Esc closes the nav menu and returns focus to its trigger, visible focus rings adapt to paper, red and ink surfaces, and the nav menu reports `aria-expanded` / `aria-controls`.
- The hero jump buttons (`hero-jump` event) work from the persistent menu; decorative art is `aria-hidden`; the handheld screen, timeline and journal expose labelled controls.

## Project layout

```
index.html
.env.example
public/
  audio/                  drop track-01.mp3 … here
  photos/                 drop journal photos here
  projects/               real project screenshots (WebP)
  fonts/                  self-hosted woff2 files
  favicon.svg  og-image.jpg  robots.txt  sitemap.xml
  mascot-dheeraj.jpg  mascot-dheeraj.webp  DheerajMahapatra_Resume.pdf
src/
  App.tsx  main.tsx  vite-env.d.ts
  index.css / fonts.css
  data/portfolioData.ts
  lib/torn.ts, useTurntable.ts
  components/
    Preloader.tsx  TopBar.tsx  Hero.tsx  Mascot.tsx  About.tsx
    Timeline.tsx  Projects.tsx  Experience.tsx  Skills.tsx  Card.tsx
    Bookshelf.tsx  Turntable.tsx  Flipbook.tsx  SpreadPages.tsx
    Certifications.tsx  ContactDock.tsx  ContactForm.tsx  Footer.tsx
```
