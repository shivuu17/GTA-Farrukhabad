// Typed city zones, roads, station, buildings, trees, and lamps for Phase 2 Farrukhabad City.
import { createSeededRandom } from '../utils/random';

export interface RoadSegment {
  id: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width: number;
  hasCrossings?: boolean;
}

export interface ZoneDef {
  id: string;
  name: string;
  hindiName: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  labelX: number;
  labelZ: number;
  restricted?: boolean;
}

export interface BuildingDef {
  id: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  color: number;
  roofColor: number;
  hasWindows: boolean;
}

export interface TreeDef {
  x: number;
  z: number;
  scale: number;
}

export interface LampDef {
  x: number;
  z: number;
  rotationY: number;
}

export interface BenchDef {
  x: number;
  z: number;
  rotationY: number;
}

export interface StationDef {
  name: string;
  hindiName: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  platformZ: number;
  platformWidth: number;
  platformDepth: number;
  trackZs: number[];
}

export interface ZoneBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  boundaryMessage: string;
}

export const TEST_ZONE_NAME = 'Farrukhabad Junction';

export const TEST_ZONE_BOUNDS: ZoneBounds = {
  minX: -1020,
  maxX: 980,
  minZ: -840,
  maxZ: 740,
  boundaryMessage: 'Farrukhabad district border — aage aur kuch nahi hai',
};

export const GANGA_RIVER_BOUNDS = {
  minX: 214,
  maxX: 306,
  minZ: -850,
  maxZ: 750,
  bridgeZMin: -6.5,
  bridgeZMax: 6.5,
};

export const PLAYER_SPAWN = {
  x: 0,
  z: -8,
  heading: 0,
};

export const STATION_DEF: StationDef = {
  name: 'Farrukhabad Junction',
  hindiName: 'फर्रुखाबाद जंक्शन',
  x: 0,
  z: -22,
  width: 44,
  depth: 12,
  height: 8.5,
  platformZ: -33,
  platformWidth: 72,
  platformDepth: 7.5,
  trackZs: [-40, -45.5],
};

export const CITY_ZONES: ZoneDef[] = [
  { id: 'junction', name: 'Farrukhabad Junction', hindiName: 'फर्रुखाबाद जंक्शन', minX: -60, maxX: 60, minZ: -60, maxZ: 6, labelX: 0, labelZ: -22 },
  { id: 'railway_road', name: 'Railway Road', hindiName: 'रेलवे रोड', minX: -60, maxX: 55, minZ: 6, maxZ: 45, labelX: -22, labelZ: 20 },
  { id: 'lal_darwaza', name: 'Lal Darwaza', hindiName: 'लाल दरवाज़ा', minX: 55, maxX: 75, minZ: -15, maxZ: 15, labelX: 65, labelZ: 0 },
  { id: 'sadar_bazar', name: 'Sadar Bazar', hindiName: 'सदर बाज़ार', minX: 75, maxX: 135, minZ: 6, maxZ: 60, labelX: 102, labelZ: 32 },
  { id: 'nehru_road', name: 'Nehru Road Market', hindiName: 'नेहरू रोड मार्केट', minX: -60, maxX: 60, minZ: 45, maxZ: 112, labelX: 12, labelZ: 65 },
  { id: 'old_city', name: 'Old City Galiyan', hindiName: 'पुरानी बस्ती', minX: 70, maxX: 135, minZ: -70, maxZ: -6, labelX: 102, labelZ: -38 },
  { id: 'civil_lines', name: 'Civil Lines', hindiName: 'सिविल लाइंस', minX: -195, maxX: -72, minZ: -135, maxZ: -6, labelX: -120, labelZ: -65 },
  { id: 'awas_vikas', name: 'Awas Vikas Colony', hindiName: 'आवास विकास', minX: -195, maxX: -72, minZ: 6, maxZ: 112, labelX: -120, labelZ: 60 },
  { id: 'police_station', name: 'Kotwali Police Station', hindiName: 'कोतवाली थाना', minX: -60, maxX: -10, minZ: -130, maxZ: -80, labelX: -35, labelZ: -102 },
  { id: 'hospital', name: 'District Hospital', hindiName: 'जिला अस्पताल', minX: 145, maxX: 198, minZ: -70, maxZ: -20, labelX: 170, labelZ: -45 },
  { id: 'bus_stand', name: 'Bus Stand', hindiName: 'बस अड्डा', minX: -55, maxX: 55, minZ: 115, maxZ: 178, labelX: 0, labelZ: 150 },
  { id: 'aalu_mandi', name: 'Aalu Mandi', hindiName: 'आलू मंडी', minX: -190, maxX: -72, minZ: 115, maxZ: 178, labelX: -115, labelZ: 152 },
  { id: 'college', name: 'Farrukhabad College', hindiName: 'कॉलेज परिसर', minX: 72, maxX: 135, minZ: 115, maxZ: 178, labelX: 104, labelZ: 150 },
  { id: 'fatehgarh_cantt', name: 'Fatehgarh Cantonment', hindiName: 'फतेहगढ़ कैंट', minX: 146, maxX: 198, minZ: 35, maxZ: 135, labelX: 172, labelZ: 82, restricted: true },
  { id: 'panchal_ghat', name: 'Panchal Ghat', hindiName: 'पांचाल घाट', minX: 146, maxX: 215, minZ: -35, maxZ: 25, labelX: 194, labelZ: -12 },
  { id: 'quila_ghat', name: 'Quila Ghat', hindiName: 'किला घाट', minX: 146, maxX: 215, minZ: -125, maxZ: -70, labelX: 194, labelZ: -92 },
  { id: 'rani_ghat', name: 'Rani Ghat', hindiName: 'रानी घाट', minX: 146, maxX: 215, minZ: 135, maxZ: 180, labelX: 194, labelZ: 145 },
];

export const PHASE1_ROADS: RoadSegment[] = [
  // East-West arterials
  { id: 'railway_road', x1: -195, z1: 0, x2: 325, z2: 0, width: 11, hasCrossings: true },
  { id: 'north_bypass', x1: -195, z1: -75, x2: 198, z2: -75, width: 10, hasCrossings: true },
  { id: 'nehru_road', x1: -195, z1: 65, x2: 142, z2: 65, width: 11, hasCrossings: true },
  { id: 'south_mandi_road', x1: -195, z1: 140, x2: 198, z2: 140, width: 10, hasCrossings: true },
  // North-South arterials
  { id: 'west_civil_ave', x1: -140, z1: -155, x2: -140, z2: 175, width: 10, hasCrossings: true },
  { id: 'west_avenue', x1: -65, z1: -155, x2: -65, z2: 175, width: 10, hasCrossings: true },
  { id: 'central_link', x1: 0, z1: 0, x2: 0, z2: 175, width: 10, hasCrossings: true },
  { id: 'lal_darwaza_ave', x1: 65, z1: -155, x2: 65, z2: 175, width: 10, hasCrossings: true },
  { id: 'riverfront_road', x1: 140, z1: -155, x2: 140, z2: 175, width: 10, hasCrossings: true },
  // Sadar Bazar & Old City narrower lanes
  { id: 'sadar_inner_ns', x1: 102, z1: 0, x2: 102, z2: 65, width: 6.5 },
  { id: 'sadar_inner_ew', x1: 65, z1: 32, x2: 140, z2: 32, width: 6.5 },
  { id: 'oldcity_gali_ns', x1: 102, z1: -75, x2: 102, z2: 0, width: 4.5 },
  { id: 'oldcity_gali_ew', x1: 65, z1: -38, x2: 140, z2: -38, width: 4.5 },
];

const BUILDING_PALETTE = [
  0xd9b89c, 0xc97b63, 0xe2d4b7, 0xa8c6cf, 0xd4a373, 0xc5b8a5, 0xe09f67, 0xb5838d,
];
const ROOF_PALETTE = [0x6d597a, 0x5c5346, 0x8d5b4c, 0x4a5759];

function generateCityBuildings(): BuildingDef[] {
  const rng = createSeededRandom(202602);
  const buildings: BuildingDef[] = [];

  const slots: Array<{ x: number; z: number; maxW: number; maxD: number; tall?: boolean }> = [
    // Railway Road & Nehru Road
    { x: -46, z: 22, maxW: 14, maxD: 12 },
    { x: -24, z: 22, maxW: 14, maxD: 12 },
    { x: -46, z: 44, maxW: 14, maxD: 12 },
    { x: -24, z: 44, maxW: 14, maxD: 12 },
    { x: 24, z: 22, maxW: 14, maxD: 12 },
    { x: 46, z: 22, maxW: 14, maxD: 12 },
    { x: 24, z: 44, maxW: 14, maxD: 12 },
    { x: 46, z: 44, maxW: 14, maxD: 12 },
    { x: -46, z: 88, maxW: 14, maxD: 12 },
    { x: -24, z: 88, maxW: 14, maxD: 12 },
    { x: -46, z: 112, maxW: 14, maxD: 12 },
    { x: -24, z: 112, maxW: 14, maxD: 12 },
    { x: 24, z: 88, maxW: 14, maxD: 12 },
    { x: 46, z: 88, maxW: 14, maxD: 12 },
    { x: 24, z: 112, maxW: 14, maxD: 12 },
    { x: 46, z: 112, maxW: 14, maxD: 12 },

    // Sadar Bazar dense blocks
    { x: 82, z: 19, maxW: 10, maxD: 9 },
    { x: 92, z: 19, maxW: 8, maxD: 9 },
    { x: 114, z: 19, maxW: 10, maxD: 9 },
    { x: 126, z: 19, maxW: 10, maxD: 9 },
    { x: 82, z: 48, maxW: 10, maxD: 10 },
    { x: 92, z: 48, maxW: 8, maxD: 10 },
    { x: 114, z: 48, maxW: 10, maxD: 10 },
    { x: 126, z: 48, maxW: 10, maxD: 10 },

    // Old City galiyan houses
    { x: 82, z: -20, maxW: 11, maxD: 11 },
    { x: 122, z: -20, maxW: 11, maxD: 11 },
    { x: 82, z: -56, maxW: 11, maxD: 11 },
    { x: 122, z: -56, maxW: 11, maxD: 11 },

    // Civil Lines bungalows (spaced, wide)
    { x: -112, z: -48, maxW: 16, maxD: 14 },
    { x: -88, z: -22, maxW: 14, maxD: 13 },
    { x: -168, z: -48, maxW: 18, maxD: 15 },
    { x: -168, z: -20, maxW: 16, maxD: 14 },
    { x: -112, z: -108, maxW: 18, maxD: 15 },
    { x: -168, z: -108, maxW: 18, maxD: 15 },

    // Awas Vikas Colony
    { x: -114, z: 24, maxW: 15, maxD: 13, tall: true },
    { x: -88, z: 24, maxW: 14, maxD: 13, tall: true },
    { x: -168, z: 24, maxW: 16, maxD: 14, tall: true },
    { x: -168, z: 46, maxW: 16, maxD: 14, tall: true },
    { x: -114, z: 92, maxW: 15, maxD: 14, tall: true },
    { x: -88, z: 112, maxW: 14, maxD: 13, tall: true },
    { x: -168, z: 92, maxW: 16, maxD: 14, tall: true },

    // North-Central behind station
    { x: 24, z: -108, maxW: 18, maxD: 16 },
    { x: 98, z: -108, maxW: 18, maxD: 16 },

    // Near Aalu Mandi & College
    { x: -168, z: 160, maxW: 18, maxD: 14 },
    { x: 166, z: -108, maxW: 16, maxD: 14 },
  ];

  slots.forEach((slot, i) => {
    const width = slot.maxW * (0.76 + rng() * 0.22);
    const depth = slot.maxD * (0.76 + rng() * 0.22);
    const height = slot.tall ? 11 + rng() * 10 : 5.5 + rng() * 12;
    buildings.push({
      id: `bldg_${i}`,
      x: slot.x + (rng() - 0.5) * 1.2,
      z: slot.z + (rng() - 0.5) * 1.2,
      width,
      depth,
      height,
      color: BUILDING_PALETTE[Math.floor(rng() * BUILDING_PALETTE.length)],
      roofColor: ROOF_PALETTE[Math.floor(rng() * ROOF_PALETTE.length)],
      hasWindows: true,
    });
  });

  return buildings;
}

function generateTrees(): TreeDef[] {
  const rng = createSeededRandom(9922);
  const coords: Array<[number, number]> = [
    [-34, -13], [34, -13], [-105, -10], [-82, -10], [82, -10],
    [-36, 10], [36, 10], [-102, 74], [-36, 74], [36, 74],
    // Civil Lines lush avenue trees
    [-132, -32], [-132, -58], [-150, -32], [-150, -58], [-150, -92],
    // Awas Vikas park trees (-110, 46)
    [-122, 42], [-100, 42], [-122, 54], [-100, 54],
    // Riverfront & ghat trees
    [152, -14], [152, -102], [152, 16], [152, 152],
    // Bus Stand & College
    [-14, 128], [14, 128], [82, 128], [124, 128],
  ];
  return coords.map(([x, z]) => ({ x, z, scale: 0.85 + rng() * 0.45 }));
}

function generateStreetLamps(): LampDef[] {
  const lamps: LampDef[] = [];
  for (let x = -180; x <= 180; x += 36) {
    if (Math.abs(x) < 12 || Math.abs(Math.abs(x) - 65) < 9 || Math.abs(Math.abs(x) - 140) < 9) continue;
    lamps.push({ x, z: -7.2, rotationY: 0 });
    lamps.push({ x, z: 7.2, rotationY: Math.PI });
    if (x < 135) {
      lamps.push({ x, z: 58.2, rotationY: 0 });
    }
    lamps.push({ x, z: 133.2, rotationY: 0 });
  }
  for (const x of [-24, 0, 24]) {
    lamps.push({ x, z: -30.2, rotationY: Math.PI });
  }
  // Bridge lamps
  for (let x = 225; x <= 295; x += 35) {
    lamps.push({ x, z: -5.8, rotationY: 0 });
    lamps.push({ x, z: 5.8, rotationY: Math.PI });
  }
  return lamps;
}

function generateBenches(): BenchDef[] {
  return [
    { x: -16, z: -31.5, rotationY: Math.PI },
    { x: -8, z: -31.5, rotationY: Math.PI },
    { x: 8, z: -31.5, rotationY: Math.PI },
    { x: 16, z: -31.5, rotationY: Math.PI },
    { x: -112, z: 46, rotationY: 0 },
    { x: 196, z: -18, rotationY: -Math.PI / 2 },
    { x: 196, z: -88, rotationY: -Math.PI / 2 },
    { x: 196, z: 95, rotationY: -Math.PI / 2 },
  ];
}

export const PHASE1_BUILDINGS: BuildingDef[] = generateCityBuildings();
export const PHASE1_TREES: TreeDef[] = generateTrees();
export const PHASE1_LAMPS: LampDef[] = generateStreetLamps();
export const PHASE1_BENCHES: BenchDef[] = generateBenches();
