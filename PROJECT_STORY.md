# Project Story — 404: The Lost Archive

> **Read [README.md](./README.md) for setup, tech stack, and HTTP 404 routing details.**

---

## 1. Which World We Chose

We chose an **analog horror & declassified investigation archive** set inside a fictional facility called **Station 04-A**, blending two unsettling worlds into a single connected mystery:

- **The Workshop (The Puppet Master's Origin):** A sealed workspace where an unnamed maker crafted marionettes that refused to stay still.
- **Derry, Maine (The Drain):** The destination where six specimens were transferred—and where something beneath the sewer still pulls the strings.

Rather than relying on loud jumpscares or neon clichés, the world uses deep obsidian blacks, aged bone-white typography, dried-blood rust accents, film grain, and optional slow ambient audio.

---

## 2. What the Lost Destination Represents

In **404 — THE LOST ARCHIVE**, a missing or mistyped URL (`404`) is not a broken webpage—it represents **Sector 404**, an unauthorized, sealed observation room where a forgotten puppet still hangs from strings connected beneath Derry.

When a visitor lands on any broken route (single or nested):
- They are stepping into **Room 004**, a lost corner of the archive that shouldn't exist on the map.
- The **`40.4 MHz` String Carrier Receiver** represents the faint surviving frequency traveling up those strings from beneath Derry.
- **Solving the room**—either by tuning the receiver to **`40.4 MHz`** until the waveform locks, or by inspecting the puppet **4 times**—recovers the lost transmission (*"The puppet was never the master"*) and **automatically guides the visitor safely back to the Home Archive** (or forward into Derry to finish the story).

For visitors who just want a quick exit or made a typo, the page also provides an immediate **`BACK TO HOME ARCHIVE`** button at the top and smart typo route recovery (e.g., `/workshp` → `/workshop`), available in **English, Hindi, and Kannada**.

---

## 3. How Our Team Built It

1. **Connected Multi-Page Narrative:** Built with React, TypeScript, and Vite using React Router (`/` Home, `/workshop`, `/derry`, `/guestbook`, and `*` Sector 404) with a shared film-shutter route transition (`ArchiveTransition`) and persistent `localStorage` discovery state (`archiveState.ts`) so pages react to what you have already uncovered.
2. **Interactive Mechanics Without Clutter:**
   - **Workshop:** Stateful 3-clue investigation (`Specimen 01`, `Radio 04-A`, `Sealed Drawer`) that unlocks the classified transfer ending.
   - **Derry:** 4-stage GSAP-choreographed sequence (`Balloon → Ritual → Sewer → Entity Reveal`) with radial-masked photographic integration.
   - **404 Sector:** Custom CSS-built room + `40.4 MHz` rotary dial, slider, and live SVG signal oscilloscope + 4-scan puppet sequence + Levenshtein route matcher + 4-second auto-redirect on solve.
3. **True HTTP `404` Delivery:** `scripts/create-404.mjs` copies the production entry into `dist/404.html` so single and nested broken URLs on static hosts like Vercel return a genuine **HTTP `404`** document status while rendering the full interactive experience.
4. **Accessibility & Readability First:** Every page includes `prefers-reduced-motion` support, keyboard-accessible controls, muted-by-default audio, and high-contrast bone-white typography tested for real end-user readability.
