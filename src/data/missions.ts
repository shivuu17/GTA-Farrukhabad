// Typed story missions (6), 30 Farrukhabad collectible coins, and taxi destinations.

export interface MissionStep {
  instruction: string;
  targetX: number;
  targetZ: number;
  radius: number;
  requireVehicleKind?: 'truck' | 'boat' | 'any';
}

export interface MissionDef {
  id: string;
  title: string;
  hindiTitle: string;
  giverName: string;
  giverX: number;
  giverZ: number;
  dialogue: string[];
  reward: number;
  timeLimitSec?: number;
  maxCrashes?: number;
  steps: MissionStep[];
}

export interface CoinDef {
  id: string;
  x: number;
  z: number;
}

export const MISSIONS: MissionDef[] = [
  {
    id: 'm1_station_parcel',
    title: 'Station Parcel',
    hindiTitle: 'स्टेशन पार्सल',
    giverName: 'Ramesh Babu (Station Clerk)',
    giverX: 10,
    giverZ: -12,
    dialogue: [
      'Arre bhai! Yeh zaroori parcel Panchal Ghat ke pujari ji ko jaldi pahunchana hai.',
      'Samay kam hai — koi bhi gaadi pakdo aur seedha east ki taraf Panchal Ghat niklo!',
    ],
    reward: 500,
    timeLimitSec: 90,
    steps: [
      { instruction: 'Pick up the parcel at Station Forecourt', targetX: 18, targetZ: -10, radius: 5 },
      { instruction: 'Deliver parcel to Panchal Ghat', targetX: 192, targetZ: -16, radius: 8 },
    ],
  },
  {
    id: 'm2_mithaas_delivery',
    title: 'Mithaas Delivery',
    hindiTitle: 'मिठास डिलीवरी',
    giverName: 'Halwai Ji (Sadar Bazar)',
    giverX: 84,
    giverZ: 16,
    dialogue: [
      'Taaza jalebi aur pedhe ka dabba Awas Vikas Colony mein Sharma ji ke ghar bhejna hai.',
      'Sadar Bazar ki bheed se bachke dhyaan se le jana!',
    ],
    reward: 400,
    steps: [
      { instruction: 'Collect Mithaas box from Sadar Bazar', targetX: 82, targetZ: 15, radius: 5 },
      { instruction: 'Deliver Mithaas to Awas Vikas house', targetX: -112, targetZ: 30, radius: 8 },
    ],
  },
  {
    id: 'm3_village_passenger',
    title: 'Village Passenger',
    hindiTitle: 'गाँव की सवारी',
    giverName: 'Suresh (Bus Stand)',
    giverX: 6,
    giverZ: 150,
    dialogue: [
      'Bhaiya, Kaimganj ki bus chhoot gayi! Mujhe Kaimganj market tak chhod doge?',
      'Gaadi mein baithao aur aram se le chalo — zyada takkar mat maarna.',
    ],
    reward: 800,
    maxCrashes: 5,
    steps: [
      { instruction: 'Get in a vehicle & pick up passenger at Bus Stand', targetX: 0, targetZ: 152, radius: 7, requireVehicleKind: 'any' },
      { instruction: 'Drop passenger at Kaimganj', targetX: -560, targetZ: -520, radius: 14, requireVehicleKind: 'any' },
    ],
  },
  {
    id: 'm4_aalu_truck',
    title: 'Aalu Mandi Truck',
    hindiTitle: 'आलू मंडी ट्रक',
    giverName: 'Seth Govind (Aalu Mandi)',
    giverX: -90,
    giverZ: 148,
    dialogue: [
      'Aalu ki bori bhari truck Mohammadabad godown pahunchaani hai.',
      'Truck ko bacha ke chalana — jitna kam nuksan, utna poora ₹1,200 inaam!',
    ],
    reward: 1200,
    steps: [
      { instruction: 'Enter the Aalu Mandi Truck', targetX: -95, targetZ: 152, radius: 8, requireVehicleKind: 'truck' },
      { instruction: 'Drive loaded truck to Mohammadabad Godown', targetX: -540, targetZ: 240, radius: 15, requireVehicleKind: 'truck' },
    ],
  },
  {
    id: 'm5_ganga_boat',
    title: 'Ganga Boat Ride',
    hindiTitle: 'गंगा नाव यात्रा',
    giverName: 'Mallah Kaka (Rani Ghat)',
    giverX: 196,
    giverZ: 95,
    dialogue: [
      'Aaj Ganga Maiya shaant hain! Rani Ghat se naav leke Quila Ghat tak saman pahuncha do.',
      'Paani mein naav sambhal ke chalana.',
    ],
    reward: 600,
    steps: [
      { instruction: 'Board the boat at Rani Ghat', targetX: 218, targetZ: 95, radius: 9, requireVehicleKind: 'boat' },
      { instruction: 'Sail the boat to Quila Ghat', targetX: 218, targetZ: -90, radius: 14, requireVehicleKind: 'boat' },
    ],
  },
  {
    id: 'm6_sankisa_tour',
    title: 'Sankisa Tour',
    hindiTitle: 'संकिसा पर्यटन',
    giverName: 'Ananya (Civil Lines Hotel)',
    giverX: -120,
    giverZ: -58,
    dialogue: [
      'Namaste! Mujhe Sankisa ka historic Buddhist Stupa dekhna hai aur phir wapas Civil Lines aana hai.',
      'Chaliye, ek badiya road trip karte hain!',
    ],
    reward: 1500,
    maxCrashes: 6,
    steps: [
      { instruction: 'Pick up tourist in a vehicle at Civil Lines', targetX: -120, targetZ: -60, radius: 8, requireVehicleKind: 'any' },
      { instruction: 'Drive to Sankisa Stupa', targetX: -820, targetZ: 240, radius: 16, requireVehicleKind: 'any' },
      { instruction: 'Return tourist to Civil Lines', targetX: -120, targetZ: -60, radius: 12, requireVehicleKind: 'any' },
    ],
  },
];

export const FARRU_COINS: CoinDef[] = [
  // City (14)
  { id: 'c1', x: 0, z: -33 }, // Station platform
  { id: 'c2', x: 65, z: 0 }, // Lal Darwaza arch
  { id: 'c3', x: 102, z: 32 }, // Sadar Bazar
  { id: 'c4', x: 102, z: -38 }, // Old City
  { id: 'c5', x: 0, z: 65 }, // Nehru Road
  { id: 'c6', x: -112, z: 48 }, // Awas Vikas Park
  { id: 'c7', x: -140, z: -60 }, // Civil Lines
  { id: 'c8', x: -35, z: -90 }, // Police Station
  { id: 'c9', x: 160, z: -45 }, // Hospital
  { id: 'c10', x: 104, z: 148 }, // College
  { id: 'c11', x: 0, z: 158 }, // Bus Stand
  { id: 'c12', x: -118, z: 158 }, // Aalu Mandi
  { id: 'c13', x: 174, z: 95 }, // Fatehgarh Cantt
  { id: 'c14', x: 266, z: 0 }, // Ganga Bridge center
  // Ghats (3)
  { id: 'c15', x: 204, z: -22 }, // Panchal Ghat
  { id: 'c16', x: 204, z: -90 }, // Quila Ghat
  { id: 'c17', x: 204, z: 95 }, // Rani Ghat
  // 10 Villages + Landmarks (13)
  { id: 'c18', x: -310, z: 85 }, // Barhpur
  { id: 'c19', x: -540, z: 262 }, // Mohammadabad
  { id: 'c20', x: -660, z: -98 }, // Nawabganj
  { id: 'c21', x: -820, z: 234 }, // Sankisa Stupa
  { id: 'c22', x: -820, z: 300 }, // Sankisa Chaupal
  { id: 'c23', x: -560, z: -498 }, // Kaimganj
  { id: 'c24', x: -840, z: -618 }, // Kampil
  { id: 'c25', x: -868, z: -684 }, // Kampil Pond
  { id: 'c26', x: -180, z: -558 }, // Shamsabad
  { id: 'c27', x: 20, z: 562 }, // Kamalganj
  { id: 'c28', x: 560, z: -38 }, // Amritpur
  { id: 'c29', x: 560, z: -106 }, // Amritpur Cold Storage
  { id: 'c30', x: 780, z: 262 }, // Rajepur
];

export const TAXI_DESTINATIONS: Array<{ name: string; x: number; z: number }> = [
  { name: 'Farrukhabad Junction', x: 0, z: -12 },
  { name: 'Sadar Bazar', x: 102, z: 20 },
  { name: 'Nehru Road Market', x: 20, z: 65 },
  { name: 'Civil Lines', x: -125, z: -55 },
  { name: 'Panchal Ghat', x: 192, z: -14 },
  { name: 'Bus Stand', x: 0, z: 148 },
  { name: 'Barhpur', x: -310, z: 65 },
  { name: 'Kamalganj', x: 20, z: 540 },
];
