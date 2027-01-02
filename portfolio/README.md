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
| 0 | **Preloader** | Cream paper sheet with a single pulsing red dot (~1.5 s hold). The dot then slides to the hero's left anchor and the sheet dissolves (~0.55 s), firing `site-loaded` so the hero intro picks up from the same red dot. Locks scroll only while it covers the page, becomes click-through the moment it starts leaving, and is skipped entirely for `prefers-reduced-motion`. |
| 1 | **Persistent nav** (`TopBar`) | Always-visible header: script handle on the left (the script signature replaces it on small screens), centred signature on the hero and footer, halftone section title elsewhere from `md` up — laid out in-flow so it never collides with the handle or pills — adaptive ink-on-paper / paper-on-red colours, Resume download pill and the **✦ 2026** menu (11 section links + 7 hero chapter jumps). |
| 2 | **Hero** (`#hero`, scroll-driven) | **Seven scenes** matching the intro reel: scene 0 is the **PORTFOLIO Landing collage**, followed by six chapters alternating paper/red — **PROGRAMMER → DESIGNER → PROBLEM SOLVER → FAST LEARNER → FOODIE → JACK OF ALL TRADES**. After the preloader's dot reaches the left anchor, a ~5.2 s intro runs on scene 0: the leading red dot jumps to the left anchor, then sweeps across the paper drawing the collage cluster by cluster — giant halftone **PORTFOLIO** lettering, the die-cut mascot sticker (`mascot-dheeraj.webp`) on its cube, “crafted by hand”, torn red mound and handwritten tags (`Thinker & Designer` · `Problem Solver` · `Programmer` · `Foodie`) — and settles. The landing then **holds as scene 0 until the user scrolls** (no fixed-timer tear-away). Scrolling wipes through the six chapters with torn-paper transitions, a 7-entry chapter rail (`01 / 07 … 07 / 07`) and a keyboard-accessible jump menu; the TopBar theme follows each paper/red scene. Every chapter fills the viewport with a giant multi-row halftone word, a die-cut sticker cutout of Dheeraj on his cube (`public/sides/cut/*.webp`), a handwritten script line near the word, a torn paper mound at the bottom, curled corners and a handwritten tag row (cream tags on red scenes, ink tags on paper scenes). The interactive radio is not part of the hero — it lives in **My Soundtrack**. |
| 3 | **About Me** (`#about`) | Taped portrait card, bio, hands-on toolkit chips, 4 quick facts, status badge, contact + résumé buttons. |
| 4 | **The Journey So Far** (`#timeline`) | Pinned horizontal snake timeline, 9 resume-grounded milestones, loop-de-loops, era ruler (the active pill scrolls into view; ← / → keys and arrow buttons step through milestones). |
| 5 | **Things I've Built.** (`#built`) | White card on red canvas: 6 floating real-screenshot thumbnails with parallax; hover/click pins a detail strip with tech badges, **GitHub** and **Live Demo** (only where a real deployment exists). Resume-only projects (HUKUM Builders AI Assistant, QR Event Management) are listed honestly as *code on request* with no fake repo links. |
| 6 | **Experience** (`#experience`) | Amigo Sollutions (Data Analyst Intern, May–Jul 2026) and YBI Foundation (Data Science & ML Intern, Jun–Jul 2025), education (B.Tech CSE AI & DS, 2023–2027, CGPA 9.26) and résumé download. |
| 7 | **Technical Skills** (`#skills`) | Eight grouped skill cards straight from the résumé: languages, data science, ML, GenAI/NLP, BI, databases/cloud, web, tools & core CS. |
| 8 | **The Reading Queue** (`#reading`) | Bookshelf of 22 spines; hover, focus or tap a spine to flip it into its front cover. |
| 9 | **My Soundtrack** (`#soundtrack`) | One paper card holding the top-view turntable, player panel with seek/volume, the interactive **On The Air** vintage radio + CD deck, and a scrollable CD strip — a six-song rotation (Hanuman Chalisa · Sweethearts · Mithe Alo · Zara Sa · Aadat · Hum Jee Lenge) streamed from official YouTube embeds in that order; a WebAudio synth preview keeps the deck alive offline, and local MP3s take priority if you add them. The radio + CD deck is fully interactive inside the card: **drag the power plug into the socket** on the radio (mouse, touch or keyboard) for a warm valve glow, dial light, dimming grille and EQ bars, then **drag the CD onto the deck bay** — the lid closes, the disc spins up and the selected track auto-plays. Pause freezes the disc, eject opens the lid and sends it home, and the rocker deck buttons / table transport / six-disc playlist all stay in sync with the turntable above through one shared `SoundtrackContext` engine (same track, clock and controls). It scales with the card via `.rs-embed` container queries: side-by-side radio + deck with overlay deck buttons on wide containers, stacked radio over deck below 761px. |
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
- **Hero scenes** — `chapters` holds seven scenes in scroll order. Scene 0 is `landingChapter` (`portfolio`, drawn by `Landing.tsx` / `LandingArt.tsx`): eight torn-paper collage clusters spelling **PORTFOLIO** around the die-cut `mascot-dheeraj.webp` sticker, with “crafted by hand”, the torn red mound silhouette in `src/data/landingRidge.ts` and tags ending in **Foodie**; it starts from the preloader dot and `Landing`’s `q` 0→1 choreography, then holds until scroll. Chapters 1–6 are **Programmer (red) → Designer (paper) → Problem Solver (red) → Fast Learner (paper) → Foodie (red) → Jack of All Trades (paper)**: `lines` holds the giant word split (`PROGR`/`AMMER`, `DESI`/`GNER`, `PROBLEM`/`SOLVER`, `FAST`/`LEARNER`, `FOO`/`DIE`, `JACK`/`OF ALL`/`TRADES`), `script` the handwritten line, `theme` the background, `tags` the handwritten row, and `art` (`src`, `alt`, `ar`) the transparent die-cut sticker cutout. `SideScene.tsx` draws each chapter with a giant multi-row halftone `.giant` word, the `img.side-art` cutout, script line, `Mound`, `CornerCurl` and tag row; the layout matches the reference intro reel (word block behind the character, tags near the bottom). Sticker cutouts live in `public/sides/cut/` (`programmer`, `designer`, `solver`, `learner`, `foodie`, `jack` — white die-cut border baked in).
- **Radio scene** — `RadioScene.tsx` + `RadioArt.tsx` (all SVG: vintage radio, CD deck, plug, disc, lid, notes) + `radioSfx.ts` for the tiny synthesized plug/power/insert/eject/deny/tick cues. It is hosted inside the `#soundtrack` `PaperCard` after the turntable/player grid and before the CD collection; its root keeps the `[data-radio-scene]` state attributes (`data-radio`, `data-disc`, `data-playing`, `data-active`).
- **Milestones** — nine timeline entries grounded in the résumé and public projects.
- **Projects** — six featured repos (`image`, `imageAlt`, `stack[]`, `blurb`, `href`, optional `demo`). Images live in `public/projects/` (960×600 WebP). `resumeOnlyProjects` holds résumé-only work with no public repo.
- **Skills / Experience / Education / Certifications** — grouped résumé data.
- **Books / Tracks / Spreads** — shelf of Dheeraj's picks followed by well-known staples for the same reader; **six soundtrack tracks in order** — 01 Hanuman Chalisa (Rasraj Maharaj), 02 Sweethearts (Radhika Das), 03 Mithe Alo (Arnab Dutta & Paroma Dasgupta — the official *Cockpit* recording; note: “Mithe Alo” was never sung by Arijit Singh, and Atif Aslam & Nikhita Gandhi's original was withdrawn after a copyright dispute), 04 Zara Sa (KK), 05 Aadat (Atif Aslam), 06 Hum Jee Lenge (Mustafa Zahid); ten journal spreads with built-in illustrated scenes (`photo: ''`), ready for real photos in `public/photos/`.

Audio: every disc streams from its official YouTube link (`yt` on each track in `portfolioData.ts`) through the YouTube IFrame player. Drop `track-01.mp3 … track-06.mp3` into `public/audio/` (or change `src`) and the player plays your own files instead — put all six in place (the deck checks `track-01.mp3` to switch into file mode). The WebAudio synth preview only kicks in when neither is available. Nothing auto-plays copyrighted music: the embedded radio in My Soundtrack starts silent in standby, plugging it in only warms up the player, and a track starts only after a click on play or a CD dropped into the powered deck. The radio, turntable player panel and CD strip all share `SoundtrackContext`, so play/pause/select stays in sync across them. Plugging in the radio and inserting/ejecting the disc also play the synthesized WebAudio cues that respect the mute toggle.

## Design system

- **Palette** — paper `#F2EDE3`, cream `#FBF8F1`, ink `#141414`, signal red `#E8341C` (Tailwind names `paper`, `paper-deep`, `cream`, `ink`, `signal`, `vermilion`).
- **Type** — Rubik Wet Paint (halftone display), Mrs Saint Delafield (signature), Caveat (handwriting), Instrument Serif (editorial), Inter (UI), JetBrains Mono (labels). Declared in `src/fonts.css`.
- **Texture** — paper grain and vignette are fixed overlays on `body::before/::after` in `src/index.css`; the scrollbar is hidden on `html` while native scrolling stays untouched (`html { position: relative }` also keeps Framer Motion's `useScroll` target measurement happy). Shared classes: `.paper-surface`, `.red-canvas`, `.ht` / `.giant`, `.sticker`, `.pill-label`, `.photo-grain`, `.flip-sheet`, `.preloader` / `.pre-dot`, `.land-*` (landing stage, mountain, lettering, tags — geometry driven by the `--land-sw / --land-sh / --land-st / --land-dot` CSS variables), `.side-art` (the die-cut cutout sticker `<img>` in each chapter: sized from its aspect ratio, floating above the mound), `.rs-embed` / `.rs-*` (the embedded radio + CD deck scene: container-query sizing, torn red table, plug/CD drag transforms, cable, disc surface, lid close, power-on glow, EQ/needle/note animations and the stacked radio-over-deck layout via `@container (max-width: 760px)`; wide-but-short stacked containers shrink the art so both stay inside the stage).
- **Sticker cutouts** — `public/sides/cut/*.webp` are transparent die-cut cutouts of Dheeraj on his cube extracted from the reference cards in `update image.png`, with the white die-cut border baked in; the landing sticker is `public/mascot-dheeraj.webp`. `SideScene.tsx` renders the cutouts (with enter/leave/`artGhost` choreography) and shares `Mound`, `CornerCurl` and the tag row with the landing scene.
- **Mascot** — `src/components/Mascot.tsx` keeps the earlier inline-SVG posing mascot (`think`, `laptop`, `sketch`, `cube`, `read`, `water`, `card`) as a fallback art asset; the live hero uses the sticker cutouts and the About portrait uses `mascot-dheeraj.jpg` (`about.photo`).
- **Torn paper** — `src/lib/torn.ts` generates the jagged ridges used by the hero transitions, mounds and timeline overlap.
- **Audio** — `src/lib/useTurntable.ts` picks the source per disc: a real MP3 from `/public/audio` when the host serves one, otherwise the official YouTube embed, otherwise a WebAudio synth riff per track. `SoundtrackContext.tsx` exposes one shared instance (plus `radioOn`, `discIn`, `powerOn`, `insertDisc`, `ejectDisc`) to the embedded radio in My Soundtrack and the turntable section; `radioSfx.ts` synthesizes the tiny plug / power / insert / eject / deny / tick cues.

## Accessibility & motion

- `prefers-reduced-motion` is respected throughout: the preloader and the auto-intro are skipped (the landing is already settled at `q = 1`), the hero becomes a simple stacked scroll of all 7 scenes (Landing + 6 chapters, no torn wipe, no scroll lock), scroll reveals and floating cards are static, the journal swaps spreads with a fade, and the embedded radio/turntable/CD/dial/eq/float animations stop. In the embedded radio a plain click on the plug / disc does what dragging does, so the deck stays fully usable without motion.
- Keyboard: skip link, the embedded radio's plug and CD are real buttons (Enter / Space plugs in the radio and inserts the disc), the deck overlay and table transport are labelled buttons, timeline ← / →, journal ← / →, Esc closes the nav menu and returns focus to its trigger, visible focus rings adapt to paper, red and ink surfaces, and the nav menu reports `aria-expanded` / `aria-controls`. The radio scene announces step changes through a polite live region and exposes `aria-pressed` / `aria-disabled` on the plug, CD and transport controls.
- The 7 hero chapter jump buttons (`hero-jump` event) work from the persistent menu and the hero rail; decorative art is `aria-hidden`; the handheld screen, timeline and journal expose labelled controls.

## Project layout

```
index.html
.env.example
public/
  audio/                  drop track-01.mp3 … track-06.mp3 here
  photos/                 drop journal photos here
  projects/               real project screenshots (WebP)
  sides/cut/              die-cut sticker cutouts for the 6 hero chapters (programmer, designer, solver, learner, foodie, jack WebP)
  fonts/                  self-hosted woff2 files
  favicon.svg  og-image.jpg  robots.txt  sitemap.xml
  mascot-dheeraj.jpg  mascot-dheeraj.webp  DheerajMahapatra_Resume.pdf
src/
  App.tsx  main.tsx  vite-env.d.ts
  index.css / fonts.css
  data/portfolioData.ts, landingRidge.ts
  lib/torn.ts, useTurntable.ts, SoundtrackContext.tsx, radioSfx.ts
  components/
    Preloader.tsx  TopBar.tsx  Hero.tsx  Landing.tsx  LandingArt.tsx  PaperBits.tsx  Mascot.tsx  SideScene.tsx  About.tsx
    (Hero scene 0 = Landing; chapters 1–6 = SideScene; radio lives in Turntable.tsx → RadioScene.tsx)
    RadioScene.tsx  RadioArt.tsx
    Timeline.tsx  Projects.tsx  Experience.tsx  Skills.tsx  Card.tsx
    Bookshelf.tsx  Turntable.tsx  Flipbook.tsx  SpreadPages.tsx
    Certifications.tsx  ContactDock.tsx  ContactForm.tsx  Footer.tsx
```
