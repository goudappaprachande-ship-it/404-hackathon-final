# 404 — THE LOST ARCHIVE

> **An interactive, cinematic horror web experience where a broken link is not a dead end—it is a haunted transmission waiting to be recovered.**

Built for the **haX.baby 404 Hackathon** · Live site: **https://404-hackathon-final.vercel.app**

---

## What Is This Product? (For Non-Technical Readers & Clients)

Normally, when someone mistypes a web address (like `/hoempage` or `/lost/file`), they hit a boring "404 Page Not Found" error and leave the website.

**404 — THE LOST ARCHIVE** turns that broken page—and the entire website—into a short, atmospheric mystery game inspired by **The Puppet Master** and **Derry (IT)**. Every page feels like an abandoned digital investigation file, with clear rules, optional ambient audio (off by default), and a guided path back home.

### How a Visitor Experiences the Site

1. **The Main Archive (`/`)**
   - Opens with a brief archival signal intro (skippable anytime) and a **Case Briefing / How to Play** box explaining the story and rules in plain language.
   - Displays two recovered evidence files—**The Workshop** and **The Drain (Derry)**—plus links to the **Lost Transmissions** guestbook and a **Missing Record (`404`)** demo.
2. **The Workshop (`/workshop`) — *3-Clue Investigation***
   - Visitors click three interactive objects—**Specimen 01 (the puppet)**, **Radio 04-A**, and the **Sealed Drawer**—to uncover what happened at Station 04-A and where the missing specimen was sent.
3. **Derry, Maine (`/derry`) — *4-Stage Cinematic Sequence***
   - Visitors progress step by step through a rain-soaked street: **Red Balloon → Street Ritual Mark → Sewer Drain → Entity Reveal**, ending with a classified transfer document.
4. **The Haunted 404 Page (`/*`, any broken or mistyped URL)**
   - **Story & Rules at the Top:** Immediately explains who the Puppet Master and Derry are, and how to solve the room.
   - **Instant Escape:** A prominent **`BACK TO HOME ARCHIVE`** button sits right at the top for anyone who wants to return immediately.
   - **Two Interactive Puzzles to Recover the Signal:**
     - **Option A — Tune the `40.4 MHz` Receiver:** Sweep the rotary dial or frequency slider (`38.0 – 42.0 MHz`) while watching the live signal waveform morph from static (`NO SIGNAL`) to forming peaks (`FORMING...`) to a locked phosphor carrier wave (`SIGNAL FOUND` at `40.4 MHz`).
     - **Option B — Inspect the Puppet (`0/4` to `4/4`):** Click the hanging puppet 4 times to unlock its secret transmission.
   - **Auto-Redirect Home:** Solving either puzzle triggers a 4-second countdown (`SIGNAL RECOVERED — REDIRECTING HOME`) that automatically takes the visitor back to `/` (with a **Stay** option if they want to keep exploring).
   - **Smart Typo Detection + 3 Languages:** Suggests the closest real page for mistyped URLs (e.g., `/workshp` → `/workshop`) and supports **English (`EN`)**, **Hindi (`HI`)**, and **Kannada (`KN`)**.
5. **The Lost & Forgotten Guestbook (`/guestbook`)**
   - Lets visitors leave anonymous transmissions saved locally in their browser (`localStorage`).

---

## How It Works & How We Built It

### 1. Project Architecture (`src/`)

| File / Folder | What It Does |
|---|---|
| `src/App.tsx` | Defines all routes (`/`, `/workshop`, `/derry`, `/guestbook`, and `*` catch-all for `NotFound`) wrapped with `ArchiveTransition`. |
| `src/components/ArchiveTransition.tsx` | Plays a subtle 360ms film-shutter transition between routes and records visited sectors. |
| `src/utils/archiveState.ts` | Tracks visited records (`workshop`, `derry`, `guestbook`, `404`) and returning sessions in `localStorage` so pages react to your progress. |
| `src/pages/Home.tsx` + `src/styles/home.css` | Landing archive with a 3-phase entrance, **Case Briefing / How to Play** onboarding, photographic evidence cards, idle "Watcher" text, and optional ambient drone audio. |
| `src/pages/Workshop.tsx` + `src/styles/workshop.css` | 3-clue investigation (`Specimen 01`, `Radio 04-A`, `Sealed Drawer`) that unlocks the Station 04-A transfer ending and links to Derry. |
| `src/pages/Derry.tsx` + `src/styles/derry.css` | 4-stage GSAP sequence (`Balloon → Ritual → Sewer → Entity Reveal`) with rain, fog, red glow, and a radial-masked Pennywise reveal. |
| `src/pages/NotFound.tsx` + `src/styles/notfound.css` | Haunted Sector 404 experience: CSS-built room + `40.4 MHz` rotary dial, slider & live SVG waveform + 4-scan puppet sequence + 4s auto-redirect on solve + Levenshtein typo route matcher + `EN / HI / KN` translations. |
| `src/pages/Guestbook.tsx` + `src/styles/guestbook.css` | Anonymous transmission log persisted in `localStorage`. |
| `src/styles/global.css` | Shared base styles, film grain (`.noise-overlay`), edge darkening (`.vignette`), and route shutter animation. |
| `scripts/create-404.mjs` | Post-build script that copies `dist/index.html` to `dist/404.html` so static hosts return real HTTP `404` status. |

### 2. Design & Engineering Decisions

- **No-jumpscare horror:** Audio is **muted by default** (`AUDIO OFF` / `SOUND OFF`) and only plays when toggled by the user; animations respect `@media (prefers-reduced-motion: reduce)`.
- **Edge-blended photography:** Instead of flat rectangular cutouts, evidence photos (`Pennywise.jpg`, `puppet-reference.jpg`, `horror-reference.jpg`) use CSS `mask-image: radial-gradient(...)` and multi-layer vignettes to dissolve into the dark environment.
- **End-user readability:** Small metadata and interactive controls use high-contrast aged bone-white (`#cfc8be`–`#f0e8de`) and rust-red accents so players can read rules and solve puzzles effortlessly.

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Routing:** React Router DOM 7
- **Animation:** GSAP 3 + CSS keyframe & radial-mask effects
- **Styling:** Custom modular CSS + Tailwind CSS 4
- **Icons:** Lucide React

---

## Local Setup & Run Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/` for the home page, or visit any broken URL such as `http://localhost:5173/this-does-not-exist` to test the 404 experience.
3. **Build for production:**
   ```bash
   npm run build
   ```
   This runs TypeScript type-checking (`tsc -b`), bundles the app (`vite build`), and runs `node scripts/create-404.mjs` to generate `dist/404.html`.
4. **Preview the production bundle locally:**
   ```bash
   npm run preview
   ```

---

## True HTTP 404 Routing Setup

Static hosts like Vercel serve `404.html` with a real **HTTP `404 Not Found`** status when a requested route does not match a static file.

- **Build-time `404.html` generation:** `scripts/create-404.mjs` copies `dist/index.html` into `dist/404.html` during every `npm run build`.
- **Root-relative assets:** `vite.config.ts` uses default root `/` asset paths so both single missing routes (e.g., `/this-does-not-exist`) and nested missing routes (e.g., `/sector/missing/record`) load scripts, styles, images, and audio cleanly while preserving **HTTP `404`**.
- **Client-side catch-all:** In `src/App.tsx`, `<Route path="*" element={<NotFound />} />` renders the haunted 404 experience for every unmatched path.

---

## Honest AI Disclosure, Documentation Used & Asset Credits

### AI Tools Used

> **Full transparency:** The following AI tools were actively used during development. Per hackathon rules, every AI contribution is disclosed below.

- **Antigravity AI Coding Assistant** (Gemini 2.5 Pro / Claude Sonnet & Opus models — primary agentic coding assistant):
  - Conducted read-only art-direction, CSS selector-collision, and color-contrast audits across all pages.
  - Debugged and fixed the Derry `Pennywise.jpg` filename casing issue, `mask-image` radial-gradient sizing, and 404 room atmosphere / lighting (`notfound.css`).
  - Implemented the story-integrated `40.4 MHz` String Carrier Receiver (rotary dial, horizontal slider, live SVG signal oscilloscope, and 4-second auto-redirect on signal lock) in `NotFound.tsx` / `notfound.css` with English, Hindi, and Kannada multilingual copy.
  - Added the Home `Case Briefing // How to Play` onboarding panel, the cinematic 3-phase entrance sequence, Watcher idle detection, and cross-page readability / contrast improvements.
  - Authored `README.md` and `PROJECT_STORY.md` documentation.

- **Cursor** (AI-assisted code editor — used throughout development):
  - Used for in-editor AI completions, quick file edits, and local development workflow.
  - Helped scaffold and iterate on component logic and CSS during the initial build phase.

- **ChatGPT (GPT-4o) with Codex plugin** (used for code review and supplementary assistance):
  - Performed code review passes on `NotFound.tsx`, `Derry.tsx`, and CSS files to catch potential issues.
  - Used for sanity-checking logic (Levenshtein suggestion algorithm, signal receiver state machine) and generating alternative CSS approaches for review.
  - Provided supplementary documentation lookup and explanation of MDN APIs.

- **What AI did NOT do:** All final theme and world-building decisions, horror art direction, visual restraint choices, story narrative, hackathon strategy, and final deploy/submit decisions were made by the project author. No AI generated the core concept, the Sector 404 / Derry / Puppet Master fiction, or the game-mechanic design.

- **All AI-generated code was reviewed, tested locally, and approved by the project author before commit.**

### Documentation & References Used
- **React & React Router v7 Docs:** Client-side routing, `useNavigate`, `useLocation`, and catch-all `*` route handling.
- **Vite Documentation:** Static build output (`dist/`), `base: '/'` asset resolution, and post-build `404.html` static hosting setup for Vercel.
- **GSAP Documentation:** `gsap.fromTo` stage choreography and cleanup (`killTweensOf`).
- **MDN Web Docs:** CSS `mask-image` / `-webkit-mask-image`, `radial-gradient`, CSS stacking contexts (`isolation: isolate`), and `@media (prefers-reduced-motion: reduce)`.
- **Hackathon Brief:** *File 04-A — The Last Transmission* (palette, restraint guidelines, and shipping checklist).

### Open-Source & Media Credits
- **Packages:** `react`, `react-dom`, `react-router-dom`, `gsap`, `lucide-react`, `tailwindcss`, `vite`.
- **Fonts:** Google Fonts (`Cinzel`, `Special Elite`, `Inter`).
- **Local Visual & Audio Assets (`public/images/`, `public/audio/`):** Bundled locally in `public/` (`horror-reference.jpg`, `puppet-reference.jpg`, `Pennywise.jpg`, `a-slow-motor-hum-background-sound-effect.mp3`, `creepy-girl-haunting-hum-creepy-female-tone.mp3`, `soundreality-rain-thunder.mp3`).

---

## Project Story

See **[PROJECT_STORY.md](./PROJECT_STORY.md)** for the full non-technical narrative covering the world, what Sector 404 represents, and how the team built it.
