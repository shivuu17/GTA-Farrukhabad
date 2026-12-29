# Map Plan — Farrukhabad District (Compressed Open World)

The world is a single seamless, compressed 3D map representing **Farrukhabad district** (City Center, Fatehgarh, Ganga Riverfront, Highways, and 10 surrounding Towns/Villages). Every zone is defined in `src/data/zones.ts` and `src/data/villages.ts`.

---

## 1. City & Riverfront Zones

| Zone | What Is There | What the Player Can Do | Build Phase |
| :--- | :--- | :--- | :--- |
| **Farrukhabad Junction** | Main railway station building, platforms, parked autos, chai/paan stalls, taxi stand. | Spawn/hub area, pick up auto-rickshaw jobs, buy chai/snacks, start early missions. | **Phase 2** |
| **Railway Road** | Busy commercial stretch connecting Junction to Sadar Bazar; mobile, medical, and kirana shops; dense traffic. | Shop for supplies, weave through traffic, take delivery runs. | **Phase 2** |
| **Sadar Bazar** | Dense market street, kapda/block-print shops, mithaas, salon, pedestrian crowd. | Buy outfits/block-print styles, eat mithaas, explore tight market alleys. | **Phase 2** |
| **Nehru Road Market** | Wide market avenue, electronics/mobile shops, banks/ATMs, sabzi vendors. | Use Bank/ATM, shop at mobile/sabzi stalls, high-visibility driving. | **Phase 2** |
| **Civil Lines** | Tree-lined wider roads, administrative buildings, bungalows, parks. | Smooth high-speed driving, Police/admin mission pickups. | **Phase 2** |
| **Awas Vikas** | Planned residential colony, apartment blocks, neighborhood parks, kirana & medical shops. | Explore residential streets, find hidden collectibles/stunts, local errands. | **Phase 2** |
| **Old City Galiyan** | Narrow winding lanes, old brick facades, tight corners, paan/chai corners. | Foot chases, escaping police cars (too narrow for wide vehicles), bike shortcuts. | **Phase 2** |
| **Lal Darwaza** | Historic red-gate landmark arch, roundabout junction, street vendors. | Iconic landmark navigation point, roundabout drifting, meet mission contacts. | **Phase 2** |
| **Bus Stand** | Inter-city bus depot, parked buses, dhabas, ticket counters, mechanic nearby. | Grab fast vehicles, eat at dhaba, start highway/village transport missions. | **Phase 2** |
| **Aalu Mandi** | Large wholesale potato market, loading bays, trucks, tractors, sabzi/produce stalls. | Potato crate delivery missions, drive tractors/mini-trucks. | **Phase 2** |
| **Hospital** | District hospital building, ambulance bay, medical stores outside. | Respawn point when HP reaches 0; buy full health/medkits. | **Phase 2** (respawn hook in Phase 4) |
| **Police Station** | Kotwali / Police HQ, parked police jeeps, holding gate. | Respawn point when busted; wanted-level patrol hub. | **Phase 2** (police AI in Phase 4) |
| **College** | Campus buildings, courtyard, boundary wall, cycle/bike stands, nearby chai & stationery stalls. | Hangout/stunt ramp area, student errand missions. | **Phase 2** |
| **Fatehgarh Cantonment** | **Restricted Zone** — fenced perimeter, guard posts, barracks, parade ground. | Trespassing triggers immediate **3-Star Wanted Level**; high-risk stealth/escape missions. | **Phase 2** (geometry) / **Phase 4** (restriction & wanted trigger) |
| **Ganga River + Ghats & Bridge** | Wide flowing Ganga river; **Panchal Ghat**, **Quila Ghat**, **Rani Ghat** with steps & temples; road bridge crossing; moored/drivable boats. | Swim, pilot boats along the Ganga, cross the bridge to Amritpur/Rajepur, ghat missions. | **Phase 2** (river, bridge, ghats) / **Phase 3** (cross-river connections) |

---

## 2. Surrounding Towns & Villages (Connected by District Highways)

Each town/village features **houses, chaupal/panchayat, school, temple/mosque-style buildings, tea stall, general store, surrounding agricultural fields, tube wells, and tractors**.

| Town / Village | Location & Flavor | What the Player Can Do | Build Phase |
| :--- | :--- | :--- | :--- |
| **Kaimganj** | Northwest town; tobacco/mango orchards, market strip, petrol pump, mechanic. | Refuel/repair, orchard & market delivery missions, highway racing. | **Phase 3** |
| **Mohammadabad** | West-southwest town on highway; busy crossing, dhaba, general store, chaupal. | Highway stopover, dhaba heal, tractor driving, village jobs. | **Phase 3** |
| **Kamalganj** | South highway town; railway halt feel, sabzi/kirana shops, fields & tube wells. | Southern highway checkpoint, produce transport to Aalu Mandi. | **Phase 3** |
| **Shamsabad** | North-northwest town near river plain; brick houses, temple/mosque-style landmarks, tea stall. | Northern route exploration, boat/riverbank access, local errands. | **Phase 3** |
| **Nawabganj** | Western rural town; panchayat bhawan, school, lush fields, tractors. | Rural off-road driving, tractor challenges, chaupal missions. | **Phase 3** |
| **Amritpur** | Across the Ganga (east/trans-Ganga); floodplains, tube wells, rural market. | Cross Ganga bridge or take a boat to reach; trans-Ganga delivery runs. | **Phase 3** |
| **Rajepur** | Trans-Ganga village east of bridge; farmland, chaupal, tea stall, general store. | Explore eastern countryside, evade city police across the river. | **Phase 3** |
| **Barhpur** | Peri-urban edge near city/Fatehgarh; transitional houses, school, fields. | Quick transition between city chaos and rural roads. | **Phase 3** |
| **Sankisa** | Historic/heritage village; stupa/monument-inspired landmark, school, fields, tea stall. | Sightseeing, heritage tourism/escort missions, rural exploration. | **Phase 3** |
| **Kampil** | Ancient/historic town in northwest; temple-style architecture, ghat/river edge, market. | Long-distance road trip, historic landmark mission finale. | **Phase 3** |

---

## 3. Shops Everywhere (`src/data/shops.ts`)

All 13 shop categories are placed across both City zones and Towns/Villages:

1. **Chai Stall** — Quick HP heal + stamina boost (every neighborhood & village).
2. **Mithaas (Sweet Shop)** — Medium HP heal (Sadar Bazar, Railway Road, Kaimganj, etc.).
3. **Dhaba** — Full meal HP heal (Bus Stand, highways, Mohammadabad, Kamalganj).
4. **Kirana (General Store)** — Basic provisions & snacks (Awas Vikas, all villages).
5. **Mobile Shop** — Map/radar & utility upgrades (Railway Road, Nehru Road Market).
6. **Kapda / Block-Print** — Farrukhabad famous block-print outfits & colors (Sadar Bazar).
7. **Medical Store** — Full heal / medkits (Hospital, Railway Road, Awas Vikas).
8. **Salon** — Character style presets (Sadar Bazar, Civil Lines).
9. **Paan Shop** — Small cheap buff & local flavor (Junction, Lal Darwaza, Old City).
10. **Sabzi Vendor** — Fresh produce / delivery pickups (Nehru Road, Aalu Mandi, villages).
11. **Mechanic** — Vehicle repair & respray (Bus Stand, Aalu Mandi, Kaimganj, highways).
12. **Petrol Pump** — Refuel vehicles (Highways, Civil Lines/Fatehgarh edge, Kaimganj, Kamalganj).
13. **Bank / ATM** — Check cash ledger / deposit (Nehru Road Market, Civil Lines, Kaimganj).
