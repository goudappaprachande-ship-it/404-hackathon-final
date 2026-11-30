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

  const [investigated, setInvestigated] = useState(false)
  const [escaped, setEscaped] = useState(false)
  const [scanCount, setScanCount] = useState(0)
  const [transmission, setTransmission] = useState(false)
  const [language, setLanguage] = useState<'en' | 'hi' | 'kn'>('en')

  const puppetRef = useRef<HTMLButtonElement>(null)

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