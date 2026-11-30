import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import {
  ArrowLeft,
  Eye,
  Radio,
  Fingerprint,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { getVisitedRecords } from '../utils/archiveState'
import '../styles/workshop.css'

const puppetImage = '/images/puppet-reference.jpg'
const horrorImage = '/images/horror-reference.jpg'

function Workshop() {
  const [puppetAwake, setPuppetAwake] = useState(false)
  const [radioOn, setRadioOn] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [derryLinked] = useState(() => getVisitedRecords().includes('derry'))

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fadeRef = useRef<number | null>(null)

  // ===== CINEMATIC ANIMATIONS =====
  useEffect(() => {
    gsap.fromTo(
      '.workshop-title',
      { opacity: 0, y: 35 },
      { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out' }
    )

    gsap.fromTo(
      '.scene-image',
      { opacity: 0, scale: 1.08 },
      { opacity: 1, scale: 1, duration: 2, ease: 'power2.out' }
    )

    gsap.to('.light-flicker', {
      opacity: 0.35,
      duration: 0.12,
      repeat: -1,
      yoyo: true,
      ease: 'rough',
      repeatDelay: 2.5,
    })
  }, [])

  // ===== WORKSHOP AMBIENCE SETUP =====
  useEffect(() => {
    const audio = new Audio(
      '/audio/a-slow-motor-hum-background-sound-effect.mp3'
    )

    audio.loop = true
    audio.volume = 0
    audioRef.current = audio

    return () => {
      if (fadeRef.current !== null) {
        clearInterval(fadeRef.current)
      }

      audio.pause()
      audio.currentTime = 0
      audioRef.current = null
    }
  }, [])

  // ===== SMOOTH SOUND CONTROL =====
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    // Clear any previous fade
    if (fadeRef.current !== null) {
      clearInterval(fadeRef.current)
      fadeRef.current = null
    }

    if (soundOn) {
      audio.play().catch(() => {
        console.log('Audio playback requires user interaction.')
      })

      fadeRef.current = window.setInterval(() => {
        audio.volume = Math.min(audio.volume + 0.025, 0.25)

        if (audio.volume >= 0.25 && fadeRef.current !== null) {
          clearInterval(fadeRef.current)
          fadeRef.current = null
        }
      }, 100)
    } else {
      fadeRef.current = window.setInterval(() => {
        audio.volume = Math.max(audio.volume - 0.025, 0)

        if (audio.volume <= 0) {
          audio.pause()

          if (fadeRef.current !== null) {
            clearInterval(fadeRef.current)
            fadeRef.current = null
          }
        }
      }, 100)
    }

    return () => {
      if (fadeRef.current !== null) {
        clearInterval(fadeRef.current)
        fadeRef.current = null
      }
    }
  }, [soundOn])

  return (
    <main className="workshop-page cinematic-workshop">

      {/* Background */}
      <div className="workshop-background">
        <img
          src={horrorImage}
          alt=""
          className="scene-image background-image"
        />
      </div>

      {/* Atmosphere */}
      <div className="workshop-grain" />
      <div className="workshop-vignette" />
      <div className="light-flicker" />
      <div className="workshop-fog fog-one" />
      <div className="workshop-fog fog-two" />

      {/* Navigation */}
      <header className="workshop-nav cinematic-nav">
        <Link to="/" className="workshop-brand">
          <ArrowLeft size={15} />
          LOST ARCHIVE
        </Link>

        <div className="workshop-status">
          <span className="status-dot" />
          {derryLinked ? 'RECORD 001 // LINKED: DERRY' : 'RECORD 001 // RESTRICTED'}
        </div>

        <button
          className="sound-toggle"
          onClick={() => setSoundOn(!soundOn)}
          aria-label="Toggle sound"
        >
          {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          {soundOn ? 'SOUND ON' : 'SOUND OFF'}
        </button>
      </header>

      {/* Story title */}
      <section className="workshop-title cinematic-title">
        <p>LOCATION / UNKNOWN</p>
        <h1>THE WORKSHOP</h1>
        <span>THE THINGS WE MADE NEVER STAYED STILL.</span>
        <span className="workshop-guide">
          HOW TO PLAY: CLICK SPECIMEN 01, RADIO 04-A, AND SEALED DRAWER BELOW TO UNCOVER 3 CLUES.
        </span>
      </section>

      {/* Main scene */}
      <section className="cinematic-scene">

        {/* Puppet */}
        <button
          className={`cinematic-puppet ${puppetAwake ? 'puppet-awake' : ''}`}
          onClick={() => setPuppetAwake(!puppetAwake)}
          aria-label="Inspect the puppet"
        >
          <img
            src={puppetImage}
            alt="An unsettling puppet left inside the workshop"
          />

          <span className="puppet-hover-text">
            {puppetAwake ? 'IT IS LOOKING BACK' : 'SPECIMEN 01'}
          </span>
        </button>

        {/* Interactive radio */}
        <button
          className={`haunted-radio ${radioOn ? 'radio-active' : ''}`}
          onClick={() => setRadioOn(!radioOn)}
          aria-label="Activate the radio"
        >
          <Radio size={23} />
          <span>{radioOn ? 'SIGNAL FOUND' : 'RADIO 04-A'}</span>
          <div className="radio-lights">
            <i />
            <i />
            <i />
          </div>
        </button>

        {/* Drawer */}
        <button
          className={`secret-drawer ${drawerOpen ? 'drawer-open' : ''}`}
          onClick={() => setDrawerOpen(!drawerOpen)}
          aria-label="Investigate the drawer"
        >
          <Fingerprint size={19} />
          <span>{drawerOpen ? 'DOCUMENT FOUND' : 'SEALED DRAWER'}</span>
        </button>

      </section>

      {/* Discoveries */}
      <section className="workshop-discoveries">

        {puppetAwake && (
          <div className="discovery-message">
            <Eye size={15} />
            <span>
              SPECIMEN 01 // OBSERVATION LOG
              <br />
              THE PUPPET WAS FACING THE WALL WHEN THE ROOM WAS SEALED.
              <br />
              NO ONE TURNED IT AROUND.
              <br />
              <strong>IT IS NOW FACING THE DOOR.</strong>
            </span>
          </div>
        )}

        {radioOn && (
          <div className="discovery-message radio-message">
            <Radio size={15} />
            <span>
              FREQUENCY / 04-A // UNKNOWN SOURCE
              <br />
              &quot;THE MASTER IS NOT INSIDE THE WORKSHOP.&quot;
              <br />
              &quot;HE HAS ALREADY LEFT.&quot;
              <br />
              <strong>&quot;HE IS WAITING IN DERRY.&quot;</strong>
            </span>
          </div>
        )}

        {drawerOpen && (
          <div className="discovery-message">
            <Fingerprint size={15} />
            <span>
              RECOVERED TRANSFER DOCUMENT // CLASSIFIED
              <br />
              SPECIMENS TRANSFERRED: 06
              <br />
              DESTINATION: DERRY, MAINE
              <br />
              CONTAINMENT STATUS: <strong>FAILED</strong>
              <br />
              PERSONNEL STATUS: <strong>UNKNOWN</strong>
            </span>
          </div>
        )}

      </section>

      {/* Progress */}
      <div className="workshop-progress">
        <span>INVESTIGATION</span>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${((Number(puppetAwake) +
                  Number(radioOn) +
                  Number(drawerOpen)) /
                  3) *
                100
                }%`,
            }}
          />
        </div>

        <span>
          {Number(puppetAwake) +
            Number(radioOn) +
            Number(drawerOpen)}
          /3
        </span>
      </div>

      {/* Hidden Ending */}
      {puppetAwake && radioOn && drawerOpen && (
        <div className="workshop-ending">
          <div className="ending-indicator">
            TRANSMISSION COMPLETE // WARNING
          </div>

          <h2>HE WAS NEVER THE PUPPET.</h2>

          <p>
            THE PUPPETS WERE HIS WAY OF FINDING YOU.
            <br />
            <br />
            SIX WERE SENT TO DERRY.
            <br />
            FIVE WERE ACCOUNTED FOR.
            <br />
            <strong>ONE WAS NEVER A PUPPET.</strong>
          </p>

          <div className="ending-coordinates">
            LOCATION TRACE // DERRY, MAINE
            <br />
            SIGNAL: ACTIVE
          </div>

          <Link to="/derry" className="ending-link">
            FOLLOW THE SIGNAL TO DERRY →
          </Link>
        </div>
      )}

      {/* Footer */}
      <footer className="workshop-footer cinematic-footer">
        <span>STATION 04-A</span>
        <span>DO NOT TURN YOUR BACK ON SPECIMEN 01.</span>
        <Link to="/">EXIT RECORD</Link>
      </footer>

    </main>
  )
}

export default Workshop