import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { gsap } from 'gsap'
import {
  ArrowLeft,
  Eye,
  FileWarning,
  Radio,
  Terminal,
  Fingerprint,
  RotateCcw
} from 'lucide-react'
import '../styles/notfound.css'

function NotFound() {
  const location = useLocation()

  const [investigated, setInvestigated] = useState(false)
  const [escaped, setEscaped] = useState(false)
  const [scanCount, setScanCount] = useState(0)
  const [transmission, setTransmission] = useState(false)

  const puppetRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    gsap.fromTo(
      '.error-scene',
      { opacity: 0, scale: 1.04 },
      { opacity: 1, scale: 1, duration: 1.5, ease: 'power2.out' }
    )

    gsap.fromTo(
      '.error-content',
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, delay: 0.4, duration: 1, ease: 'power2.out' }
    )
  }, [])

  const investigatePuppet = () => {
    setInvestigated(true)

    setScanCount((previous) => {
      const next = previous + 1

      if (next >= 4) {
        setTransmission(true)
      }

      return next
    })

    if (puppetRef.current) {
      gsap.fromTo(
        puppetRef.current,
        { x: -3, rotation: -1 },
        {
          x: 3,
          rotation: 1,
          duration: 0.08,
          repeat: 5,
          yoyo: true,
          ease: 'none',
          onComplete: () => {
            gsap.set(puppetRef.current, { x: 0, rotation: 0 })
          }
        }
      )
    }
  }

  const resetInvestigation = () => {
    setInvestigated(false)
    setEscaped(false)
    setScanCount(0)
    setTransmission(false)
  }

  return (
    <main className="notfound haunted-404">
      <div className="noise-overlay" />
      <div className="vignette" />

      {/* GAME HUD */}

      <header className="error-nav">
        <Link to="/" className="error-brand">
          <ArrowLeft size={14} />
          LOST ARCHIVE
        </Link>

        <span className="error-system">
          <Terminal size={13} />
          SECTOR 404 / UNAUTHORIZED
        </span>

        <span className="error-status">
          <span className="status-dot" />
          SIGNAL ACTIVE
        </span>
      </header>

      {/* ENVIRONMENT */}

      <section className="error-scene">
        <div className="error-room">
          <div className="error-wall" />
          <div className="error-light" />
          <div className="error-shadow" />

          {/* Puppet */}

          <button
            ref={puppetRef}
            className={`error-puppet ${investigated ? 'error-puppet-awake' : ''}`}
            onClick={investigatePuppet}
            aria-label={`Inspect the puppet. Investigation ${scanCount} of 4.`}
          >
            <div className="error-string string-a" />
            <div className="error-string string-b" />
            <div className="error-string string-c" />

            <div className="error-puppet-head">
              <div className="error-eye eye-a" />
              <div className="error-eye eye-b" />
              <div className="error-puppet-mouth" />
            </div>

            <div className="error-puppet-body" />
            <div className="error-puppet-arm arm-a" />
            <div className="error-puppet-arm arm-b" />
            <div className="error-puppet-leg leg-a" />
            <div className="error-puppet-leg leg-b" />
          </button>

          <div className="error-cabinet">
            <div className="error-cabinet-door" />
          </div>

          <div className="error-table" />

          {/* Interactive inspection prompt */}

          <div className="error-interaction-hint">
            <Fingerprint size={13} />
            {investigated ? 'ENTITY RECOGNIZED YOU' : 'AN OBJECT IS MOVING'}
          </div>

          <div className="error-scene-caption">
            <span>ROOM 004</span>
            <span>{investigated ? 'OBSERVATION RECIPROCATED' : 'DO NOT APPROACH'}</span>
          </div>
        </div>
      </section>

      {/* TERMINAL */}

      <section className="error-content">
        <div className="error-label">
          <FileWarning size={15} />
          <span>ARCHIVE BREACH / LOCATION UNRECOVERABLE</span>
        </div>

        <h1>404</h1>

        <h2>
          {transmission
            ? 'SIGNAL RECOVERED.'
            : investigated
              ? 'IT KNOWS YOU ARE HERE.'
              : 'YOU WERE NOT SUPPOSED TO FIND THIS.'}
        </h2>

        <p className="error-message">
          This address leads nowhere.
          <br />
          But something inside the archive is still alive.
        </p>

        {/* Requested path */}

        <div className="missing-path">
          <span>UNKNOWN COORDINATE</span>
          <code>{location.pathname}</code>
        </div>

        {/* SYSTEM DIAGNOSTICS */}

        <div className="error-diagnostics">
          <span>
            <Radio size={12} />
            ENTITY: {investigated ? 'AWAKE' : 'DORMANT'}
          </span>

          <span>
            <Terminal size={12} />
            SCAN: {scanCount}/4
          </span>

          <span>
            <Eye size={12} />
            {transmission ? 'TRANSMISSION UNLOCKED' : 'SIGNAL ENCRYPTED'}
          </span>
        </div>

        {/* Story progression */}

        {investigated && !transmission && (
          <div className="error-reveal">
            <span>RECOVERED FRAGMENT {scanCount}/4</span>

            <p>
              {scanCount === 1 && 'IT WAS HANGING HERE BEFORE THE ROOM EXISTED.'}
              {scanCount === 2 && 'THE STRINGS LEAD SOMEWHERE UNDER THE CITY.'}
              {scanCount === 3 && 'SOMETHING IN DERRY IS PULLING THEM.'}
            </p>

            <button className="error-rescan" onClick={investigatePuppet}>
              <Eye size={13} />
              INSPECT AGAIN
            </button>
          </div>
        )}

        {/* SECRET */}

        {transmission && (
          <div className="error-transmission">
            <div className="transmission-heading">
              <Radio size={15} />
              <span>INCOMING TRANSMISSION / SOURCE UNKNOWN</span>
            </div>

            <p className="transmission-message">
              &quot;THE PUPPET WAS NEVER THE MASTER.&quot;
            </p>

            <p className="transmission-subtext">
              THE STRINGS GO BELOW DERRY.
              <br />
              THE THING AT THE OTHER END KNOWS YOUR NAME.
            </p>

            <Link to="/derry" className="transmission-link">
              <span>FOLLOW SIGNAL / DERRY</span>
              <span>↗</span>
            </Link>

            <Link to="/workshop" className="transmission-link workshop-link">
              <span>RETURN TO THE WORKSHOP</span>
              <span>↗</span>
            </Link>
          </div>
        )}

        {/* ESCAPE */}

        <div className="error-actions">
          <Link to="/" className="return-button">
            <ArrowLeft size={15} />
            RETURN TO SAFETY
          </Link>

          <button
            className="error-escape"
            onClick={() => setEscaped(true)}
          >
            {escaped ? 'THE ARCHIVE REMEMBERS.' : 'ABANDON THIS SECTOR'}
          </button>
        </div>

        {escaped && (
          <div className="escape-message">
            <p>YOU MAY LEAVE. IT CANNOT.</p>
            <Link to="/">EXIT TO MAIN ARCHIVE ↗</Link>
          </div>
        )}

        <button className="error-reset" onClick={resetInvestigation}>
          <RotateCcw size={12} />
          RESET INVESTIGATION
        </button>

        <p className="error-warning">
          DO NOT LEAVE THE SPECIMEN UNOBSERVED.
        </p>
      </section>

      <footer className="error-footer">
        <span>LOST ARCHIVE / SYSTEM 004</span>
        <span>NOT EVERYTHING MISSING IS LOST.</span>
      </footer>
    </main>
  )
}

export default NotFound