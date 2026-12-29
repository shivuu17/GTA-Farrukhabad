# Farrukhabad: Open World

**Ek sheher. Hazaaron kahaniyan.**  
An original 3D open-world action-exploration game set in a compressed, vibrant rendition of **Farrukhabad district, Uttar Pradesh, India**—spanning Farrukhabad Junction, Sadar Bazar, Fatehgarh, the Ganga riverfront and ghats, 10 surrounding towns and villages, interactive shops, story missions, police chases, and a full day-night + weather cycle.

- **Live Web Link:** *(Deploy using the 5-minute steps below and paste your URL here)*
- **Created by:** **Shivank**

---

## Screenshots
*(Add your gameplay screenshots here after deploying: Start Menu, Sadar Bazar Night, Panchal Ghat Sunset, Highway & Tractor)*

---

## Tech Stack
- **Vite** + **TypeScript**
- **Three.js** (3D WebGL rendering)
- **Plain CSS** + DOM (HUD, menus, Big Map, mobile touch controls)
- **WebAudio API** (100% procedural sound effects)
- **ESLint** + **Prettier**

---

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` (or `http://localhost:5173/?debug=1` for FPS counter & time-skip).

Other scripts:
- `npm run build` — Type-check and build production bundle into `dist/`
- `npm run preview` — Preview production build locally
- `npm run lint` — Run ESLint

---

## Controls
- **Move / Steer:** `W A S D` or `Arrow Keys` (Virtual joystick on mobile)
- **Sprint / Handbrake:** `Shift` / `Space`
- **Jump:** `Space`
- **Enter / Exit Vehicle / Open Shop / Talk to NPC:** `E`
- **Horn (Driving / Move Cattle):** `F`
- **Taxi Mode (Auto / Car):** `T`
- **Big Map & Waypoint:** `M`
- **Camera Orbit / Zoom:** Mouse Drag / Scroll Wheel
- **Pause Menu (Weather, Quality, Sound, Save):** `Esc`

---

## Deploy to Web in 5 Minutes (Vercel or Netlify)

### Option A: Vercel (Recommended)
1. Push this repository to GitHub (or install Vercel CLI: `npm i -g vercel`).
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo.
3. Use these exact build settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy** — you'll get a live HTTPS link you can share on WhatsApp/Instagram.

### Option B: Netlify
1. Run `npm run build` locally (or connect your GitHub repo on [netlify.com](https://netlify.com)).
2. If using GitHub:
   - **Build Command:** `npm run build`
   - **Publish Directory:** `dist`
3. Or drag-and-drop the generated `dist/` folder directly into Netlify Drop!

---

## Roadmap
- **Phase 0:** Project structure & planning docs *(Done)*
- **Phase 1:** Playable core — player, vehicles, camera, minimap *(Done)*
- **Phase 2:** Farrukhabad city zones, Ganga ghats & bridge, 28 shops *(Done)*
- **Phase 3:** 10 district towns/villages, highways, fields, tractors, Big Map *(Done)*
- **Phase 4:** 6 missions, 0–5 star police chase, 30 coins, taxi mode, save/load *(Done)*
- **Phase 5:** Day-night cycle, weather, procedural WebAudio, polish, PWA/web release *(Done)*
- **Phase 6:** Downloadable Windows desktop app (Tauri/Electron) *(Next)*
