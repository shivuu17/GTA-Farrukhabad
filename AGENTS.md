# AGENTS.md — Project Rules & Engineering Standards

These rules govern all AI-assisted and human development on **Farrukhabad: Open World**.

---

## 1. Tech Stack Rules
- **Core:** Vite + TypeScript + Three.js ONLY for 3D rendering.
- **UI:** Plain HTML/DOM + Plain CSS (`src/ui/`, `src/styles/`). **No React, Vue, Tailwind, or other UI frameworks.**
- **Game Engine:** **No external game engines** (no Phaser, Babylon, Unity WebGL, etc.) and **no heavy physics engines** unless explicitly approved by the user.
- **Audio:** WebAudio API for procedural sound (Phase 5).
- **Tooling:** ESLint + Prettier. Do not add any new npm dependencies without asking the user first.

## 2. Originality & IP Rules
- **Never** use Rockstar, GTA, or any third-party logos, characters, music, maps, or copied assets.
- All names, brands, shop signs, dialogue, missions, and 3D geometry must be **100% original**.

## 3. Architecture & Data-Driven Rules
- Keep `src/main.ts` as a minimal bootstrap only.
- **All world data** (zones, shops, villages, missions, vehicles, controls) MUST live in typed files under `src/data/`. Never hard-code coordinates, shop lists, or mission data inside `world/` or `systems/` renderers.
- Follow the folder boundaries:
  - `game/` — core loop, player, vehicle, camera, input, collision, state
  - `world/` — procedural 3D builders reading `src/data/`
  - `systems/` — gameplay & HUD/map/save/audio systems
  - `ui/` — DOM/CSS menus, shop UI, pause, toasts
  - `utils/` — math, seeded random, performance helpers, debug

## 4. Performance Rules (60 FPS Target)
- Use `THREE.InstancedMesh` for repeated props, trees, poles, stalls, and modular building parts.
- Reuse geometries and materials; never allocate `new THREE.Vector3()` / `Geometry` / `Material` inside the per-frame `update()` loop.
- Cap renderer pixel ratio (`Math.min(window.devicePixelRatio, 1.5)`).
- Keep collision checks lightweight (2D AABB / circle / spatial grid).

## 5. Gameplay Rules
- Support both **Keyboard + Mouse** and **Mobile Touch** controls seamlessly via `Input.ts`.
- Keep all systems resilient to pause/unpause and window resize.

## 6. Verification Rules (Mandatory)
- **Never claim a step or feature is done without testing it.**
- After every code change, run:
  1. `npm run build` (TypeScript typecheck + Vite production bundle must pass with 0 errors).
  2. `npm run lint` (ESLint must pass).
  3. Launch `npm run dev` and **verify in a real browser** that the app renders properly with **zero console errors**.
