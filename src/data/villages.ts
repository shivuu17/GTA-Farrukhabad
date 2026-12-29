// Typed data for all 10 Farrukhabad district towns & villages, highways, milestones, and direction boards.
import { ShopDef } from './shops';
import { RoadSegment } from './zones';

export type VillageSize = 'town' | 'village';
export type VillageSpecial = 'stupa' | 'temple_pond' | 'cold_storage' | 'none';

export interface VillageDef {
  id: string;
  name: string;
  hindiName: string;
  x: number;
  z: number;
  radius: number;
  size: VillageSize;
  houseCount: number;
  special: VillageSpecial;
  entrySignPos: [number, number, number]; // x, z, rotationY
  speedBreakerPos: [number, number, number]; // x, z, rotationY
}

export interface MilestoneDef {
  x: number;
  z: number;
  rotationY: number;
  text: string;
}

export interface DirectionBoardDef {
  x: number;
  z: number;
  rotationY: number;
  line1: string;
  line2: string;
}

export interface FieldPatchDef {
  x: number;
  z: number;
  width: number;
  depth: number;
  crop: 'wheat' | 'sarson' | 'potato';
  hasTubeWell?: boolean;
  hasPond?: boolean;
}

export const DISTRICT_BOUNDS = {
  minX: -1020,
  maxX: 980,
  minZ: -840,
  maxZ: 740,
  boundaryMessage: 'Farrukhabad district border — aage aur kuch nahi hai',
};

export const DISTRICT_VILLAGES: VillageDef[] = [
  {
    id: 'barhpur',
    name: 'Barhpur',
    hindiName: 'बढ़पुर',
    x: -310,
    z: 65,
    radius: 65,
    size: 'village',
    houseCount: 18,
    special: 'none',
    entrySignPos: [-252, 56, Math.PI / 2],
    speedBreakerPos: [-260, 65, Math.PI / 2],
  },
  {
    id: 'mohammadabad',
    name: 'Mohammadabad',
    hindiName: 'मोहम्मदाबाद',
    x: -540,
    z: 240,
    radius: 95,
    size: 'town',
    houseCount: 36,
    special: 'none',
    entrySignPos: [-468, 228, Math.PI / 3],
    speedBreakerPos: [-478, 234, Math.PI / 3],
  },
  {
    id: 'nawabganj',
    name: 'Nawabganj',
    hindiName: 'नवाबगंज',
    x: -660,
    z: -120,
    radius: 75,
    size: 'village',
    houseCount: 22,
    special: 'none',
    entrySignPos: [-595, -110, Math.PI / 2],
    speedBreakerPos: [-605, -120, Math.PI / 2],
  },
  {
    id: 'sankisa',
    name: 'Sankisa',
    hindiName: 'संकिसा',
    x: -820,
    z: 280,
    radius: 85,
    size: 'village',
    houseCount: 20,
    special: 'stupa',
    entrySignPos: [-752, 268, Math.PI / 2],
    speedBreakerPos: [-762, 276, Math.PI / 2],
  },
  {
    id: 'kaimganj',
    name: 'Kaimganj',
    hindiName: 'कायमगंज',
    x: -560,
    z: -520,
    radius: 105,
    size: 'town',
    houseCount: 42,
    special: 'none',
    entrySignPos: [-490, -495, Math.PI / 4],
    speedBreakerPos: [-500, -502, Math.PI / 4],
  },
  {
    id: 'kampil',
    name: 'Kampil',
    hindiName: 'कम्पिल',
    x: -840,
    z: -640,
    radius: 85,
    size: 'village',
    houseCount: 24,
    special: 'temple_pond',
    entrySignPos: [-772, -618, Math.PI / 3],
    speedBreakerPos: [-782, -624, Math.PI / 3],
  },
  {
    id: 'shamsabad',
    name: 'Shamsabad',
    hindiName: 'शमसाबाद',
    x: -180,
    z: -580,
    radius: 80,
    size: 'village',
    houseCount: 24,
    special: 'none',
    entrySignPos: [-165, -512, 0],
    speedBreakerPos: [-180, -520, 0],
  },
  {
    id: 'kamalganj',
    name: 'Kamalganj',
    hindiName: 'कमालगंज',
    x: 20,
    z: 540,
    radius: 95,
    size: 'town',
    houseCount: 36,
    special: 'none',
    entrySignPos: [8, 468, 0],
    speedBreakerPos: [20, 476, 0],
  },
  {
    id: 'amritpur',
    name: 'Amritpur',
    hindiName: 'अमृतपुर',
    x: 560,
    z: -60,
    radius: 85,
    size: 'village',
    houseCount: 22,
    special: 'cold_storage',
    entrySignPos: [490, -50, -Math.PI / 2],
    speedBreakerPos: [500, -56, -Math.PI / 2],
  },
  {
    id: 'rajepur',
    name: 'Rajepur',
    hindiName: 'राजेपुर',
    x: 780,
    z: 240,
    radius: 80,
    size: 'village',
    houseCount: 20,
    special: 'cold_storage',
    entrySignPos: [718, 212, -Math.PI / 4],
    speedBreakerPos: [726, 218, -Math.PI / 4],
  },
];

// Highways & rural loop roads connecting City <-> all 10 towns/villages
export const DISTRICT_HIGHWAYS: RoadSegment[] = [
  // West Highway: City (-195, 65) -> Barhpur (-310, 65) -> Mohammadabad (-540, 240) -> Sankisa (-820, 280)
  { id: 'hwy_city_barhpur', x1: -195, z1: 65, x2: -310, z2: 65, width: 12 },
  { id: 'hwy_barhpur_mohd', x1: -310, z1: 65, x2: -540, z2: 240, width: 12 },
  { id: 'hwy_mohd_sankisa', x1: -540, z1: 240, x2: -820, z2: 280, width: 11 },

  // Northwest Highway: City (-195, -75) -> Kaimganj (-560, -520) -> Kampil (-840, -640)
  { id: 'hwy_city_kaimganj', x1: -195, z1: -75, x2: -560, z2: -520, width: 12 },
  { id: 'hwy_kaimganj_kampil', x1: -560, z1: -520, x2: -840, z2: -640, width: 10 },

  // Outer West Loop: Kampil (-840, -640) -> Nawabganj (-660, -120) -> Sankisa (-820, 280)
  { id: 'hwy_kampil_nawabganj', x1: -840, z1: -640, x2: -660, z2: -120, width: 10 },
  { id: 'hwy_nawabganj_sankisa', x1: -660, z1: -120, x2: -820, z2: 280, width: 10 },

  // Mid-West Loop: Kaimganj (-560, -520) -> Nawabganj (-660, -120) -> Barhpur (-310, 65)
  { id: 'hwy_kaimganj_nawabganj', x1: -560, z1: -520, x2: -660, z2: -120, width: 10 },
  { id: 'hwy_nawabganj_barhpur', x1: -660, z1: -120, x2: -310, z2: 65, width: 9 },

  // North Loop: City (-65, -155) -> Shamsabad (-180, -580) -> Kaimganj (-560, -520)
  { id: 'hwy_city_shamsabad', x1: -65, z1: -155, x2: -180, z2: -580, width: 11 },
  { id: 'hwy_shamsabad_kaimganj', x1: -180, z1: -580, x2: -560, z2: -520, width: 11 },

  // South Highway + Loop: City (0, 175) -> Kamalganj (20, 540) -> Mohammadabad (-540, 240)
  { id: 'hwy_city_kamalganj', x1: 0, z1: 175, x2: 20, z2: 540, width: 12 },
  { id: 'hwy_kamalganj_mohd', x1: 20, z1: 540, x2: -540, z2: 240, width: 11 },

  // Trans-Ganga East Highway: Bridge (325, 0) -> Amritpur (560, -60) -> Rajepur (780, 240)
  { id: 'hwy_bridge_amritpur', x1: 325, z1: 0, x2: 560, z2: -60, width: 12 },
  { id: 'hwy_amritpur_rajepur', x1: 560, z1: -60, x2: 780, z2: 240, width: 10 },
];

export const HIGHWAY_MILESTONES: MilestoneDef[] = [
  { x: -370, z: -280, rotationY: Math.PI / 4, text: 'Kaimganj 12 km' },
  { x: -415, z: 155, rotationY: -Math.PI / 3, text: 'Mohammadabad 8 km' },
  { x: -680, z: 265, rotationY: 0, text: 'Sankisa 6 km' },
  { x: -120, z: -360, rotationY: 0, text: 'Shamsabad 10 km' },
  { x: 14, z: 350, rotationY: 0, text: 'Kamalganj 9 km' },
  { x: 430, z: -20, rotationY: Math.PI / 2, text: 'Amritpur 7 km' },
  { x: -245, z: 58, rotationY: Math.PI / 2, text: 'Farrukhabad 3 km' },
];

export const HIGHWAY_DIRECTION_BOARDS: DirectionBoardDef[] = [
  { x: -210, z: 52, rotationY: Math.PI / 2, line1: '← Mohammadabad / Sankisa', line2: 'बढ़पुर • मोहम्मदाबाद' },
  { x: -210, z: -88, rotationY: Math.PI / 3, line1: '↖ Kaimganj / Kampil', line2: 'कायमगंज • कम्पिल' },
  { x: -78, z: -175, rotationY: 0, line1: '↑ Shamsabad • Kaimganj', line2: 'शमसाबाद मार्ग' },
  { x: 14, z: 195, rotationY: Math.PI, line1: '↓ Kamalganj Highway', line2: 'कमालगंज • कानपुर रोड' },
  { x: 335, z: -10, rotationY: -Math.PI / 2, line1: '→ Amritpur / Rajepur', line2: 'अमृतपुर • राजेपुर' },
];

export const FIELD_PATCHES: FieldPatchDef[] = [
  // Around Barhpur & Mohammadabad
  { x: -370, z: -20, width: 90, depth: 75, crop: 'wheat', hasTubeWell: true },
  { x: -450, z: 120, width: 100, depth: 80, crop: 'sarson' },
  { x: -640, z: 140, width: 110, depth: 90, crop: 'potato', hasTubeWell: true, hasPond: true },
  // Around Sankisa & Nawabganj
  { x: -760, z: 100, width: 105, depth: 85, crop: 'wheat', hasTubeWell: true },
  { x: -750, z: -280, width: 100, depth: 90, crop: 'sarson', hasPond: true },
  // Around Kaimganj & Kampil
  { x: -420, z: -460, width: 110, depth: 85, crop: 'wheat', hasTubeWell: true },
  { x: -700, z: -580, width: 100, depth: 85, crop: 'sarson' },
  // Around Shamsabad & Kamalganj
  { x: -290, z: -480, width: 95, depth: 80, crop: 'potato', hasTubeWell: true },
  { x: -95, z: 420, width: 110, depth: 95, crop: 'wheat', hasPond: true },
  { x: 130, z: 420, width: 100, depth: 90, crop: 'sarson', hasTubeWell: true },
  // Trans-Ganga Potato Belt (Amritpur & Rajepur)
  { x: 480, z: 60, width: 130, depth: 110, crop: 'potato', hasTubeWell: true },
  { x: 650, z: -170, width: 120, depth: 100, crop: 'potato', hasPond: true },
  { x: 670, z: 150, width: 120, depth: 100, crop: 'wheat', hasTubeWell: true },
];

const V_CHAI = [
  { id: 'v_chai', name: 'Gaon Kulhad Chai', price: 10, description: '+15 Health', effect: { type: 'heal' as const, amount: 15 } },
  { id: 'v_pakoda', name: 'Garam Pakoda', price: 20, description: '+25 Health', effect: { type: 'heal' as const, amount: 25 } },
];

const V_KIRANA = [
  { id: 'v_biscuit', name: 'Desi Biscuit', price: 15, description: '+15 Health', effect: { type: 'heal' as const, amount: 15 } },
  { id: 'v_water', name: 'Thanda Pani', price: 15, description: '+18 Health', effect: { type: 'heal' as const, amount: 18 } },
];

const HWY_DHABA = [
  { id: 'h_thali', name: 'Highway Desi Thali', price: 80, description: '+65 Health', effect: { type: 'heal' as const, amount: 65 } },
  { id: 'h_chai', name: 'Kadak Highway Chai', price: 15, description: '+18 Health', effect: { type: 'heal' as const, amount: 18 } },
];

const HWY_PETROL = [
  { id: 'h_petrol', name: 'Petrol bharo', price: 300, description: 'Full tank (100%)', effect: { type: 'refuel' as const } },
  { id: 'h_diesel', name: 'Tractor Diesel Full', price: 200, description: 'Full tank (100%)', effect: { type: 'refuel' as const } },
];

export function generateDistrictShops(): ShopDef[] {
  const shops: ShopDef[] = [];

  for (const v of DISTRICT_VILLAGES) {
    shops.push({
      id: `shop_${v.id}_chai`,
      name: `${v.name} Chai Stall`,
      hindiName: `${v.hindiName} चाय स्टॉल`,
      category: 'chai',
      zoneId: v.id,
      x: v.x - 14,
      z: v.z - 12,
      rotationY: 0,
      awningColor: 0xd97706,
      items: V_CHAI,
    });
    shops.push({
      id: `shop_${v.id}_kirana`,
      name: `${v.name} Kirana Store`,
      hindiName: `${v.hindiName} किराना`,
      category: 'kirana',
      zoneId: v.id,
      x: v.x + 14,
      z: v.z - 12,
      rotationY: 0,
      awningColor: 0xca8a04,
      items: V_KIRANA,
    });

    if (v.size === 'town') {
      shops.push({
        id: `shop_${v.id}_mithaas`,
        name: `${v.name} Mithaas`,
        hindiName: `${v.hindiName} मिठास`,
        category: 'mithaas',
        zoneId: v.id,
        x: v.x - 14,
        z: v.z + 14,
        rotationY: Math.PI,
        awningColor: 0xf59e0b,
        items: [
          { id: 't_jalebi', name: 'Desi Jalebi', price: 35, description: '+30 Health', effect: { type: 'heal', amount: 30 } },
          { id: 't_lassi', name: 'Dahi Lassi', price: 40, description: '+35 Health', effect: { type: 'heal', amount: 35 } },
        ],
      });
      shops.push({
        id: `shop_${v.id}_medical`,
        name: `${v.name} Medical`,
        hindiName: `${v.hindiName} मेडिकल`,
        category: 'medical',
        zoneId: v.id,
        x: v.x + 14,
        z: v.z + 14,
        rotationY: Math.PI,
        awningColor: 0xdc2626,
        items: [
          { id: 't_med', name: 'First-Aid Kit', price: 60, description: '+55 Health', effect: { type: 'heal', amount: 55 } },
          { id: 't_tonic', name: 'Energy Tonic', price: 90, description: '+85 Health', effect: { type: 'heal', amount: 85 } },
        ],
      });
    }
  }

  // Highway Dhabas & Petrol Pump
  shops.push(
    {
      id: 'shop_hwy_dhaba_west',
      name: 'Highway Kisan Dhaba',
      hindiName: 'हाईवे किसान ढाबा',
      category: 'dhaba',
      zoneId: 'highway_west',
      x: -410,
      z: 132,
      rotationY: Math.PI / 4,
      awningColor: 0xc2410c,
      items: HWY_DHABA,
    },
    {
      id: 'shop_hwy_dhaba_south',
      name: 'Kamalganj Highway Dhaba',
      hindiName: 'कमालगंज हाईवे ढाबा',
      category: 'dhaba',
      zoneId: 'highway_south',
      x: -16,
      z: 360,
      rotationY: Math.PI / 2,
      awningColor: 0xb45309,
      items: HWY_DHABA,
    },
    {
      id: 'shop_hwy_petrol_nw',
      name: 'Kaimganj Highway Petrol Pump',
      hindiName: 'हाईवे पेट्रोल पंप',
      category: 'petrol',
      zoneId: 'highway_nw',
      x: -360,
      z: -295,
      rotationY: Math.PI / 4,
      awningColor: 0xe11d48,
      allowVehicle: true,
      items: HWY_PETROL,
    },
  );

  return shops;
}
