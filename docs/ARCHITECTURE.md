# Architecture — Farrukhabad: Open World

## 1. Technology Stack & Rationale

| Technology | Why We Chose It |
| :--- | :--- |
| **TypeScript** | Strict typing for world data, entity states, and system interfaces; catches bugs at compile time. |
| **Vite** | Instant dev server HMR, zero-config TypeScript bundling, fast production builds for web and desktop wrappers. |
| **Three.js** | Lightweight, battle-tested WebGL/3D renderer with full control over instancing, custom low-poly meshes, and performance—no heavy engine overhead. |
| **Plain CSS** | Fast, zero-dependency HUD, menus, and responsive mobile touch overlays without React/framework bundle bloat. |
| **WebAudio API** | Zero-dependency procedural sound effects (engine hum, horn, footsteps, UI clicks, ambient river/market) in Phase 5. |
| **ESLint + Prettier** | Enforces consistent code style and catches common TypeScript/logic issues automatically. |

---

## 2. Folder Structure

```text
gta-farrukhabad/
  docs/                  GAME_DESIGN, MAP_PLAN, ARCHITECTURE, ROADMAP
  public/
    assets/              images, icons (later)
    audio/               sounds (later)
  src/
    main.ts              bootstrap only
    game/                Game, Player, Vehicle, CameraRig, Input, Collision, GameState
    world/               WorldBuilder, CityBuilder, VillageBuilder, Roads, River, Buildings, Props, Signs, Trees
    systems/             Traffic, Pedestrians, Police, Missions, Shops, HUD, Minimap, BigMap, SaveGame, Audio
    data/                zones.ts, shops.ts, villages.ts, missions.ts, vehicles.ts, controls.ts
    ui/                  menus, shop menu, pause, toasts (DOM/CSS)
    utils/               math, random, performance, debug
    styles/              main.css, hud.css, menus.css
  index.html
  package.json, tsconfig.json, vite.config.ts, .gitignore
  AGENTS.md, README.md
```

---

## 3. How Systems Communicate

- **`Game` (`src/game/Game.ts`)** owns the main `requestAnimationFrame` loop (`dt` clamped to avoid physics spikes), Three.js `Scene`/`Renderer`, and coordinates `GameState`, `WorldBuilder`, and `systems/`.
- **State & Events:** `GameState` holds live runtime state (player HP, cash, wanted level, active mission, current vehicle, pause flag). Systems read/update `GameState` or emit lightweight typed events (e.g., `onMissionComplete`, `onWantedChange`, `onEnterShop`) so UI (`HUD`, `ui/`) stays decoupled from 3D rendering.
- **Input (`src/game/Input.ts`):** Unifies keyboard, mouse, and mobile touch controls into a single normalized input snapshot consumed by `Player`, `Vehicle`, and `CameraRig`.
- **UI (`src/ui/` & `src/systems/HUD.ts`):** Pure DOM/CSS overlays driven by `GameState` updates—never coupled to Three.js internals.

---

## 4. Data-Driven Design

- **Zero hard-coded world placements in render code.**
- All coordinates, dimensions, colors, shop inventories, vehicle stats, village layouts, and mission definitions live in typed files under `src/data/`:
  - `zones.ts` — City districts, ghats, restricted zones
  - `shops.ts` — All 13 shop types with positions, names, and items
  - `villages.ts` — All 10 towns/villages with layout seeds and landmarks
  - `missions.ts` — Story & side-job definitions, waypoints, rewards
  - `vehicles.ts` — Speed, acceleration, handling, dimensions, colors
  - `controls.ts` — Keybindings and mobile layout config
- `WorldBuilder`, `CityBuilder`, and `VillageBuilder` read `src/data/` and procedurally instantiate 3D meshes from those definitions.

---

## 5. Performance Strategy (Target: 60 FPS on Mid-Range Laptop)

1. **InstancedMesh Everywhere:** Repeated props (trees, streetlamps, market stalls, electric poles, tractors, parked props, building blocks) use `THREE.InstancedMesh` to keep draw calls low (< 150 draw calls in view).
2. **Shared Geometry & Materials:** A central material/geometry cache in `world/` reuses `BufferGeometry` and `MeshStandardMaterial`/`MeshLambertMaterial` instances across the entire map.
3. **Capped Pixel Ratio:** `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))` (or `2` max) to prevent 4K/Retina GPU bottlenecks.
4. **Distance Culling / Zone Chunking:** Distant village props and dynamic traffic/pedestrians are updated/rendered only within an active radius around the player; simple fog (`THREE.Fog`) hides the far horizon cleanly.
5. **Lightweight Collision:** AABB / 2D spatial grid / circle-vs-box checks in `Collision.ts` instead of heavy per-triangle physics engines.
6. **Shadow Discipline:** Single directional sun shadow map with tight frustum around the player (or toggleable low/medium/high quality in settings).

---

## 6. Downloadable Windows Version Later (Same Codebase)

- Because the game is pure **Vite + TypeScript + Three.js + DOM/CSS** with zero browser-exclusive server dependencies:
  - `npm run build` outputs a self-contained static `dist/` folder.
  - In **Phase 6**, we wrap `dist/` with **Tauri** (preferred for tiny ~10 MB installer & native performance) or **Electron** to produce a standalone `.exe` / Windows installer.
  - `SaveGame.ts` abstracts storage behind a simple adapter (`localStorage` on web, local JSON file via Tauri/Electron bridge on Windows).
