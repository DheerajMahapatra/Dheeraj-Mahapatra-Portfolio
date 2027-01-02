// ─────────────────────────────────────────────────────────────
//  ALL personal content lives here. Swap text, books, tracks,
//  photos and links without touching any component.
//  Facts below mirror DheerajMahapatra_Resume.pdf and his public
//  GitHub repositories.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Dheeraj Mahapatra',
  scriptName: 'Dheeraj Mahapatra',
  handle: '@dheerajmahapatra',
  role: 'Data Science & Analytics',
  location: 'Jamshedpur, Jharkhand, India',
  email: 'dheeraj.mahapatra.ds@gmail.com',
  phone: '+91 90315 58214',
  phoneHref: 'tel:+919031558214',
  github: 'https://github.com/DheerajMahapatra',
  linkedin: 'https://linkedin.com/in/Dheeraj-mahapatra',
  resume: '/DheerajMahapatra_Resume.pdf',
  resumeFileName: 'DheerajMahapatra_Resume.pdf',
  year: '2026',
}

// ── About section ──────────────────────────────────────────────
// `photo` points at the illustrated portrait dropped in /public.
export interface AboutFact { label: string; value: string }
export const about = {
  kicker: 'a little about me',
  title: 'ABOUT ME',
  photo: '/mascot-dheeraj.jpg',
  photoAlt: 'Sticker-style portrait of Dheeraj Mahapatra wearing glasses with headphones around his neck, sitting on a block',
  caption: 'probably debugging.',
  lead: 'I am a final-year B.Tech Computer Science student specializing in Artificial Intelligence and Data Science at ARKA JAIN University — CGPA 9.26, national hackathon winner, and happiest when a messy dataset starts making sense.',
  paragraphs: [
    'I work across the data stack — Python, SQL, Machine Learning, Power BI and backend development — with hands-on internships in data analytics and time-series forecasting.',
    'I am passionate about solving real-world problems, learning new technologies and shipping tools people actually use: from a QR check-in system for 700+ participants to a 45-visual Power BI report. I am actively seeking a Data Science internship where I can apply my skills and grow.',
  ],
  skills: ['Python', 'Machine Learning', 'SQL', 'Power BI', 'Data Analytics', 'Backend Development'],
  facts: [
    { label: 'Education', value: 'B.Tech CSE · 2023 — 2027' },
    { label: 'Specialization', value: 'AI & Data Science' },
    { label: 'University', value: 'ARKA JAIN University' },
    { label: 'CGPA', value: '9.26 / 10' },
  ] as AboutFact[],
  status: 'Open to internships',
}

// ── Hero portrait ──────────────────────────────────────────────
// Die-cut version of the portrait used as the hero mascot. The full
// poster image stays in `about.photo`; this transparent cutout floats
// over both the paper and red hero chapters.
export const mascot = {
  src: '/mascot-dheeraj.webp',
  alt: 'Illustrated portrait of Dheeraj Mahapatra sitting on a cube with glasses and headphones around his neck',
}

// ── Hero intro scenes (order = scroll order) ────────────────────
// Seven scenes matching the reference intro: the Portfolio landing
// collage starts from the single red dot, then scroll tears through
// the six chapters — PROGRAMMER → DESIGNER → PROBLEM SOLVER →
// FAST LEARNER → FOODIE → JACK OF ALL TRADES — alternating red and
// paper. Each chapter pairs a giant halftone word with a die-cut
// sticker cutout of Dheeraj sitting on his cube (`public/sides/cut`,
// extracted from the seven cards in `update image.png`), a handwritten
// script line, torn mound, curled corners and handwritten tags.
export type Pose = 'think' | 'laptop' | 'sketch' | 'cube' | 'read' | 'water' | 'card'
export interface Chapter {
  key: string; label: string; lines: string[]; script: string
  pose: Pose; theme: 'paper' | 'red'; tags: string[]
  /** transparent die-cut sticker cutout + its width / height ratio */
  art: { src: string; alt: string; ar: number }
}
/** Scene zero — the landing collage the intro assembles and holds until scroll. */
export const landingChapter: Chapter = {
  key: 'portfolio', label: 'Portfolio', lines: ['Port', 'folio'], script: 'crafted by hand', pose: 'think', theme: 'paper',
  tags: ['Thinker & Designer', 'Problem Solver', 'Programmer', 'Foodie'],
  art: {
    src: mascot.src,
    alt: 'Die-cut sticker of Dheeraj sitting on a cube with glasses and headphones around his neck',
    ar: 690 / 1102,
  },
}
export const chapters: Chapter[] = [
  landingChapter,
  { key: 'programmer', label: 'Programmer', lines: ['PROGR', 'AMMER'], script: 'only cool stuff', pose: 'laptop', theme: 'red',
    tags: ['Python', 'Data Science', 'SQL', 'Only Cool Stuff'],
    art: {
      src: '/sides/cut/programmer.webp',
      alt: 'Programmer — only cool stuff: die-cut illustration of Dheeraj sitting on a cube coding on a laptop',
      ar: 1059 / 1150,
    } },
  { key: 'designer', label: 'Designer', lines: ['DESI', 'GNER'], script: 'thinking in systems', pose: 'sketch', theme: 'paper',
    tags: ['Visual Identity', 'Dashboards', 'Data Viz', 'Sketchbooks'],
    art: {
      src: '/sides/cut/designer.webp',
      alt: 'Designer — thinking in systems: die-cut illustration of Dheeraj sketching in a spiral notebook',
      ar: 959 / 1150,
    } },
  { key: 'solver', label: 'Problem Solver', lines: ['PROBLEM', 'SOLVER'], script: 'every twist clicks', pose: 'cube', theme: 'red',
    tags: ['Architecture', 'Edge Cases', 'Debugging', 'Clean Systems'],
    art: {
      src: '/sides/cut/solver.webp',
      alt: 'Problem Solver — every twist clicks: die-cut illustration of Dheeraj twisting a Rubik’s cube',
      ar: 953 / 1148,
    } },
  { key: 'learner', label: 'Fast Learner', lines: ['FAST', 'LEARNER'], script: 'always mid-chapter', pose: 'read', theme: 'paper',
    tags: ['New Stacks', 'Models', 'Pipelines', 'Always Reading'],
    art: {
      src: '/sides/cut/learner.webp',
      alt: 'Fast Learner — always mid-chapter: die-cut illustration of Dheeraj reading an open book',
      ar: 942 / 1138,
    } },
  { key: 'foodie', label: 'Foodie', lines: ['FOO', 'DIE'], script: 'always craving good food', pose: 'think', theme: 'red',
    tags: ['Foodie Lifestyle', 'Pizza Nights', 'Street Food', 'Always Hungry'],
    art: {
      src: '/sides/cut/foodie.webp',
      alt: 'Foodie — always craving good food: die-cut illustration of Dheeraj holding a slice of pizza over a pizza box',
      ar: 1019 / 1150,
    } },
  { key: 'jack', label: 'Jack of All Trades', lines: ['JACK', 'OF ALL', 'TRADES'], script: 'every hat, one craft', pose: 'card', theme: 'paper',
    tags: ['Data', 'Design', 'Engineering', 'All Trades'],
    art: {
      src: '/sides/cut/jack.webp',
      alt: 'Jack of All Trades — every hat, one craft: die-cut illustration of Dheeraj holding up a playing card',
      ar: 924 / 1150,
    } },
]

// ── Timeline ("The Journey So Far") ────────────────────────────
export interface Milestone { id: string; era: string; date: string; category: string; title: string; summary: string; note: string }
export const milestones: Milestone[] = [
  { id: 'm1', era: '2023', date: '2023', category: 'Foundations', title: 'Foundations & First Lines of Code',
    summary: 'Started B.Tech CSE (AI & Data Science) at ARKA JAIN University. Python, DSA, statistics and the first data science coursework.', note: 'where it all began' },
  { id: 'm2', era: '2024', date: '2024', category: 'Certifications', title: 'NPTEL, NASSCOM & IBM',
    summary: 'Built the toolkit with Pandas, Scikit-learn and SQL — and backed it up: NPTEL ML (Elite), NASSCOM Python/Django (Gold, 97%) and the IBM Data Science program.', note: 'proof of the practice' },
  { id: 'm3', era: '2025', date: '2025', category: 'Building for Real Use', title: 'QR Event System & Excel Bot',
    summary: 'A QR check-in, attendance and food-verification system on Google Sheets for a 700+ participant hackathon, plus a PySide6 bot that auto-fills Excel from JSON/XML.', note: 'from scripts to tools' },
  { id: 'm4', era: '2025', date: 'Jun – Jul 2025', category: 'YBI Foundation', title: 'LSTM Stock Forecasting',
    summary: '2-layer LSTM (128 → 64) on 20 years of AAPL data — 5,030 trading days and a 100-day lookback. Test RMSE of $18.56 on unscaled prices.', note: 'time-series, tamed' },
  { id: 'm5', era: '2025', date: '2025', category: 'Hackathon', title: 'National Hackathon Winner · IBM',
    summary: 'Won the national-level hackathon held at IBM, Coimbatore, and competed in Smart India Hackathon (SIH 2025) with Team CodeDebuggers.', note: 'the big win' },
  { id: 'm6', era: '2026', date: '2026', category: 'ML Lifecycle & BI', title: 'From Notebook to Production',
    summary: 'Experiment tracking in MLflow, model serving with BentoML and DAX-driven Power BI dashboards — learning how models earn their keep.', note: 'ship the model' },
  { id: 'm7', era: '2026', date: 'May – Jul 2026', category: 'Amigo Sollutions', title: 'Titanic Analytics Dashboard',
    summary: 'A 5-page, 45+ visual Power BI report: KPI cards, donut and bar charts, slicers, drill-through buttons and DAX survival measures.', note: '45 visuals deep' },
  { id: 'm8', era: '2026', date: '2026', category: 'Building & Shipping', title: 'StaffKhata, EduAlert & Trackers',
    summary: 'Shipped a staff-attendance app with React Native + Firebase, an at-risk student early-warning system (ROC-AUC 0.911) and a daily placement-prep tracker.', note: 'always shipping' },
  { id: 'm9', era: 'Present', date: 'Present', category: 'Now', title: 'Looking for a Data Science Internship',
    summary: 'Final-year B.Tech CSE (CGPA 9.26), building ML + BI projects and ready for real production problems.', note: "let's build something" },
]

// ── Things I've Built ──────────────────────────────────────────
// Six featured public repos. Every link points at DheerajMahapatra's
// own GitHub; `demo` is only set where a live deployment exists.
export interface Project {
  title: string; stack: string[]; blurb: string
  image: string; imageAlt: string
  href: string; demo?: string
}
export const projects: Project[] = [
  {
    title: 'StaffKhata', stack: ['React Native', 'Expo', 'Firebase', 'TypeScript'],
    blurb: 'Staff attendance, advances (liya / jama), payments and baki for small shops — owner & staff logins with a local demo mode.',
    image: '/projects/staffkhata.webp', imageAlt: 'StaffKhata login screen with owner and staff sign-in options',
    href: 'https://github.com/DheerajMahapatra/StaffKhata', demo: 'https://staff-khata-6ee91.web.app',
  },
  {
    title: 'Titanic Analytics Dashboard', stack: ['Power BI', 'DAX', 'Power Query', 'Excel'],
    blurb: 'A 5-page, 45+ visual interactive survival report with KPI cards, drill-through buttons, slicers and custom DAX measures.',
    image: '/projects/titanic.webp', imageAlt: 'Titanic Analytics Dashboard Power BI report cover with survival visuals',
    href: 'https://github.com/DheerajMahapatra/Titanic-Analytics-Dashboard',
  },
  {
    title: 'EduAlert', stack: ['Python', 'Scikit-learn', 'Streamlit', 'K-Means'],
    blurb: 'Early-warning system for at-risk students: Random Forest (ROC-AUC 0.911), K-Means groups, Apriori rules and explainable risk factors.',
    image: '/projects/edualert.webp', imageAlt: 'EduAlert analytics collage: K-Means student clusters on PCA, feature importance and confusion matrices',
    href: 'https://github.com/DheerajMahapatra/EduAlert',
  },
  {
    title: 'WhatsApp Chat Analyzer', stack: ['Python', 'Streamlit', 'Pandas', 'NLP'],
    blurb: 'Turns an exported chat into activity maps, monthly and daily timelines, emoji counts, most-active users and common words.',
    image: '/projects/chatanalyzer.webp', imageAlt: 'WhatsApp Chat Analyzer Streamlit app showing analysis options',
    href: 'https://github.com/DheerajMahapatra/Chat_Analyzer', demo: 'https://dheeraj-whatsapp-chat-analyzer.streamlit.app',
  },
  {
    title: 'Excel Auto-Fill Bot', stack: ['Python', 'PySide6', 'OpenPyXL', 'RapidFuzz'],
    blurb: 'Desktop app that fills Excel workbooks from JSON/XML responses using per-sheet routing and fuzzy field matching — packaged as a standalone .exe.',
    image: '/projects/excelbot.webp', imageAlt: 'Excel Auto-Fill Bot desktop app window built with PySide6',
    href: 'https://github.com/DheerajMahapatra/Excel-Automation-Bot',
  },
  {
    title: 'Placement Prep Tracker', stack: ['JavaScript', 'HTML', 'CSS', 'localStorage'],
    blurb: 'A zero-dependency daily growth tracker: DSA focus per weekday, morning / afternoon / evening blocks, streaks, timers and offline storage.',
    image: '/projects/placement.webp', imageAlt: 'Daily Growth Tracker web app with weekday focus and daily task cards',
    href: 'https://github.com/DheerajMahapatra/placement-prep-tracker', demo: 'https://placement-prep-tracker-beta.vercel.app',
  },
]

// Resume projects without a public repo — listed honestly, never
// linked to a fake GitHub URL. "Code on request" + resume download.
export interface ResumeOnlyProject { title: string; stack: string; blurb: string }
export const resumeOnlyProjects: ResumeOnlyProject[] = [
  {
    title: 'HUKUM Builders AI Assistant', stack: 'Python · Scikit-learn · Streamlit',
    blurb: 'Three Random Forest pipelines (worker match, material cost, worker risk) behind an intent-detection router with session memory. No LLMs.',
  },
  {
    title: 'QR-Based Event Management System', stack: 'Python · Google Sheets API · SMTP',
    blurb: 'QR entry, attendance and food verification with live Google Sheets and automated email — ran a university hackathon of 700+ participants.',
  },
]

// ── Technical Skills ───────────────────────────────────────────
export interface SkillGroup { title: string; items: string[] }
export const skills: SkillGroup[] = [
  { title: 'Programming', items: ['Python', 'C++', 'Java', 'SQL'] },
  { title: 'Data Science', items: ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Scikit-learn'] },
  { title: 'Machine Learning', items: ['Regression & Classification', 'LSTM Time-Series', 'TensorFlow / Keras', 'Feature Engineering', 'RMSE & Loss Curves'] },
  { title: 'GenAI & NLP', items: ['BERT Fine-tuning', 'HuggingFace Transformers', 'Text Classification', 'NLP Preprocessing'] },
  { title: 'BI & Visualization', items: ['Power BI', 'DAX', 'Drill-through & Slicers', 'Excel', 'Power Query'] },
  { title: 'Databases & Cloud', items: ['SQLite', 'MongoDB', 'IBM Cloud'] },
  { title: 'Web & Frameworks', items: ['Django', 'Flask', 'Streamlit', 'React', 'Node.js', 'Tkinter'] },
  { title: 'Tools & Core CS', items: ['Git', 'GitHub', 'IBM SPSS', 'DSA', 'OOP', 'Statistics', 'Probability'] },
]

// ── Experience & Education ─────────────────────────────────────
export interface ExperienceItem {
  role: string; org: string; period: string; type: string
  summary: string; points: string[]; stack: string[]
  link?: { label: string; href: string }
}
export const experience: ExperienceItem[] = [
  {
    role: 'Data Analyst Intern', org: 'Amigo Sollutions', period: 'May 2026 — Jul 2026', type: 'Internship',
    summary: 'Built an interactive Titanic survival analytics report in Power BI — from raw rows to a five-page story.',
    points: [
      'Designed a 5-page, 45+ visual interactive Power BI report with KPI cards, gauges, donut and bar charts.',
      'Added drill-through action buttons, slicer filtering and custom DAX measures for survival KPIs.',
      'Cleaned and transformed the passenger dataset with Excel, Power Query and DAX, then explored it with EDA.',
    ],
    stack: ['Power BI', 'DAX', 'Power Query', 'Excel', 'EDA'],
    link: { label: 'Titanic Analytics Dashboard repo', href: 'https://github.com/DheerajMahapatra/Titanic-Analytics-Dashboard' },
  },
  {
    role: 'Data Science & ML Intern', org: 'YBI Foundation', period: 'Jun 2025 — Jul 2025', type: 'Internship',
    summary: 'Forecast AAPL stock prices with a two-layer LSTM trained on twenty years of market history.',
    points: [
      'Pulled 20 years of daily AAPL data — 5,030 trading days — with yfinance and scaled prices with MinMaxScaler.',
      'Built a 100-day lookback window (3,451 train / 1,479 test sequences) and a 2-layer LSTM (128 → 64 units) in TensorFlow / Keras.',
      'Reached a test RMSE of $18.56 on unscaled prices and visualised actual-versus-predicted curves.',
    ],
    stack: ['Python', 'TensorFlow / Keras', 'LSTM', 'yfinance', 'Pandas'],
    link: { label: 'YBI Foundation notebook', href: 'https://github.com/DheerajMahapatra/YBI_FOUNDATION' },
  },
]

export interface EducationItem { degree: string; school: string; period: string; detail: string }
export const education: EducationItem[] = [
  { degree: 'B.Tech, Computer Science & Engineering (AI & Data Science)', school: 'ARKA JAIN University, Jamshedpur', period: '2023 — 2027', detail: 'CGPA 9.26 / 10' },
  { degree: 'Senior Secondary (CBSE) · 12th Grade', school: 'Sant Nandlal Smriti Vidya Mandir', period: '2021 — 2023', detail: '77.4%' },
]

// ── Certifications & Achievements ──────────────────────────────
export interface Certification { kind: string; title: string; issuer: string; detail: string; featured?: boolean }
export const certifications: Certification[] = [
  { kind: 'Award', title: 'National Hackathon Winner', issuer: 'IBM · Coimbatore', detail: 'Won the national-level hackathon organised by IBM in Coimbatore.', featured: true },
  { kind: 'Program', title: 'IBM Data Science Program', issuer: 'IBM', detail: 'C++, Python, Predictive Analysis, Cloud Computing, Data Visualization and IBM SPSS.' },
  { kind: 'Certification', title: 'Machine Learning', issuer: 'NPTEL', detail: 'NPTEL Machine Learning certification, awarded with an Elite grade.' },
  { kind: 'Certification', title: 'Theory & Practice of Modern Cryptography', issuer: 'NPTEL', detail: 'NPTEL certification in modern cryptography — Elite + Silver.' },
  { kind: 'Certification', title: 'FutureSkills Prime — Python / Django', issuer: 'NASSCOM', detail: 'NASSCOM FutureSkills Prime certification in Python / Django — Gold grade, 97%.' },
  { kind: 'Cadet', title: "NCC 'B' Certificate — Grade 'A'", issuer: 'National Cadet Corps', detail: "NCC Cadet with a 'B' Certificate, Grade 'A' (2024 – 2025)." },
  { kind: 'Hackathon', title: 'Smart India Internal Hackathon (SIH 2025)', issuer: 'Team CodeDebuggers', detail: 'Participated in the Smart India Internal Hackathon (SIH-2025) with Team CodeDebuggers.' },
]

// ── Reading Queue ──────────────────────────────────────────────
// The shelf opens with Dheeraj's picks: Python + ML + Mahabharata,
// Ramayana, Gita, Hanuman Chalisa and Sanskrit. The remaining spines
// are well-known shelf staples for the same kind of reader.
export interface Book { title: string; author: string; category: string; color: string; h: number; w: number; light?: boolean }
export const books: Book[] = [
  { title: 'Computer Science with Python', author: 'Preeti Arora', category: 'Python', color: '#1d3557', h: 222, w: 46 },
  { title: 'Hands-On Machine Learning with Scikit-Learn & PyTorch', author: 'Aur\u00e9lien G\u00e9ron', category: 'Machine Learning', color: '#c1121f', h: 228, w: 50 },
  { title: 'Mahabharata', author: 'Ved Vyasa', category: 'Itihasa', color: '#7b2d26', h: 220, w: 44 },
  { title: 'Ramayana', author: 'Valmiki', category: 'Itihasa', color: '#2a6f4e', h: 212, w: 40 },
  { title: 'Bhagavad Gita', author: 'Ved Vyasa', category: 'Philosophy', color: '#e07a1f', h: 202, w: 36 },
  { title: 'Hanuman Chalisa', author: 'Tulsidas', category: 'Devotion', color: '#b91c1c', h: 190, w: 30 },
  { title: 'Sanskrit Swayam Shikshak', author: 'Pt. Shrikrishna Sharma', category: 'Sanskrit', color: '#f2cc8f', h: 200, w: 34, light: true },
  { title: 'Python for Data Analysis', author: 'Wes McKinney', category: 'Data Analysis', color: '#2a9d8f', h: 210, w: 38 },
  { title: 'Deep Learning with Python', author: 'Fran\u00e7ois Chollet', category: 'Deep Learning', color: '#3a0ca3', h: 206, w: 36 },
  { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', category: 'Systems', color: '#f4a261', h: 222, w: 46, light: true },
  { title: 'Storytelling with Data', author: 'Cole Nussbaumer Knaflic', category: 'Data Viz', color: '#141414', h: 208, w: 36 },
  { title: 'The Pragmatic Programmer', author: 'Hunt & Thomas', category: 'Engineering', color: '#f1c40f', h: 194, w: 32, light: true },
  { title: 'Clean Code', author: 'Robert C. Martin', category: 'Engineering', color: '#0b6e4f', h: 200, w: 34 },
  { title: 'Naked Statistics', author: 'Charles Wheelan', category: 'Statistics', color: '#fb8500', h: 190, w: 30 },
  { title: 'Thinking in Systems', author: 'Donella Meadows', category: 'Systems', color: '#b5651d', h: 200, w: 32 },
  { title: 'Atomic Habits', author: 'James Clear', category: 'Habits', color: '#ff4d1c', h: 200, w: 34 },
  { title: 'Deep Work', author: 'Cal Newport', category: 'Focus', color: '#457b9d', h: 196, w: 32 },
  { title: 'The Psychology of Money', author: 'Morgan Housel', category: 'Money', color: '#588157', h: 192, w: 30 },
  { title: 'Zero to One', author: 'Peter Thiel', category: 'Entrepreneurship', color: '#f4efe6', h: 186, w: 28, light: true },
  { title: 'The Design of Everyday Things', author: 'Don Norman', category: 'Design', color: '#264653', h: 198, w: 32 },
  { title: 'The Mom Test', author: 'Rob Fitzpatrick', category: 'Product', color: '#e9c46a', h: 178, w: 28, light: true },
  { title: 'Show Your Work', author: 'Austin Kleon', category: 'Creativity', color: '#6a4c93', h: 184, w: 28 },
]

// ── Soundtrack ─────────────────────────────────────────────────
// Six discs, played in this order:
//   01 Hanuman Chalisa  · 02 Sweethearts · 03 Mithe Alo
//   04 Zara Sa          · 05 Aadat       · 06 Hum Jee Lenge
//
// Each disc plays from `yt` (an official, embeddable YouTube
// upload) through the IFrame player. Drop MP3s into /public/audio
// (`track-01.mp3` … `track-06.mp3`) and `src` starts taking
// priority automatically (the player probes the file first).
// Without a file and without YouTube the deck falls back to a tiny
// synthesized riff built from `root` (Hz), `tempo` (BPM) and `scale`
// (semitone offsets).
//
// Note on 03: "Mithe Alo" (Cockpit, 2017) was never sung by Arijit
// Singh — it is Atif Aslam & Nikhita Gandhi's song. Atif's original
// recording was withdrawn after a copyright dispute, so the official
// full-length release on YouTube today is the recomposed Cockpit
// recording by Arnab Dutta & Paroma Dasgupta (Zee Music). Prefer a
// different rendition? Drop your own file at /audio/track-03.mp3.
export interface Track {
  title: string; artist: string; src: string; yt: string
  c1: string; c2: string; ink: string; art: string
  root: number; tempo: number; scale: number[]; length: number
}
export const tracks: Track[] = [
  { title: 'Hanuman Chalisa', artist: 'Rasraj Maharaj', src: '/audio/track-01.mp3', yt: 'N86zFLRGHVE', c1: '#ffb347', c2: '#d92e15', ink: '#fff7ea', art: 'HC', root: 146.8, tempo: 72, scale: [0, 1, 4, 5, 7, 8, 11, 12], length: 46 },
  { title: 'Sweethearts', artist: 'Radhika Das', src: '/audio/track-02.mp3', yt: '-M6Rzn01ds8', c1: '#ffb3c1', c2: '#b5175a', ink: '#fff0f3', art: 'SH', root: 174.6, tempo: 80, scale: [0, 2, 4, 7, 9, 12, 14, 16], length: 42 },
  { title: 'Mithe Alo', artist: 'Arnab Dutta & Paroma Dasgupta', src: '/audio/track-03.mp3', yt: 'AKZmDDR1A3M', c1: '#f7c66b', c2: '#1f5f6b', ink: '#fff8ec', art: 'MA', root: 146.8, tempo: 76, scale: [0, 2, 3, 7, 9, 12, 14], length: 302 },
  { title: 'Zara Sa', artist: 'KK', src: '/audio/track-04.mp3', yt: '-8C_2BBVWk8', c1: '#7fb2e5', c2: '#1c2f5e', ink: '#f2f7ff', art: 'ZS', root: 164.8, tempo: 82, scale: [0, 2, 4, 7, 9, 12, 14, 16], length: 308 },
  { title: 'Aadat', artist: 'Atif Aslam', src: '/audio/track-05.mp3', yt: 'BAg1L0gM1bg', c1: '#c79be8', c2: '#3a1b57', ink: '#f7f0ff', art: 'AD', root: 123.5, tempo: 74, scale: [0, 2, 3, 7, 10, 12, 15], length: 292 },
  { title: 'Hum Jee Lenge', artist: 'Mustafa Zahid', src: '/audio/track-06.mp3', yt: 'WYtmISG_piI', c1: '#f08a6a', c2: '#4a1414', ink: '#fff1ea', art: 'HJ', root: 110, tempo: 78, scale: [0, 2, 3, 5, 7, 8, 10, 12], length: 248 },
]

// ── Photo journal: ten chapters ────────────────────────────────
// Put images in /public/photos and set `photo` (e.g. '/photos/ch1.jpg').
// Empty `photo` = built-in illustrated scene (`art` picks the scene).
export interface Spread {
  n: string; stamp: string; title: string; note: string
  caption: string; sub: string; photo: string; art: string
  plate?: { name: string; sub: string }
}
export const spreads: Spread[] = [
  { n: '01', stamp: '01', title: 'A Work in Progress', note: 'Every portfolio starts as a pile of half-finished ideas. This one opens with the people who put up with mine.',
    plate: { name: 'Dheeraj Mahapatra', sub: 'A WORK IN PROGRESS · 2026' },
    caption: 'Home, Before the Code', sub: 'FAMILY ALBUM · WITH MY BROTHER', photo: '', art: 'family' },
  { n: '02', stamp: '02', title: 'The First Spark', note: 'Curiosity showed up early: taking things apart, wiring them back together, and learning that every question has a switch you can flip.',
    caption: 'Wires, Bulbs & Bad Ideas', sub: 'CHILDHOOD · ELECTRONICS KIT', photo: '', art: 'spark' },
  { n: '03', stamp: '03', title: 'Thinking in Code', note: 'Python made the computer feel like a notebook. From the first Turtle square to data science coursework, the loop was simple: try, break, fix, repeat.',
    caption: 'The First Working Script', sub: 'PYTHON · B.TECH CSE', photo: '', art: 'code' },
  { n: '04', stamp: '04', title: 'Built for Real People', note: 'The QR event system ran check-in, attendance and food verification for 700+ participants. The Excel Auto-Fill Bot taught me that software matters when it fits the tools people already use.',
    caption: 'Desk of a Builder', sub: 'QR EVENT SYSTEM · EXCEL BOT', photo: '', art: 'desk' },
  { n: '05', stamp: '05', title: 'Bots for the Boring Bits', note: 'Automation started as a small shortcut and turned into a habit: QR check-ins writing straight to Google Sheets, and Excel workbooks filling themselves in from JSON/XML responses.',
    caption: 'Repeatable, Reliable, Automated', sub: 'PYTHON · PYSIDE6 · OPENPYXL', photo: '', art: 'bot' },
  { n: '06', stamp: '06', title: 'Models That Learn', note: 'An LSTM trained on twenty years of prices, experiments tracked in MLflow, and a Random Forest that flags at-risk students before it is too late. Less about accuracy, more about the lifecycle.',
    caption: 'Training Night, Lights Dimmed', sub: 'LSTM · MLFLOW · RANDOM FOREST', photo: '', art: 'model' },
  { n: '07', stamp: '07', title: 'Hackathons & High Fives', note: 'Coimbatore, code, a 700-person QR event and a national win with IBM. The best prototypes are built when the clock is loud and the team is louder.',
    caption: 'Loud Halls, Louder Ideas', sub: 'IBM HACKATHON · COIMBATORE', photo: '', art: 'hackathon' },
  { n: '08', stamp: '08', title: 'Dashboards That Speak', note: 'Five pages, forty-five visuals and a lot of DAX. I learned to treat a dashboard like a story: one clear question per page, and a way for the reader to ask “why?”.',
    caption: 'The Titanic Report, Page by Page', sub: 'POWER BI · AMIGO SOLLUTIONS', photo: '', art: 'dashboard' },
  { n: '09', stamp: '09', title: 'Campus, Community & Code', note: 'Between labs and submissions there were late-night brainstorming sessions, project teams, NCC drills, presentations and the quiet corner of the library that always had a socket.',
    caption: 'A Regular Evening on Campus', sub: 'ARKA JAIN UNIVERSITY · FINAL YEAR', photo: '', art: 'campus' },
  { n: '10', stamp: '10', title: 'Still Being Written', note: 'Final year, CGPA 9.26 and a folder of projects I am proud of. The next chapter is a data science internship where the problems are real and the learning never stops.',
    caption: 'The Road Ahead', sub: 'OPEN TO DATA SCIENCE INTERNSHIPS · 2026', photo: '', art: 'horizon' },
]
