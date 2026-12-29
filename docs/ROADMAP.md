# Development Roadmap — Farrukhabad: Open World

---

## Phase 0 — Project Structure & Planning (Current)
- **Scope:** Inspect workspace, write all planning docs (`GAME_DESIGN.md`, `MAP_PLAN.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `AGENTS.md`, `README.md`), scaffold Vite + TypeScript + Three.js + ESLint + Prettier, create folder structure with placeholder files, and verify a clean title screen.
- **Definition of Done:**
  - All docs and folders exist as specified.
  - `npm install`, `npm run build`, and `npm run dev` succeed with zero errors.
  - Browser renders `"Farrukhabad: Open World — Structure Ready"` with zero console errors.

## Phase 1 — Playable Core (Player, Vehicle, Camera, Minimap)
- **Scope:** Core `Game` loop, ground plane + test road grid, `Player` (walk, sprint, jump), at least 1 drivable car and 1 bike (`Vehicle`), `CameraRig` (follow + orbit), `Input` (keyboard + mobile touch controls), basic `Collision`, `HUD` + live `Minimap`.
- **Definition of Done:**
  - Player can walk/sprint/jump on foot, enter/exit vehicles, and drive smoothly at 60 FPS.
  - Minimap tracks player position and heading in real time.
  - `npm run build` passes and browser test shows zero console errors.

## Phase 2 — City + Riverfront + Shops
- **Scope:** Build all Farrukhabad city zones (Junction, Railway Road, Sadar Bazar, Nehru Road Market, Civil Lines, Awas Vikas, Old City galiyan, Lal Darwaza, Bus Stand, Aalu Mandi, Hospital, Police Station, College, Fatehgarh Cantonment geometry), Ganga river with Panchal/Quila/Rani Ghats, bridge, and boats, plus interactive **Shops** across all 13 categories.
- **Definition of Done:**
  - All city zones and Ganga ghats/bridge are navigable and populated from `src/data/zones.ts` and `src/data/shops.ts`.
  - Player can enter shop markers, open the Shop UI, and spend `₹` for health/items/repairs.

## Phase 3 — Villages + District Highways
- **Scope:** Build district highway network and all 10 towns/villages (Kaimganj, Mohammadabad, Kamalganj, Shamsabad, Nawabganj, Amritpur, Rajepur, Barhpur, Sankisa, Kampil) from `src/data/villages.ts`, complete with houses, chaupal, school, temple/mosque-style buildings, tea stall, general store, fields, tube wells, and tractors.
- **Definition of Done:**
  - Player can drive/boat seamlessly from city center across the Ganga bridge and highways to all 10 towns/villages.
  - `BigMap` (`M`) displays the full district map with zone labels and player marker.

## Phase 4 — Missions + Traffic + Pedestrians + Police + Save
- **Scope:** Ambient `Traffic` and `Pedestrians`, `Police` wanted system (1–5 stars, Cantonment restricted zone trigger, Hospital/Police Station respawn), data-driven `Missions` (story + side jobs), and `SaveGame` (auto + manual save/load).
- **Definition of Done:**
  - Missions can be accepted, tracked on Minimap/BigMap, and completed for `₹` rewards.
  - Wanted stars trigger police pursuit and clear when evaded.
  - Game progress persists across browser reloads via `SaveGame`.

## Phase 5 — Day-Night Cycle, Procedural Audio & Polish
- **Scope:** Dynamic day-night sky/lighting/streetlamps, procedural `Audio` via WebAudio (engine, horn, footsteps, ambient river/market, UI sounds), graphics quality settings, performance profiling to lock 60 FPS, and UI polish.
- **Definition of Done:**
  - Smooth day-night lighting transition with headlights and streetlamps at night.
  - Procedural WebAudio plays cleanly with mute/volume controls.
  - Verified 60 FPS target on mid-range laptop and responsive mobile layout.

## Phase 6 — Downloadable Windows Version
- **Scope:** Package the production `dist/` bundle with Tauri (or Electron) into a standalone Windows `.exe` / installer, and add native file-based save adapter if needed.
- **Definition of Done:**
  - Windows executable launches offline, runs at 60 FPS, and saves/loads progress cleanly from the same codebase.
