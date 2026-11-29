import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight, Fingerprint } from 'lucide-react'
import '../styles/home.css'

function Home() {
  return (
    <main className="home-page">
      <div className="noise-overlay" />
      <div className="vignette" />

      <header className="archive-nav">
        <Link to="/" className="brand">
          <Fingerprint size={17} />
          <span>LOST ARCHIVE</span>
        </Link>

        <span className="nav-status">
          ARCHIVE STATUS <span className="status-dot" /> COMPROMISED
        </span>

        <span className="nav-index">INDEX / 004</span>
      </header>

      <section className="hero">
        <div className="hero-topline">
          <span>RECOVERED SYSTEM</span>
          <span>EST. UNKNOWN</span>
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

        <div className="hero-coordinate">
          <span>RECORD 000</span>
          <span>UNVERIFIED</span>
        </div>

        <div className="hero-bottom">
          <span>SCROLL TO INVESTIGATE</span>
          <ArrowDown size={16} />
        </div>
      </section>

      <section className="locations" id="locations">
        <div className="section-heading">
          <span>01 / RECOVERED LOCATIONS</span>
          <span>SELECT A RECORD</span>
        </div>

        <div className="location-grid">
          <Link to="/workshop" className="location-card workshop-card">
            <div className="card-image workshop-image">
              <div className="workshop-light" />
              <div className="puppet-shadow">♟</div>
              <span className="card-number">RECORD 001</span>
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
              <div className="balloon">
                <div className="balloon-body" />
                <div className="balloon-string" />
              </div>

              <div className="drain" />

              <span className="card-number">RECORD 002</span>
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
            Two records have been recovered. A third remains deliberately
            concealed. Accessing either location may alter the archive.
          </p>
        </div>
      </section>

      <footer className="archive-footer">
        <span>THE LOST ARCHIVE © 2026</span>
        <span>NOT EVERYTHING MISSING IS LOST.</span>
        <Link to="/missing-record-404">OPEN THE MISSING RECORD ↗</Link>
      </footer>
    </main>
  )
}

export default Home