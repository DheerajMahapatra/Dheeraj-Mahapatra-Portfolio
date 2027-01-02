import Preloader from './components/Preloader'
import TopBar from './components/TopBar'
import Hero from './components/Hero'
import About from './components/About'
import Timeline from './components/Timeline'
import Projects from './components/Projects'
import Experience from './components/Experience'
import Skills from './components/Skills'
import Bookshelf from './components/Bookshelf'
import Turntable from './components/Turntable'
import Flipbook from './components/Flipbook'
import Certifications from './components/Certifications'
import ContactDock from './components/ContactDock'
import Footer from './components/Footer'
import { SoundtrackProvider } from './lib/SoundtrackContext'

export default function App() {
  return (
    <SoundtrackProvider>
      <a href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:font-mono focus:text-[11px] focus:tracking-[.16em] focus:text-paper">
        SKIP TO CONTENT ↓
      </a>
      <Preloader />
      <TopBar />
      <Hero />
      <About />
      <main className="red-canvas on-red relative">
        <Timeline />
        <Projects />
        <Experience />
        <Skills />
        <Bookshelf />
        <Turntable />
        <Flipbook />
        <Certifications />
        <ContactDock />
      </main>
      <Footer />
    </SoundtrackProvider>
  )
}
