import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight, Fingerprint, Volume2, VolumeX } from 'lucide-react'
import { checkAndMarkReturning, getVisitedRecords } from '../utils/archiveState'
import '../styles/home.css'

const ENTRANCE_KEY = 'lost-archive-entered'

function Home() {
  const [showEntrance, setShowEntrance] = useState(() => {
    try {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      return !reduced && sessionStorage.getItem(ENTRANCE_KEY) !== '1'
    } catch {
      return false
    }
  })
  const [entrancePhase, setEntrancePhase] = useState<'void' | 'signal' | 'fade'>('void')
  const [statusAnomaly, setStatusAnomaly] = useState(false)
  const [watcherActive, setWatcherActive] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [briefOpen, setBriefOpen] = useState(true)
  const [isReturning] = useState(() => checkAndMarkReturning())
  const [visited] = useState(() => getVisitedRecords())

  const audioRef = useRef<HTMLAudioElement | null>(null)

  const finishEntrance = () => {
    try {
      sessionStorage.setItem(ENTRANCE_KEY, '1')
    } catch {
      // Ignore storage errors
    }
    setShowEntrance(false)
  }

  // Brief 3-phase entrance on first session visit
  useEffect(() => {
    if (!showEntrance) return

    const t1 = window.setTimeout(() => setEntrancePhase('signal'), 420)
    const t2 = window.setTimeout(() => setEntrancePhase('fade'), 1350)
    const t3 = window.setTimeout(() => finishEntrance(), 1800)

    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [showEntrance])

  // Rare, deliberate unease flicker
  useEffect(() => {
    let resetTimer: number | undefined
    const interval = window.setInterval(() => {
      setStatusAnomaly(true)
      resetTimer = window.setTimeout(() => setStatusAnomaly(false), 240)
    }, 15000)

    return () => {
      window.clearInterval(interval)
      if (resetTimer !== undefined) window.clearTimeout(resetTimer)
    }
  }, [])

  // The Watcher: subtle response after 20s of inactivity
  useEffect(() => {
    let idleTimer = window.setTimeout(() => setWatcherActive(true), 20000)

    const resetIdle = () => {
      setWatcherActive(false)
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(() => setWatcherActive(true), 20000)
    }

    window.addEventListener('pointermove', resetIdle, { passive: true })
    window.addEventListener('keydown', resetIdle)

    return () => {
      window.clearTimeout(idleTimer)
      window.removeEventListener('pointermove', resetIdle)
      window.removeEventListener('keydown', resetIdle)
    }
  }, [])

  // Optional user-triggered archive drone
  useEffect(() => {
    const audio = new Audio('/audio/a-slow-motor-hum-background-sound-effect.mp3')
    audio.loop = true
    audio.volume = 0.14
    audioRef.current = audio

    return () => {
      audio.pause()
      audio.currentTime = 0
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (soundOn) {
      audio.play().catch(() => {})
    } else {
      audio.pause()
    }
  }, [soundOn])

  const workshopVisited = visited.includes('workshop')
  const derryVisited = visited.includes('derry')
  const discoveredCount = [workshopVisited, derryVisited].filter(Boolean).length

  return (
    <main className="home-page">
      <div className="noise-overlay" />
      <div className="vignette" />

      {showEntrance && (
        <div
          className={`archive-entrance phase-${entrancePhase}`}
          role="status"
          aria-live="polite"
        >
          <div className="entrance-scanline" />
          <div className="entrance-signal">
            <span className="entrance-dot" />
            <span>
              {entrancePhase === 'void'
                ? 'CONNECTING TO ARCHIVE...'
                : 'SIGNAL RECOVERED // FILE 000'}
            </span>
          </div>
          <button
            type="button"
            className="entrance-skip"
            onClick={finishEntrance}
          >
            SKIP
          </button>
        </div>
      )}

      <header className="archive-nav">
        <Link to="/" className="brand">
          <Fingerprint size={17} />
          <span>LOST ARCHIVE</span>
        </Link>

        <span className={`nav-status ${statusAnomaly ? 'nav-status-anomaly' : ''}`}>
          ARCHIVE STATUS <span className="status-dot" />{' '}
          {statusAnomaly ? 'WATCHING' : 'COMPROMISED'}
        </span>

        <div className="nav-right">
          <button
            type="button"
            className="home-sound-toggle"
            onClick={() => setSoundOn((prev) => !prev)}
            aria-label={soundOn ? 'Mute archive ambience' : 'Enable archive ambience'}
          >
            {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>{soundOn ? 'AUDIO ON' : 'AUDIO OFF'}</span>
          </button>
          <span className="nav-index">INDEX / 004</span>
        </div>
      </header>

      <section className="hero">
        <div className="hero-topline">
          <span>RECOVERED SYSTEM</span>
          <span>{isReturning ? 'SESSION / RECONNECTED' : 'EST. UNKNOWN'}</span>
        </div>

        <div className="hero-content">
          <p className="hero-eyebrow">SOME THINGS SHOULD REMAIN LOST</p>

          <h1>
            THE LOST
            <br />
            <span>ARCHIVE.</span>
          </h1>

          <p className="hero-description">
            Two locations disappeared from the records.
            <br />
            Neither should have been found.
          </p>

          <a href="#locations" className="explore-button">
            <span>ACCESS RECOVERED LOCATIONS</span>
            <ArrowUpRight size={16} />
          </a>
        </div>

        <div className={`hero-coordinate ${watcherActive ? 'watcher-active' : ''}`}>
          <span>RECORD 000</span>
          <span>
            {watcherActive
              ? 'STILL HERE?'
              : statusAnomaly
                ? 'SIGNAL NEARBY'
                : 'UNVERIFIED'}
          </span>
        </div>

        <div className="hero-bottom">
          <span>SCROLL TO INVESTIGATE</span>
          <ArrowDown size={16} />
        </div>
      </section>

      <section className="locations" id="locations">
        <div className="section-heading">
          <span>01 / RECOVERED LOCATIONS</span>
          <div className="section-heading-actions">
            {!briefOpen && (
              <button
                type="button"
                className="brief-reopen-btn"
                onClick={() => setBriefOpen(true)}
              >
                STORY &amp; RULES
              </button>
            )}
            <span>SELECT A RECORD</span>
          </div>
        </div>

        {briefOpen && (
          <div className="archive-briefing">
            <div className="briefing-header">
              <strong>CASE BRIEFING // HOW TO PLAY</strong>
              <button
                type="button"
                className="brief-ok-btn"
                onClick={() => setBriefOpen(false)}
              >
                OK, GOT IT
              </button>
            </div>
            <p className="briefing-story">
              <strong>THE STORY:</strong> Station 04-A vanished after transferring a cursed marionette from <strong>The Workshop</strong> to <strong>Derry, Maine</strong>—where something beneath the sewer still pulls the strings.
            </p>
            <div className="briefing-rules">
              <span><strong>1. THE WORKSHOP:</strong> Click Specimen 01, Radio 04-A &amp; Sealed Drawer (3 clues).</span>
              <span><strong>2. THE DRAIN (DERRY):</strong> Follow the balloon → ritual mark → sewer drain.</span>
              <span><strong>3. LOST SIGNALS (404):</strong> Visit any broken URL &amp; tune the 40.4 MHz receiver.</span>
            </div>
          </div>
        )}

        <div className="location-grid">
          <Link to="/workshop" className="location-card workshop-card">
            <div className="card-image workshop-image">
              <img
                src="/images/puppet-reference.jpg"
                alt=""
                className="card-evidence-photo workshop-photo"
                loading="lazy"
              />
              <div className="workshop-light" />
              <span className="card-number">
                {workshopVisited ? 'RECORD 001 // ACCESSED' : 'RECORD 001'}
              </span>
              <span className="card-danger">DO NOT HANDLE</span>
            </div>

            <div className="card-info">
              <div>
                <p className="card-category">LOCATION / UNKNOWN</p>
                <h2>THE WORKSHOP</h2>
                <p>Something here learned how to move.</p>
              </div>
              <ArrowUpRight size={20} />
            </div>
          </Link>

          <Link to="/derry" className="location-card derry-card">
            <div className="card-image derry-image">
              <img
                src="/images/Pennywise.jpg"
                alt=""
                className="card-evidence-photo derry-photo"
                loading="lazy"
              />
              <div className="derry-haze" />
              <span className="card-number">
                {derryVisited ? 'RECORD 002 // ACCESSED' : 'RECORD 002'}
              </span>
              <span className="card-danger">DO NOT APPROACH</span>
            </div>

            <div className="card-info">
              <div>
                <p className="card-category">LOCATION / DERRY, MAINE</p>
                <h2>THE DRAIN</h2>
                <p>It has been waiting for someone.</p>
              </div>
              <ArrowUpRight size={20} />
            </div>
          </Link>
        </div>

        <div className="archive-note">
          <span className="note-marker">!</span>
          <p>
            {discoveredCount === 2
              ? 'Both recovered records have been accessed. A third sector remains outside the index.'
              : 'Two records have been recovered. A third remains deliberately concealed. Accessing either location may alter the archive.'}
          </p>
        </div>
      </section>

      <footer className="archive-footer">
        <span>THE LOST ARCHIVE © 2026</span>
        <span>NOT EVERYTHING MISSING IS LOST.</span>
        <div className="footer-links">
          <Link to="/guestbook">THE LOST TRANSMISSIONS ↗</Link>
          <Link to="/missing-record-404">OPEN THE MISSING RECORD ↗</Link>
        </div>
      </footer>
    </main>
  )
}

export default Home