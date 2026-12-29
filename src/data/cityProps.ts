// Typed city street furniture, hoardings, landmarks, and market props for Phase 2.

export interface SignPostDef {
  x: number;
  z: number;
  rotationY: number;
  english: string;
  hindi: string;
  bgColor: string;
  textColor: string;
  width?: number;
}

export interface HoardingDef {
  x: number;
  z: number;
  rotationY: number;
  title: string;
  subtitle: string;
  bgColor: string;
}

export interface GhatDef {
  id: string;
  name: string;
  hindiName: string;
  x: number;
  z: number;
  width: number;
  boatOffsets: Array<[number, number]>;
}

export const ZONE_SIGNBOARDS: SignPostDef[] = [
  { x: 65, z: -9, rotationY: 0, english: 'Lal Darwaza', hindi: 'लाल दरवाज़ा', bgColor: '#991b1b', textColor: '#fef3c7' },
  { x: 76, z: 8, rotationY: 0, english: 'Sadar Bazar', hindi: 'सदर बाज़ार', bgColor: '#b45309', textColor: '#fffbeb' },
  { x: 10, z: 56, rotationY: Math.PI, english: 'Nehru Road Market', hindi: 'नेहरू रोड मार्केट', bgColor: '#1d4ed8', textColor: '#eff6ff' },
  { x: -75, z: -64, rotationY: 0, english: 'Civil Lines', hindi: 'सिविल लाइंस', bgColor: '#15803d', textColor: '#f0fdf4' },
  { x: -75, z: 54, rotationY: Math.PI, english: 'Awas Vikas Colony', hindi: 'आवास विकास कॉलोनी', bgColor: '#0369a1', textColor: '#f0f9ff' },
  { x: 76, z: -12, rotationY: Math.PI, english: 'Old City Galiyan', hindi: 'पुरानी बस्ती गलियाँ', bgColor: '#7c2d12', textColor: '#ffedd5' },
  { x: 10, z: 131, rotationY: 0, english: 'Bus Stand', hindi: 'बस अड्डा', bgColor: '#be123c', textColor: '#fff1f2' },
  { x: -76, z: 131, rotationY: 0, english: 'Aalu Mandi', hindi: 'आलू मंडी', bgColor: '#a16207', textColor: '#fefce8' },
  { x: 148, z: -64, rotationY: 0, english: 'District Hospital', hindi: 'जिला अस्पताल', bgColor: '#dc2626', textColor: '#ffffff' },
  { x: -56, z: -86, rotationY: 0, english: 'Kotwali Police', hindi: 'कोतवाली पुलिस', bgColor: '#1e3a8a', textColor: '#ffffff' },
  { x: 76, z: 131, rotationY: 0, english: 'Farrukhabad College', hindi: 'फर्रुखाबाद कॉलेज', bgColor: '#4338ca', textColor: '#eef2ff' },
  { x: 144, z: 86, rotationY: -Math.PI / 2, english: 'Restricted Area: Fatehgarh Cantt', hindi: 'प्रतिबंधित क्षेत्र: फतेहगढ़ कैंट', bgColor: '#991b1b', textColor: '#fef08a', width: 7.5 },
  { x: 194, z: -9, rotationY: -Math.PI / 2, english: 'Panchal Ghat • Ganga', hindi: 'पांचाल घाट • गंगा जी', bgColor: '#0284c7', textColor: '#ffffff' },
  { x: 194, z: -84, rotationY: -Math.PI / 2, english: 'Quila Ghat', hindi: 'किला घाट', bgColor: '#0284c7', textColor: '#ffffff' },
  { x: 194, z: 84, rotationY: -Math.PI / 2, english: 'Rani Ghat', hindi: 'रानी घाट', bgColor: '#0284c7', textColor: '#ffffff' },
];

export const STREET_CROSSING_SIGNS: SignPostDef[] = [
  { x: -57, z: -8, rotationY: Math.PI / 4, english: 'Railway Rd × West Ave', hindi: 'रेलवे रोड चौराहा', bgColor: '#1f2937', textColor: '#f9fafb', width: 4.5 },
  { x: 57, z: 57, rotationY: -Math.PI / 4, english: 'Nehru Rd × Lal Darwaza', hindi: 'नेहरू रोड तिराहा', bgColor: '#1f2937', textColor: '#f9fafb', width: 4.5 },
  { x: 132, z: -8, rotationY: -Math.PI / 4, english: 'Ghat Marg × River Rd', hindi: 'घाट मार्ग', bgColor: '#1f2937', textColor: '#f9fafb', width: 4.5 },
  { x: -57, z: 132, rotationY: Math.PI / 4, english: 'Mandi Rd × Bus Stand', hindi: 'मंडी रोड', bgColor: '#1f2937', textColor: '#f9fafb', width: 4.5 },
];

export const HINDI_HOARDINGS: HoardingDef[] = [
  { x: -32, z: 16, rotationY: 0, title: 'फर्रुखाबाद की शान', subtitle: 'हस्तनिर्मित ब्लॉक-प्रिंट वस्त्र', bgColor: '#7c2d12' },
  { x: 86, z: -14, rotationY: Math.PI / 2, title: 'ताज़ा कचौड़ी व चाय', subtitle: 'सदर बाज़ार में पधारें', bgColor: '#9a3412' },
  { x: -92, z: 124, rotationY: 0, title: 'किसान आलू मंडी', subtitle: 'ताज़ा फसल • सही दाम', bgColor: '#3f6212' },
  { x: 175, z: -16, rotationY: -Math.PI / 2, title: 'स्वच्छ गंगा • निर्मल घाट', subtitle: 'पांचाल घाट आपका स्वागत करता है', bgColor: '#075985' },
];

export const GANGA_GHATS: GhatDef[] = [
  { id: 'panchal_ghat', name: 'Panchal Ghat', hindiName: 'पांचाल घाट', x: 204, z: -22, width: 28, boatOffsets: [[22, -6], [26, 8]] },
  { id: 'quila_ghat', name: 'Quila Ghat', hindiName: 'किला घाट', x: 204, z: -90, width: 26, boatOffsets: [[21, -5], [24, 6]] },
  { id: 'rani_ghat', name: 'Rani Ghat', hindiName: 'रानी घाट', x: 204, z: 95, width: 26, boatOffsets: [[21, -6], [25, 7]] },
];

export const MILESTONE_COORDS: Array<[number, number]> = [
  [-120, -8],
  [35, -8],
  [165, -8],
  [-120, 57],
  [35, 57],
  [115, 132],
];

export const DUSTBIN_COORDS: Array<[number, number]> = [
  [-18, -9],
  [18, -9],
  [80, 7],
  [108, 7],
  [14, 58],
  [-86, -68],
  [-86, 58],
  [188, -14],
];

export const SADAR_HANDCARTS: Array<[number, number, number]> = [
  [84, 22, 0.2],
  [116, 26, -0.3],
  [90, 44, 0.1],
  [118, 50, 0.4],
];

export const MANDI_SACK_PILES: Array<[number, number]> = [
  [-118, 152],
  [-118, 166],
  [-102, 166],
  [-84, 156],
];

export const CLOTH_RACKS: Array<[number, number, number]> = [
  [84, -22, 0],
  [116, -24, Math.PI / 2],
  [86, -54, 0],
  [118, -56, Math.PI / 2],
];
