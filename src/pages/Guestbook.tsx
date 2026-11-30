import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Send, Radio, Terminal } from 'lucide-react'
import '../styles/guestbook.css'

type Message = {
  id: number
  text: string
  timestamp: string
}

const STORAGE_KEY = 'lost-archive-guestbook'

function Guestbook() {
  const [messages, setMessages] = useState<Message[]>([])
  const [message, setMessage] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [transmitted, setTransmitted] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)

      if (saved) {
        setMessages(JSON.parse(saved))
      }
    } catch {
      setMessages([])
    }

    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    }
  }, [messages, loaded])

  const transmitMessage = () => {
    const cleanMessage = message.trim()

    if (!cleanMessage) return

    const newMessage: Message = {
      id: Date.now(),
      text: cleanMessage,
      timestamp: new Date().toLocaleString()
    }

    setMessages((previous) => [newMessage, ...previous].slice(0, 50))
    setMessage('')
    setTransmitted(true)
    window.setTimeout(() => setTransmitted(false), 2200)
  }

  return (
    <main className="guestbook-page">
      <div className="guestbook-noise" />

      <header className="guestbook-nav">
        <Link to="/" className="guestbook-back">
          <ArrowLeft size={14} />
          LOST ARCHIVE
        </Link>

        <span className="guestbook-status">
          <Radio size={13} />
          {transmitted ? 'TRANSMISSION LOGGED' : 'SIGNAL RECEIVER ACTIVE'}
        </span>
      </header>

      <section className="guestbook-container">
        <div className="guestbook-label">
          <Terminal size={14} />
          ARCHIVE / RECOVERED TRANSMISSIONS
        </div>

        <h1>THE LOST<br />&amp; FORGOTTEN</h1>

        <p className="guestbook-description">
          Some people find their way back.
          <br />
          Some leave a message behind.
        </p>

        <div className="guestbook-form">
          <div className="guestbook-form-label">
            <span>LEAVE A TRANSMISSION</span>
            <span>{message.length}/280</span>
          </div>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, 280))}
            placeholder="If someone finds this... "
            maxLength={280}
            aria-label="Write an anonymous message"
          />

          <button
            className="guestbook-send"
            onClick={transmitMessage}
            disabled={!message.trim()}
          >
            <Send size={14} />
            TRANSMIT MESSAGE
          </button>
        </div>

        <div className="guestbook-divider">
          <span>INCOMING / {messages.length.toString().padStart(3, '0')}</span>
          <span>TRANSMISSIONS</span>
        </div>

        <div className="guestbook-messages">
          {messages.length === 0 ? (
            <div className="guestbook-empty">
              <Radio size={20} />
              <p>NO TRANSMISSIONS RECOVERED.</p>
              <span>THE FREQUENCY IS WAITING.</span>
            </div>
          ) : (
            messages.map((entry) => (
              <article className="guestbook-message" key={entry.id}>
                <div className="guestbook-message-meta">
                  <span>UNKNOWN SENDER / #{entry.id.toString().slice(-6)}</span>
                  <time>{entry.timestamp}</time>
                </div>

                <p>{entry.text}</p>
              </article>
            ))
          )}
        </div>

        <footer className="guestbook-footer">
          <span>NO IDENTITY REQUIRED.</span>
          <span>ONLY THE MESSAGE REMAINS.</span>
        </footer>
      </section>
    </main>
  )
}

export default Guestbook