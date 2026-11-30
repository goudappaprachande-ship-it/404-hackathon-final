import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Volume2, VolumeX, RotateCcw } from 'lucide-react'
import { gsap } from 'gsap'
import '../styles/derry.css'

function Derry() {
  const [stage, setStage] = useState(0)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [showRecord, setShowRecord] = useState(false)

  const rainRef = useRef<HTMLAudioElement | null>(null)
  const humRef = useRef<HTMLAudioElement | null>(null)

  // AUDIO
  useEffect(() => {
    const rain = new Audio('/audio/soundreality-rain-thunder.mp3')
    const hum = new Audio(
      '/audio/creepy-girl-haunting-hum-creepy-female-tone.mp3'
    )

    rain.loop = true
    rain.volume = 0.35

    hum.loop = false
    hum.volume = 0.55

    rainRef.current = rain
    humRef.current = hum

    return () => {
      rain.pause()
      hum.pause()
      rain.currentTime = 0
      hum.currentTime = 0
    }
  }, [])

  useEffect(() => {
    if (soundEnabled) {
      rainRef.current?.play().catch(() => { })
    } else {
      rainRef.current?.pause()
      humRef.current?.pause()
    }
  }, [soundEnabled])

  // STAGE TRANSITIONS
  useEffect(() => {
    if (stage === 1) {
      gsap.fromTo(
        '.derry-balloon',
        { x: 0, y: 0 },
        { x: 90, y: -35, duration: 2.5, ease: 'power2.inOut' }
      )
    }

    if (stage === 2) {
      gsap.fromTo(
        '.street-ritual',
        { opacity: 0, scale: 0.65, rotation: -20 },
        { opacity: 1, scale: 1, rotation: 0, duration: 2, ease: 'power3.out' }
      )
    }

    if (stage === 3) {
      gsap.fromTo(
        '.sewer',
        { scale: 0.8, filter: 'brightness(0.2)' },
        { scale: 1, filter: 'brightness(1)', duration: 2, ease: 'power3.out' }
      )

      if (soundEnabled && humRef.current) {
        humRef.current.currentTime = 0
        humRef.current.play().catch(() => { })
      }
    }

    if (stage === 4) {
      gsap.fromTo(
        '.pennywise-presence',
        { opacity: 0, scale: 1.15, y: 40 },
        { opacity: 1, scale: 1, y: 0, duration: 2.4, ease: 'power3.out' }
      )

      gsap.fromTo(
        '.reveal-caption',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, delay: 1.8, duration: 1.5 }
      )
    }
  }, [stage, soundEnabled])

  const reset = () => {
    setStage(0)
    setShowRecord(false)

    if (humRef.current) {
      humRef.current.pause()
      humRef.current.currentTime = 0
    }

    gsap.killTweensOf('.derry-balloon')
    gsap.killTweensOf('.pennywise-presence')
  }

  return (
    <main className={`derry-cinema stage-${stage}`}>
      {/* ATMOSPHERE */}
      <div className="cinema-sky" />
      <div className="cinema-street" />
      <div className="cinema-lamp lamp-left" />
      <div className="cinema-lamp lamp-right" />
      <div className="cinema-fog fog-one" />
      <div className="cinema-fog fog-two" />
      <div className="cinema-rain" />
      <div className="cinema-grain" />
      <div className="cinema-vignette" />

      {/* NAVIGATION */}
      <header className="cinema-nav">
        <Link to="/" className="cinema-back">
          <ArrowLeft size={14} />
          <span>THE LOST ARCHIVE</span>
        </Link>

        <div className="cinema-location">
          <span>REC / 002</span>
          <span>DERry, MAINE</span>
        </div>

        <button
          className="cinema-audio"
          onClick={() => setSoundEnabled(!soundEnabled)}
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          {soundEnabled ? 'SOUND ON' : 'SOUND OFF'}
        </button>
      </header>

      {/* OPENING */}
      {stage === 0 && (
        <section className="cinema-opening">
          <span className="opening-overline">INCIDENT FILE / 002</span>
          <h1>DERRY</h1>
          <p>THE RAIN NEVER STOPPED.</p>

          <button
            className="enter-derry"
            onClick={() => setStage(1)}
          >
            ENTER THE STREET
            <span>↓</span>
          </button>
        </section>
      )}

      {/* ENVIRONMENT */}
      <section className="cinema-environment">
        {/* STREET DETAILS */}
        <div className="street-horizon" />
        <div className="street-reflection" />
        <div className="street-puddle puddle-one" />
        <div className="street-puddle puddle-two" />

        {/* BALLOON */}
        {stage >= 1 && stage < 4 && (
          <button
            className={`derry-balloon ${stage >= 2 ? 'balloon-stilled' : ''}`}
            onClick={() => stage === 1 && setStage(2)}
            aria-label="Touch the red balloon"
          >
            <span className="balloon-body">
              <span className="balloon-shine" />
            </span>
            <span className="balloon-knot" />
            <span className="balloon-string" />
            {stage === 1 && (
              <span className="balloon-whisper">COME CLOSER</span>
            )}
          </button>
        )}

        {/* RITUAL APPEARS IN STREET */}
        {stage >= 2 && (
          <div className={`street-ritual ${stage >= 3 ? 'ritual-burning' : ''}`}>
            <svg viewBox="0 0 500 500">
              <circle cx="250" cy="250" r="220" />
              <circle cx="250" cy="250" r="185" />
              <circle cx="250" cy="250" r="120" />
              <polygon points="250,30 440,360 60,360" />
              <polygon points="250,470 60,140 440,140" />
              <path d="M250 30 L250 470 M30 250 L470 250 M95 95 L405 405 M405 95 L95 405" />
              <circle cx="250" cy="250" r="35" />
            </svg>

            {stage === 2 && (
              <button
                className="ritual-trigger"
                onClick={() => setStage(3)}
              >
                THE MARK IS WATCHING
              </button>
            )}
          </div>
        )}

        {/* SEWER */}
        {stage >= 3 && (
          <button
            className="sewer"
            onClick={() => {
              setStage(4)
              if (soundEnabled && humRef.current) {
                humRef.current.currentTime = 0
                humRef.current.play().catch(() => { })
              }
            }}
            aria-label="Look into the sewer"
          >
            <span className="sewer-mouth" />
            <span className="sewer-bars">
              {Array.from({ length: 9 }).map((_, i) => (
                <i key={i} />
              ))}
            </span>
            <span className="sewer-eyes">
              <i />
              <i />
            </span>
            {stage === 3 && (
              <span className="sewer-prompt">LOOK INSIDE</span>
            )}
          </button>
        )}

        {/* PENNYWISE REVEAL */}
        {stage >= 4 && (
          <div className="pennywise-presence">
            <div className="pennywise-redlight" />
            <img
              src="/images/Pennywise.jpg"
              alt="The entity beneath Derry"
              className="pennywise-cinema-image"
            />

            <div className="reveal-caption">
              <span>YOU FOUND ME.</span>
              <h2>WE ALL FLOAT<br />DOWN HERE.</h2>
            </div>
          </div>
        )}
      </section>

      {/* STORY TEXT */}
      {stage === 1 && (
        <div className="cinema-narrative">
          <span>THE STREET IS EMPTY.</span>
          <p>Except for one thing.</p>
        </div>
      )}

      {stage === 2 && (
        <div className="cinema-narrative">
          <span>IT WASN'T TIED TO ANYTHING.</span>
          <p>Something beneath the street is waking up.</p>
        </div>
      )}

      {stage === 3 && (
        <div className="cinema-narrative">
          <span>THE RAIN HAS STOPPED.</span>
          <p>But you can still hear something breathing.</p>
        </div>
      )}

      {stage === 4 && !showRecord && (
        <button
          className="recover-record"
          onClick={() => setShowRecord(true)}
        >
          RECOVER THE DOCUMENT
        </button>
      )}

      {/* FINAL DOCUMENT */}
      {showRecord && (
        <div className="derry-document">
          <div className="document-inner">
            <span className="document-classification">
              █ CLASSIFIED / RECOVERED
            </span>

            <h2>THE DERRY TRANSFER</h2>

            <div className="document-rule" />

            <p>
              A specimen was transferred from the workshop.
              <br />
              <br />
              Destination: Derry, Maine.
              <br />
              <br />
              Retrieval was requested.
              <br />
              Retrieval was denied.
            </p>

            <strong>
              THE ENTITY WAS NEVER CONTAINED.
              <br />
              IT WAS WAITING.
            </strong>

            <span className="document-stamp">TRANSFER / CONFIRMED</span>

            <div className="document-actions">
              <Link to="/workshop">RETURN TO STATION 04-A</Link>

              <button onClick={reset}>
                <RotateCcw size={13} />
                REVISIT DERRY
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="cinema-footer">
        <span>THE LOST ARCHIVE</span>
        <span>RECORD / 002</span>
      </footer>

      {/* FINAL FLASH */}
      {stage >= 4 && <div className="pennywise-flash" />}
    </main>
  )
}

export default Derry