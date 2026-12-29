# Game Design Document — Farrukhabad: Open World

**Working Title:** GTA Farrukhabad  
**Official Title:** *Farrukhabad: Open World*  
**Platform:** Web browser first (desktop & mobile), downloadable Windows desktop app later (from the same codebase)  
**Originality Notice:** 100% original IP, original characters, original story, original procedural/custom audio, and original low-poly 3D assets. Zero Rockstar/GTA logos, characters, music, maps, or copied assets.

---

## 1. Game Overview

*Farrukhabad: Open World* is a 3D third-person open-world action-exploration game set in a compressed, vibrant rendition of **Farrukhabad district, Uttar Pradesh, India**—spanning the bustling city center, Fatehgarh, the Ganga riverfront and ghats, highways, and surrounding towns and villages.

Players explore on foot, by bicycle/motorcycle, auto-rickshaw, car, or tractor; take on local jobs and story missions; interact with street vendors and shops; evade or outsmart local police when causing trouble; and experience a living day-night cycle with traffic, pedestrians, and district landmarks.

---

## 2. Player Character & States

- **Protagonist:** An original local youth from Farrukhabad (e.g., *Aarav*, customizable outfit colors via kapda/block-print shops later).
- **Core Stats:**
  - **Health (HP):** 0–100. Depleted by crashes, falls, or police/hazard damage. Restored at dhaba/chai/mithaas/medical shops or Hospital respawn.
  - **Stamina:** Used for sprinting and swimming; regenerates when walking or resting.
  - **Cash (₹):** Earned from missions, deliveries, and odd jobs; spent at shops, mechanics, and petrol pumps.
- **Player States:**
  - `ON_FOOT`: Walk, sprint, jump, swim (in Ganga), enter/exit vehicles, interact with shops/NPCs/mission markers.
  - `DRIVING`: Drive/ride cars, bikes, auto-rickshaws, tractors, or boats; honk horn, headlights, exit vehicle.

---

## 3. Controls (Keyboard + Mobile)

### Desktop (Keyboard + Mouse)
| Action | Key(s) |
| :--- | :--- |
| Move / Steer | `W A S D` or `Arrow Keys` |
| Sprint / Handbrake | `Shift` / `Space` |
| Jump (On Foot) | `Space` |
| Enter / Exit Vehicle | `F` or `E` |
| Interact (Shop / Mission / NPC) | `E` |
| Horn / Action | `H` |
| Camera Orbit / Look | Mouse drag or Pointer Lock (optional toggle) |
| Big Map | `M` |
| Pause / Menu | `Esc` |
| Quick Save (when allowed) | `F5` (or Pause Menu) |

### Mobile (Touch Overlay)
- **Left Thumb:** Virtual analog joystick (movement on foot, steering when driving).
- **Right Side Buttons (Context-Sensitive):**
  - On Foot: `Sprint`, `Jump`, `Interact` (appears near shops/markers), `Enter Vehicle` (appears near vehicles).
  - Driving: `Accelerate`, `Brake/Reverse`, `Exit Vehicle`, `Horn`.
- **Top Bar:** `Map` tap (opens Big Map), `Pause` button.

---

## 4. Core Gameplay Loop

1. **Explore** the city, ghats, and surrounding villages on foot or by vehicle.
2. **Earn ₹** by completing missions, delivery runs (e.g., Aalu Mandi produce, block-print parcels, passenger auto rides), and side jobs.
3. **Spend ₹** at local shops (food/chai for health, kapda/block-print for outfits, mechanic for vehicle repair/upgrades, petrol pump for fuel if enabled, mobile shop for upgrades/radio).
4. **Manage Heat (Wanted Level)** when breaking laws (reckless crashes, speeding past police, entering Fatehgarh Cantonment restricted zone).
5. **Save Progress** and unlock new missions and areas of the district.

---

## 5. HUD (Heads-Up Display)

- **Top-Right:**
  - Health bar (red/green), Stamina/Armor indicator
  - Cash (`₹`) counter
  - Wanted level stars (1–5 stars, flashing when active)
  - In-game clock & time-of-day icon
- **Bottom-Left:**
  - Circular/square **Minimap** rotating or north-up with player arrow, road network, nearby shops, and active mission waypoint.
- **Bottom-Right (Driving only):**
  - Vehicle name, speed (`km/h`), and basic condition/fuel bar.
- **Top-Center / Contextual:**
  - Interaction prompts (`Press E to enter Chai Stall`), mission objective banner, and toast notifications.

---

## 6. Wanted & Police System

- **Levels 1 to 5 Stars:**
  - **1 Star:** Minor infraction (hitting pedestrians/vehicles, petty disturbance). Nearby foot/patrol police investigate.
  - **2 Stars:** Repeated offenses or evading 1-star. Police jeeps spawn on nearby roads and pursue.
  - **3 Stars:** Heavy chaos or entering **Fatehgarh Cantonment** restricted zone. Faster interceptors and roadblocks.
  - **4–5 Stars:** High-alert district-wide pursuit with barricades.
- **Cooldown:** Breaking line of sight and staying out of police search radius causes stars to flash and clear after a timer.
- **Busted / Wasted:** Getting caught or reaching 0 HP respawns the player at the nearest **Police Station** (with a small fine) or **Hospital**.

---

## 7. Missions System

- **Data-driven** via `src/data/missions.ts`.
- **Mission Types:**
  - **Story / District Missions:** Multi-step objectives introducing Farrukhabad landmarks (e.g., Railway Junction pickup, Aalu Mandi transport, Sankisa heritage run, Ganga Ghat boat crossing).
  - **Side Jobs / Repeatable:** Auto-rickshaw passenger drop-offs, Chai/Dhaba delivery, Mechanic vehicle recovery.
- **Flow:** Walk/drive into glowing mission marker → Briefing toast/dialog → Objective waypoints on Minimap & Big Map → Completion reward (`₹` + unlocks).

---

## 8. Shops System

- Every shop is defined in `src/data/shops.ts` with coordinates, zone, type, name, and inventory/services.
- Entering a shop marker opens a clean DOM/CSS **Shop Menu** (`src/ui/`) where the player can buy items or services with `₹`:
  - **Chai Stall / Dhaba / Mithaas:** Restore HP (+stamina boost).
  - **Medical Store:** Medkits / full health restore.
  - **Kirana / Paan / Sabzi:** Snacks, small buffs, or mission items.
  - **Kapda / Block-Print:** Unlock/equip Farrukhabad-style outfits & colors.
  - **Mechanic:** Repair damaged vehicle, respray color.
  - **Petrol Pump:** Refuel vehicle.
  - **Mobile Shop:** Map/radar upgrades or ringtone/radio unlocks.
  - **Salon:** Appearance/hairstyle presets.
  - **Bank / ATM:** Deposit/check balance & transaction log.

---

## 9. Save System

- **LocalStorage** (`src/systems/SaveGame.ts`) for web, seamlessly portable to filesystem JSON in the Windows desktop build.
- Saves: player position, cash, health, owned/last vehicle, unlocked outfits, completed missions, and settings (audio volume, graphics quality, mobile controls toggle).
- Supports **Auto-Save** after missions/purchases and **Manual Save/Load** from the Pause Menu.

---

## 10. Art Style

- **Low-Poly Stylized 3D:** Clean faceted/flat-shaded or crisp vertex-colored/simple-material geometry for high clarity and 60 FPS performance.
- **Warm North-Indian Palette:** Terracotta brick, lime-washed walls, ochre dust, vibrant shop signboards (Hindi/English original fictional names), lush green agricultural fields, and shimmering blue-brown Ganga river water.
- **Original Assets Only:** Procedural geometry builders in `src/world/` (`Buildings`, `Props`, `Signs`, `Trees`, `River`, `Roads`) and original vehicle/character meshes.
