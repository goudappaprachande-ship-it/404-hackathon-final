import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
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

const destinations = [
  {
    path: '/',
    name: 'MAIN ARCHIVE',
    description: 'Return to the beginning',
    aliases: ['home', 'main', 'archive', 'index', 'lostarchive']
  },
  {
    path: '/workshop',
    name: 'THE WORKSHOP',
    description: 'Investigate the unknown',
    aliases: ['workshop', 'workshp', 'workshoproom', 'work', 'wrkshop']
  },
  {
    path: '/derry',
    name: 'DERRY',
    description: 'Follow the signal',
    aliases: ['derry', 'dery', 'derr', 'city', 'pennywise']
  }
]

function getSimilarity(a: string, b: string) {
  const longer = a.length >= b.length ? a : b
  const shorter = a.length >= b.length ? b : a

  if (longer.length === 0) return 1

  const matrix = Array.from(
    { length: shorter.length + 1 },
    () => Array(longer.length + 1).fill(0)
  )

  for (let i = 0; i <= shorter.length; i++) matrix[i][0] = i
  for (let j = 0; j <= longer.length; j++) matrix[0][j] = j

  for (let i = 1; i <= shorter.length; i++) {
    for (let j = 1; j <= longer.length; j++) {
      const cost = shorter[i - 1] === longer[j - 1] ? 0 : 1

      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
      matrix[i - 1][j - 1] + cost
      )
    }
  }

  return 1 - matrix[shorter.length][longer.length] / longer.length
}

function findRouteSuggestions(pathname: string) {
  const segments = pathname
    .toLowerCase()
    .replace(/[^a-z0-9/]/g, '')
    .split('/')
    .filter(Boolean)

  const query = segments.length > 0 ? segments : ['']

  const ranked = destinations.map((destination) => {
    const score = Math.max(
      ...query.flatMap((segment) =>
        destination.aliases.map((alias) => getSimilarity(segment, alias))
      )
    )

    return { ...destination, score }
  })

  const best = ranked.sort((a, b) => b.score - a.score)

  // Only show a single intelligent match when confidence is high.
  if (best[0].score >= 0.55) {
    return [best[0]]
  }

  // Otherwise provide safe destinations.
  return destinations
}

function getHeadline(language: 'en' | 'hi' | 'kn', investigated: boolean, transmission: boolean) {
  if (language === 'hi') {
    if (transmission) return 'सिग्नल मिल गया।'
    if (investigated) return 'इसे पता है कि आप यहाँ हैं।'
    return 'आपको यहाँ नहीं आना था।'
  }

  if (language === 'kn') {
    if (transmission) return 'ಸಿಗ್ನಲ್ ಪತ್ತೆಯಾಗಿದೆ.'
    if (investigated) return 'ನೀವು ಇಲ್ಲಿರುವುದು ಅದಕ್ಕೆ ತಿಳಿದಿದೆ.'
    return 'ನೀವು ಇಲ್ಲಿ ಇರಬೇಕಾಗಿರಲಿಲ್ಲ.'
  }

  if (transmission) return 'SIGNAL RECOVERED.'
  if (investigated) return 'IT KNOWS YOU ARE HERE.'
  return 'YOU WERE NOT SUPPOSED TO FIND THIS.'
}

function NotFound() {
  const location = useLocation()
  const navigate = useNavigate()

  const [investigated, setInvestigated] = useState(false)
  const [escaped, setEscaped] = useState(false)
  const [scanCount, setScanCount] = useState(0)
  const [transmission, setTransmission] = useState(false)
  const [language, setLanguage] = useState<'en' | 'hi' | 'kn'>('en')
  const [frequency, setFrequency] = useState(39.2)
  const [redirectSeconds, setRedirectSeconds] = useState<number | null>(null)
  const [redirectCancelled, setRedirectCancelled] = useState(false)

  const puppetRef = useRef<HTMLButtonElement>(null)

  const signalDistance = Math.abs(frequency - 40.4)
  const isSignalNear = signalDistance > 0.05 && signalDistance <= 0.5
  const isSignalLocked = signalDistance <= 0.05

  const adjustFrequency = (delta: number) => {
    setFrequency((prev) => {
      const next = Math.round((prev + delta) * 10) / 10
      return Math.min(42.0, Math.max(38.0, next))
    })
  }

  const suggestions = findRouteSuggestions(location.pathname)
  const hasExactSuggestion = suggestions.length === 1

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
      if (previous >= 4) return 4
    
      const next = previous + 1
    
      if (next === 4) {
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

  useEffect(() => {
    if ((isSignalLocked || transmission) && !redirectCancelled) {
      setRedirectSeconds(4)
    } else if (!isSignalLocked && !transmission) {
      setRedirectSeconds(null)
    }
  }, [isSignalLocked, transmission, redirectCancelled])

  useEffect(() => {
    if (redirectSeconds === null) return
    if (redirectSeconds <= 0) {
      navigate('/')
      return
    }

    const timer = window.setTimeout(() => {
      setRedirectSeconds((prev) => (prev !== null ? prev - 1 : null))
    }, 1000)

    return () => window.clearTimeout(timer)
  }, [redirectSeconds, navigate])

  const resetInvestigation = () => {
    setInvestigated(false)
    setEscaped(false)
    setScanCount(0)
    setTransmission(false)
    setFrequency(39.2)
    setRedirectSeconds(null)
    setRedirectCancelled(false)
  }

  return (
    <main className="notfound haunted-404">
      <div className="noise-overlay" />
      <div className="vignette" />

      {/* GAME HUD */}

      <header className="error-nav">
  <Link to="/" className="error-brand">
    <ArrowLeft size={14} />
    {language === 'en'
      ? 'LOST ARCHIVE'
      : language === 'hi'
        ? 'खोया हुआ संग्रह'
        : 'ಕಳೆದುಹೋದ ಆರ್ಕೈವ್'}
  </Link>

  <span className="error-system">
    <Terminal size={13} />
    {language === 'en'
      ? 'SECTOR 404 / UNAUTHORIZED'
      : language === 'hi'
        ? 'क्षेत्र 404 / अनधिकृत'
        : 'ವಲಯ 404 / ಅನಧಿಕೃತ'}
  </span>

  <span className="error-status">
    <span className="status-dot" />
    {language === 'en'
      ? 'SIGNAL ACTIVE'
      : language === 'hi'
        ? 'संकेत सक्रिय'
        : 'ಸಂಕೇತ ಸಕ್ರಿಯ'}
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
  {language === 'en'
    ? investigated ? 'ENTITY RECOGNIZED YOU' : 'AN OBJECT IS MOVING'
    : language === 'hi'
      ? investigated ? 'इकाई ने आपको पहचान लिया' : 'एक वस्तु हिल रही है'
      : investigated ? 'ಅದು ನಿಮ್ಮನ್ನು ಗುರುತಿಸಿದೆ' : 'ಒಂದು ವಸ್ತು ಚಲಿಸುತ್ತಿದೆ'}
</div>

<div className="error-scene-caption">
  <span>
    {language === 'en'
      ? 'ROOM 004'
      : language === 'hi'
        ? 'कमरा 004'
        : 'ಕೊಠಡಿ 004'}
  </span>

  <span>
    {language === 'en'
      ? investigated ? 'OBSERVATION RECIPROCATED' : 'DO NOT APPROACH'
      : language === 'hi'
        ? investigated ? 'उसने भी आपको देख लिया' : 'पास मत जाएँ'
        : investigated ? 'ಅದು ನಿಮ್ಮನ್ನೂ ಗಮನಿಸಿದೆ' : 'ಹತ್ತಿರ ಹೋಗಬೇಡಿ'}
  </span>
</div>
        </div>
      </section>

      {/* TERMINAL */}

      <section className="error-content">
      <div className="error-label">
  <FileWarning size={15} />
  <span>
    {language === 'en'
      ? 'ARCHIVE BREACH / LOCATION UNRECOVERABLE'
      : language === 'hi'
        ? 'अभिलेख उल्लंघन / स्थान अनुपलब्ध'
        : 'ಆರ್ಕೈವ್ ಉಲ್ಲಂಘನೆ / ಸ್ಥಳ ಪತ್ತೆಯಾಗಿಲ್ಲ'}
  </span>
</div>

        <h1>404</h1>

        <h2 key={language}>
  {getHeadline(language, investigated, transmission)}
</h2>

<p className="error-message">
  {language === 'en'
    ? 'This address leads nowhere. But something inside the archive is still alive.'
    : language === 'hi'
      ? 'यह पता कहीं नहीं जाता। लेकिन संग्रह के भीतर कुछ अभी भी जीवित है।'
      : 'ಈ ವಿಳಾಸ ಎಲ್ಲಿಗೂ ಕರೆದೊಯ್ಯುವುದಿಲ್ಲ. ಆದರೆ ಆರ್ಕೈವ್‌ನೊಳಗೆ ಏನೋ ಇನ್ನೂ ಜೀವಂತವಾಗಿದೆ.'}
</p>

<div className="error-story-brief">
  <p>
    {language === 'en'
      ? <><strong>THE STORY:</strong> The Puppet Master built cursed marionettes in Station 04-A and sent them to <strong>Derry, Maine</strong>—where something beneath the sewer still pulls the strings.</>
      : language === 'hi'
        ? <><strong>कहानी:</strong> पपेट मास्टर ने स्टेशन 04-A में शापित कठपुतलियाँ बनाईं और उन्हें <strong>डेरी, मेन</strong> भेज दिया—जहाँ सीवर के नीचे कोई चीज़ अब भी धागे खींचती है।</>
        : <><strong>ಕಥೆ:</strong> ಪಪೆಟ್ ಮಾಸ್ಟರ್ ಸ್ಟೇಷನ್ 04-A ನಲ್ಲಿ ಶಾಪಗ್ರಸ್ತ ಗೊಂಬೆಗಳನ್ನು ತಯಾರಿಸಿ ಅವುಗಳನ್ನು <strong>ಡೆರಿ, ಮೇನ್</strong> ಗೆ ಕಳುಹಿಸಿದನು—ಅಲ್ಲಿ ಒಳಚರಂಡಿಯ ಕೆಳಗೆ ಏನೋ ಇನ್ನೂ ದಾರಗಳನ್ನು ಎಳೆಯುತ್ತಿದೆ.</>}
  </p>
  <p className="story-rule">
    {language === 'en'
      ? <><strong>HOW TO SOLVE:</strong> Click the Puppet <strong>4 times</strong> OR tune the receiver below to <strong>40.4 MHz</strong> to unlock &amp; redirect home.</>
      : language === 'hi'
        ? <><strong>कैसे सुलझाएँ:</strong> घर लौटने का रास्ता खोलने के लिए कठपुतली पर <strong>4 बार</strong> क्लिक करें या नीचे रिसीवर को <strong>40.4 MHz</strong> पर सेट करें।</>
        : <><strong>ಹೇಗೆ ಬಿಡಿಸುವುದು:</strong> ಮನೆಗೆ ಮರಳುವ ದಾರಿ ತೆರೆಯಲು ಗೊಂಬೆಯ ಮೇಲೆ <strong>4 ಬಾರಿ</strong> ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ ಕೆಳಗಿನ ರಿಸೀವರ್ ಅನ್ನು <strong>40.4 MHz</strong> ಗೆ ಹೊಂದಿಸಿ.</>}
  </p>
</div>

<div className="error-top-actions">
  <Link to="/" className="error-top-home">
    <ArrowLeft size={15} />
    {language === 'en'
      ? 'BACK TO HOME ARCHIVE'
      : language === 'hi'
        ? 'मुख्य संग्रह पर लौटें'
        : 'ಮುಖ್ಯ ಆರ್ಕೈವ್‌ಗೆ ಹಿಂತಿರುಗಿ'}
  </Link>
</div>

{redirectSeconds !== null && (
  <div className="error-redirect-banner" role="status">
    <span>
      {language === 'en'
        ? `SIGNAL RECOVERED — REDIRECTING HOME IN ${redirectSeconds}s`
        : language === 'hi'
          ? `सिग्नल मिल गया — ${redirectSeconds}s में होम पेज पर जा रहे हैं`
          : `ಸಿಗ್ನಲ್ ಸಿಕ್ಕಿದೆ — ${redirectSeconds}s ನಲ್ಲಿ ಹೋಮ್ ಪೇಜ್‌ಗೆ ಮರುನಿರ್ದೇಶಿಸಲಾಗುತ್ತಿದೆ`}
    </span>
    <div className="redirect-actions">
      <Link to="/" className="redirect-now-btn">
        {language === 'en' ? 'GO HOME NOW ↗' : language === 'hi' ? 'अभी जाएँ ↗' : 'ಈಗಲೇ ಹೋಗಿ ↗'}
      </Link>
      <button
        type="button"
        className="redirect-stay-btn"
        onClick={() => {
          setRedirectCancelled(true)
          setRedirectSeconds(null)
        }}
      >
        {language === 'en' ? 'STAY' : language === 'hi' ? 'यहीं रुकें' : 'ಇಲ್ಲಿಯೇ ಇರಿ'}
      </button>
    </div>
  </div>
)}
{/* LANGUAGE SELECTOR */}
<div className="error-language-selector">
  <span>LANGUAGE / भाषा / ಭಾಷೆ</span>

  <div className="error-language-options">
    <button
      className={language === 'en' ? 'active' : ''}
      onClick={() => setLanguage('en')}
    >
      EN
    </button>

    <button
      className={language === 'hi' ? 'active' : ''}
      onClick={() => setLanguage('hi')} >
      HI
    </button>

    <button
      className={language === 'kn' ? 'active' : ''}
      onClick={() => setLanguage('kn')}
    >
      KN
    </button>
  </div>
</div>

        {/* Requested path */}
        <div className="missing-path">
  <span>
    {language === 'en'
      ? 'UNKNOWN COORDINATE'
      : language === 'hi'
        ? 'अज्ञात स्थान'
        : 'ಅಜ್ಞಾತ ಸ್ಥಳ'}
  </span>
  <code>{location.pathname}</code>
</div>

       {/* ROUTE RECOVERY */}

<div className="error-route-recovery">
  <div className="error-route-heading">
    <span className="error-route-indicator">◉</span>
    {language === 'en'
      ? 'ARCHIVE RECOVERY / ROUTE TRACE'
      : language === 'hi'
        ? 'अभिलेख पुनर्प्राप्ति / मार्ग खोज'
        : 'ಆರ್ಕೈವ್ ಮರುಪಡೆಯುವಿಕೆ / ಮಾರ್ಗ ಹುಡುಕಾಟ'}
  </div>

  <p className="error-route-intro">
    {language === 'en'
      ? hasExactSuggestion
        ? 'A familiar signal was detected. The archive remembers this location.'
        : 'No matching signal found. The archive can still guide you.'
      : language === 'hi'
        ? hasExactSuggestion
          ? 'एक परिचित संकेत मिला। संग्रह को यह स्थान याद है।'
          : 'कोई मेल खाता संकेत नहीं मिला। संग्रह फिर भी आपका मार्गदर्शन कर सकता है।'
        : hasExactSuggestion
          ? 'ಪರಿಚಿತ ಸಂಕೇತ ಪತ್ತೆಯಾಗಿದೆ. ಆರ್ಕೈವ್‌ಗೆ ಈ ಸ್ಥಳ ನೆನಪಿದೆ.'
          : 'ಹೊಂದಾಣಿಕೆಯ ಸಂಕೇತ ಕಂಡುಬಂದಿಲ್ಲ. ಆರ್ಕೈವ್ ಇನ್ನೂ ನಿಮಗೆ ದಾರಿ ತೋರಿಸಬಹುದು.'}
  </p>

  <div className="error-route-list">
    {suggestions.map((destination) => (
      <Link
        key={destination.path}
        to={destination.path}
        className="error-route-link"
      >
        <div>
          <span>
            {language === 'en'
              ? destination.name
              : destination.path === '/'
                ? language === 'hi'
                  ? 'मुख्य संग्रह'
                  : 'ಮುಖ್ಯ ಆರ್ಕೈವ್'
                : destination.path === '/workshop'
                  ? language === 'hi'
                    ? 'कार्यशाला'
                    : 'ಕಾರ್ಯಾಗಾರ'
                  : language === 'hi'
                    ? 'डेरी'
                    : 'ಡೆರಿ'}
          </span>

          <small>
            {language === 'en'
              ? destination.description
              : destination.path === '/'
                ? language === 'hi'
                  ? 'शुरुआत पर लौटें'
                  : 'ಆರಂಭಕ್ಕೆ ಹಿಂತಿರುಗಿ'
                : destination.path === '/workshop'
                  ? language === 'hi'
                    ? 'अज्ञात की जाँच करें'
                    : 'ಅಜ್ಞಾತವನ್ನು ತನಿಖೆ ಮಾಡಿ'
                  : language === 'hi'
                    ? 'संकेत का पीछा करें'
                    : 'ಸಂಕೇತವನ್ನು ಅನುಸರಿಸಿ'}
          </small>
        </div>

        <span className="error-route-arrow">↗</span>
      </Link>
    ))}
  </div>
</div>

        {/* SYSTEM DIAGNOSTICS */}

<div className="error-diagnostics">
  <span>
    <Radio size={12} />
    {language === 'en'
      ? `ENTITY: ${investigated ? 'AWAKE' : 'DORMANT'}`
      : language === 'hi'
        ? `इकाई: ${investigated ? 'जागृत' : 'निष्क्रिय'}`
        : `ಅಸ್ತಿತ್ವ: ${investigated ? 'ಎಚ್ಚರವಾಗಿದೆ' : 'ನಿಷ್ಕ್ರಿಯ'}`}
  </span>

  <span>
    <Terminal size={12} />
    {language === 'en'
      ? `SCAN: ${scanCount}/4`
      : language === 'hi'
        ? `जाँच: ${scanCount}/4`
        : `ಪರಿಶೀಲನೆ: ${scanCount}/4`}
  </span>

  <span>
    <Eye size={12} />
    {language === 'en'
      ? transmission ? 'TRANSMISSION UNLOCKED' : 'SIGNAL ENCRYPTED'
      : language === 'hi'
        ? transmission ? 'संदेश प्राप्त हुआ' : 'संकेत एन्क्रिप्टेड'
        : transmission ? 'ಸಂದೇಶ ಲಭ್ಯವಾಗಿದೆ' : 'ಸಂಕೇತ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಆಗಿದೆ'}
  </span>
</div>

        {/* STORY-INTEGRATED RECEIVER (40.4 MHz — DERRY / PUPPET STRING RELAY) */}
        <div className={`error-receiver ${isSignalLocked ? 'receiver-locked' : isSignalNear ? 'receiver-near' : ''}`}>
          <div className="receiver-header">
            <span className="receiver-title">
              <Radio size={13} />
              {language === 'en'
                ? 'STRING CARRIER RECEIVER // STATION 04-A'
                : language === 'hi'
                  ? 'स्ट्रिंग कैरियर रिसीवर // स्टेशन 04-A'
                  : 'ಸ್ಟ್ರಿಂಗ್ ಕ್ಯಾರಿಯರ್ ರಿಸೀವರ್ // ಸ್ಟೇಷನ್ 04-A'}
            </span>

            <span className="receiver-freq">
              {frequency.toFixed(1)} MHz
            </span>
          </div>

          <div className="receiver-scope" aria-hidden="true">
            <div className="scope-grid" />
            <svg viewBox="0 0 320 54" className="scope-wave" preserveAspectRatio="none">
              {isSignalLocked ? (
                <path
                  className="wave-path wave-locked"
                  d="M0,27 C20,7 40,47 60,27 C80,7 100,47 120,27 C140,7 160,47 180,27 C200,7 220,47 240,27 C260,7 280,47 300,27 L320,27"
                />
              ) : isSignalNear ? (
                <path
                  className="wave-path wave-near"
                  d="M0,27 L24,25 L42,16 L58,36 L78,22 L98,31 L122,12 L144,41 L166,18 L188,35 L210,23 L236,15 L258,37 L282,25 L320,27"
                />
              ) : (
                <path
                  className="wave-path wave-lost"
                  d="M0,27 L22,26 L34,29 L52,25 L68,28 L94,26 L112,30 L138,24 L160,28 L186,25 L210,29 L238,26 L266,28 L294,25 L320,27"
                />
              )}
            </svg>
            <span className="scope-badge">
              {isSignalLocked ? 'SIGNAL FOUND' : isSignalNear ? 'FORMING...' : 'NO SIGNAL'}
            </span>
          </div>

          <div className="receiver-controls">
            <button
              type="button"
              className="receiver-knob"
              onClick={() => adjustFrequency(frequency >= 42.0 ? -4.0 : 0.2)}
              title="Turn tuning dial (+0.2 MHz)"
              aria-label={`Tuning knob at ${frequency.toFixed(1)} MHz. Click to turn dial.`}
            >
              <span
                className="knob-dial"
                style={{ transform: `rotate(${((frequency - 38.0) / 4.0) * 240 - 120}deg)` }}
              >
                <span className="knob-indicator" />
              </span>
              <span className="knob-label">DIAL</span>
            </button>

            <div className="receiver-slider-col">
              <div className="receiver-scale-wrap">
                <button
                  type="button"
                  className="receiver-step"
                  onClick={() => adjustFrequency(-0.1)}
                  aria-label="Decrease frequency by 0.1 MHz"
                >
                  -0.1
                </button>

                <div className="receiver-track">
                  <span className="receiver-wear-mark" aria-hidden="true" title="40.4 MHz" />
                  <input
                    type="range"
                    min="38.0"
                    max="42.0"
                    step="0.1"
                    value={frequency}
                    onChange={(e) => setFrequency(parseFloat(e.target.value))}
                    className="receiver-slider"
                    aria-label="Sweep receiver frequency in MHz"
                  />
                </div>

                <button
                  type="button"
                  className="receiver-step"
                  onClick={() => adjustFrequency(0.1)}
                  aria-label="Increase frequency by 0.1 MHz"
                >
                  +0.1
                </button>
              </div>

              <div className="receiver-ticks" aria-hidden="true">
                <span>38.0</span>
                <span>39.2</span>
                <span className="tick-target">40.4</span>
                <span>41.2</span>
                <span>42.0</span>
              </div>
            </div>
          </div>

          <p className="receiver-status">
            {isSignalLocked
              ? language === 'en'
                ? 'SIGNAL LOCKED — DERRY SEWER RELAY INTERCEPTED'
                : language === 'hi'
                  ? 'सिग्नल लॉक — डेरी सीवर रिले पकड़ा गया'
                  : 'ಸಿಗ್ನಲ್ ಲಾಕ್ ಆಗಿದೆ — ಡೆರಿ ಒಳಚರಂಡಿ ರಿಲೇ ಪತ್ತೆಯಾಗಿದೆ'
              : isSignalNear
                ? language === 'en'
                  ? 'FAINT VIBRATION ON THE STRINGS... KEEP SWEEPING.'
                  : language === 'hi'
                    ? 'धागों में हल्का कंपन... आवृत्ति मिलाते रहें।'
                    : 'ದಾರಗಳಲ್ಲಿ ಸಣ್ಣ ಕಂಪನ... ಇನ್ನಷ್ಟು ಹತ್ತಿರ ಸರಿಹೊಂದಿಸಿ.'
                : language === 'en'
                  ? 'CARRIER LOST ON 40.4 MHz. SWEEP THE DIAL TO TRACE THE STRINGS.'
                  : language === 'hi'
                    ? '40.4 MHz पर सिग्नल खो गया। धागों का पता लगाने के लिए डायल घुमाएँ।'
                    : '40.4 MHz ನಲ್ಲಿ ಸಂಕೇತ ಕಳೆದುಹೋಗಿದೆ. ದಾರಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಡಯಲ್ ತಿರುಗಿಸಿ.'}
          </p>

          {isSignalLocked && (
            <div className="receiver-broadcast">
              <p className="receiver-quote">
                {language === 'en'
                  ? '"THE PUPPET WAS NEVER ALONE. THE STRINGS END BELOW DERRY — WE ALL FLOAT DOWN HERE."'
                  : language === 'hi'
                    ? '"कठपुतली कभी अकेली नहीं थी। ये धागे डेरी के नीचे खत्म होते हैं — हम सब यहीं नीचे तैरते हैं।"'
                    : '"ಗೊಂಬೆ ಎಂದಿಗೂ ಒಂಟಿಯಾಗಿರಲಿಲ್ಲ. ಈ ದಾರಗಳು ಡೆರಿಯ ಕೆಳಗೆ ಕೊನೆಗೊಳ್ಳುತ್ತವೆ — ನಾವೆಲ್ಲರೂ ಇಲ್ಲಿ ಕೆಳಗೆ ತೇಲುತ್ತೇವೆ."'}
              </p>

              <div className="receiver-links">
                <Link to="/derry" className="receiver-link">
                  {language === 'en'
                    ? 'TRACE SIGNAL TO DERRY ↗'
                    : language === 'hi'
                      ? 'डेरी तक सिग्नल का पीछा करें ↗'
                      : 'ಡೆರಿ ವರೆಗೆ ಸಿಗ್ನಲ್ ಅನುಸರಿಸಿ ↗'}
                </Link>
                <Link to="/" className="receiver-link receiver-home">
                  {language === 'en'
                    ? 'RETURN TO MAIN ARCHIVE ↗'
                    : language === 'hi'
                      ? 'मुख्य संग्रह पर लौटें ↗'
                      : 'ಮುಖ್ಯ ಆರ್ಕೈವ್‌ಗೆ ಹಿಂತಿರುಗಿ ↗'}
                </Link>
              </div>
            </div>
          )}
        </div>

       {/* STORY PROGRESSION */}

       {investigated && scanCount > 0 && ( 
         <div className="error-reveal">
    <span>
      {language === 'en'
        ? `RECOVERED FRAGMENT ${scanCount}/4`
        : language === 'hi'
          ? `प्राप्त अंश ${scanCount}/4`
          : `ಪತ್ತೆಯಾದ ತುಣುಕು ${scanCount}/4`}
    </span>

    <p>
      {language === 'en'
        ? scanCount === 1
          ? 'IT WAS HANGING HERE BEFORE THE ROOM EXISTED.'
          : scanCount === 2
            ? 'THE STRINGS LEAD SOMEWHERE UNDER THE CITY.'
            : 'SOMETHING IN DERRY IS PULLING THEM.'
        : language === 'hi'
          ? scanCount === 1
            ? 'कमरा बनने से पहले भी यह यहाँ लटका हुआ था।'
            : scanCount === 2
              ? 'ये धागे शहर के नीचे कहीं जाते हैं।'
              : 'डेरी में कोई चीज़ इन धागों को खींच रही है।'
          : scanCount === 1
            ? 'ಕೊಠಡಿ ಅಸ್ತಿತ್ವಕ್ಕೆ ಬರುವ ಮೊದಲೇ ಇದು ಇಲ್ಲಿ ನೇತಾಡುತ್ತಿತ್ತು.'
            : scanCount === 2
              ? 'ಈ ದಾರಗಳು ನಗರದ ಕೆಳಗೆ ಎಲ್ಲೋ ಹೋಗುತ್ತವೆ.'
              : 'ಡೆರಿಯಲ್ಲಿ ಯಾವುದೋ ಒಂದು ಶಕ್ತಿ ಈ ದಾರಗಳನ್ನು ಎಳೆಯುತ್ತಿದೆ.'}
    </p>

    <button className="error-rescan" onClick={investigatePuppet}>
      <Eye size={13} />
      {language === 'en'
        ? 'INSPECT AGAIN'
        : language === 'hi'
          ? 'फिर से जाँचें'
          : 'ಮತ್ತೆ ಪರಿಶೀಲಿಸಿ'}
    </button>
  </div>
)}
        {/* SECRET */}

        {transmission && (
  <div className="error-transmission">
    <div className="transmission-heading">
      <Radio size={15} />
      <span>
        {language === 'en'
          ? 'INCOMING TRANSMISSION / SOURCE UNKNOWN'
          : language === 'hi'
            ? 'आने वाला संदेश / स्रोत अज्ञात'
            : 'ಒಳಬರುವ ಸಂದೇಶ / ಮೂಲ ತಿಳಿದಿಲ್ಲ'}
      </span>
    </div>

    <p className="transmission-message">
      {language === 'en'
        ? '"THE PUPPET WAS NEVER THE MASTER."'
        : language === 'hi'
          ? '"कठपुतली कभी असली मालिक नहीं थी।"'
          : '"ಗೊಂಬೆ ಎಂದಿಗೂ ನಿಜವಾದ ಯಜಮಾನನಾಗಿರಲಿಲ್ಲ."'}
    </p>

    <p className="transmission-subtext">
      {language === 'en'
        ? <>
            THE STRINGS GO BELOW DERRY.
            <br />
            THE THING AT THE OTHER END KNOWS YOUR NAME.
          </>
        : language === 'hi'
          ? <>
              धागे डेरी के नीचे जाते हैं।
              <br />
              दूसरी ओर मौजूद चीज़ तुम्हारा नाम जानती है।
            </>
          : <>
              ದಾರಗಳು ಡೆರಿಯ ಕೆಳಗೆ ಹೋಗುತ್ತವೆ.
              <br />
              ಇನ್ನೊಂದು ತುದಿಯಲ್ಲಿರುವ ಅದು ನಿಮ್ಮ ಹೆಸರನ್ನು ತಿಳಿದಿದೆ.
            </>}
    </p>

    <Link to="/derry" className="transmission-link">
      <span>
        {language === 'en'
          ? 'FOLLOW SIGNAL / DERRY'
          : language === 'hi'
            ? 'संकेत का पीछा करें / डेरी'
            : 'ಸಂಕೇತವನ್ನು ಅನುಸರಿಸಿ / ಡೆರಿ'}
      </span>
      <span>↗</span>
    </Link>

    <Link to="/workshop" className="transmission-link workshop-link">
      <span>
        {language === 'en'
          ? 'RETURN TO THE WORKSHOP'
          : language === 'hi'
            ? 'कार्यशाला में वापस जाएँ'
            : 'ಕಾರ್ಯಾಗಾರಕ್ಕೆ ಹಿಂತಿರುಗಿ'}
      </span>
      <span>↗</span>
    </Link>
  </div>
)}
        {/* ESCAPE */}

        <div className="error-actions">
  <Link to="/" className="return-button">
    <ArrowLeft size={15} />
    {language === 'en'
      ? 'RETURN TO SAFETY'
      : language === 'hi'
        ? 'सुरक्षित स्थान पर लौटें'
        : 'ಸುರಕ್ಷಿತ ಸ್ಥಳಕ್ಕೆ ಹಿಂತಿರುಗಿ'}
  </Link>

  <button
    className="error-escape"
    onClick={() => setEscaped(true)}
  >
    {escaped
      ? language === 'en'
        ? 'THE ARCHIVE REMEMBERS.'
        : language === 'hi'
          ? 'अभिलेख को याद है।'
          : 'ಆರ್ಕೈವ್ ನೆನಪಿಟ್ಟುಕೊಂಡಿದೆ.'
      : language === 'en'
        ? 'ABANDON THIS SECTOR'
        : language === 'hi'
          ? 'इस क्षेत्र को छोड़ दें'
          : 'ಈ ಪ್ರದೇಶವನ್ನು ತ್ಯಜಿಸಿ'}
  </button>
</div>
{escaped && (
  <div className="escape-message">
    <p>
      {language === 'en'
        ? 'YOU MAY LEAVE. IT CANNOT.'
        : language === 'hi'
          ? 'आप जा सकते हैं। यह नहीं जा सकता।'
          : 'ನೀವು ಹೋಗಬಹುದು. ಅದು ಹೋಗಲಾರದು.'}
    </p>

    <Link to="/">
      {language === 'en'
        ? 'EXIT TO MAIN ARCHIVE ↗'
        : language === 'hi'
          ? 'मुख्य संग्रह से बाहर निकलें ↗'
          : 'ಮುಖ್ಯ ಆರ್ಕೈವ್‌ಗೆ ನಿರ್ಗಮಿಸಿ ↗'}
    </Link>
  </div>
)}
        <button className="error-reset" onClick={resetInvestigation}>
  <RotateCcw size={12} />
  {language === 'en'
    ? 'RESET INVESTIGATION'
    : language === 'hi'
      ? 'जाँच रीसेट करें'
      : 'ಪರಿಶೀಲನೆಯನ್ನು ಮರುಹೊಂದಿಸಿ'}
</button>

<p className="error-warning">
  {language === 'en'
    ? 'DO NOT LEAVE THE SPECIMEN UNOBSERVED.'
    : language === 'hi'
      ? 'इस जीव पर से नज़र मत हटाएँ।'
      : 'ಈ ಜೀವಿಯ ಮೇಲಿನ ಗಮನವನ್ನು ತೆಗೆಯಬೇಡಿ.'}
</p>
      </section>

      <footer className="error-footer">
      <span>
  {language === 'en'
    ? 'LOST ARCHIVE / SYSTEM 004'
    : language === 'hi'
      ? 'खोया हुआ संग्रह / सिस्टम 004'
      : 'ಕಳೆದುಹೋದ ಆರ್ಕೈವ್ / ಸಿಸ್ಟಮ್ 004'}
</span> 
<span>
  {language === 'en'
    ? 'NOT EVERYTHING MISSING IS LOST.'
    : language === 'hi'
      ? 'हर खोई हुई चीज़ वास्तव में खोई नहीं होती।'
      : 'ಕಾಣೆಯಾದ ಎಲ್ಲವೂ ನಿಜವಾಗಿಯೂ ಕಳೆದುಹೋಗಿಲ್ಲ.'}
</span>
  <Link to="/guestbook" className="lost-signal-link">
    [ SIGNAL DETECTED ]
  </Link>
</footer>
    </main>
  )
}

export default NotFound