// Typed interactive shop definitions across Farrukhabad city & district.
import { generateDistrictShops } from './villages';

export type ShopCategory =
  | 'chai'
  | 'mithaas'
  | 'dhaba'
  | 'kirana'
  | 'mobile'
  | 'kapda'
  | 'medical'
  | 'salon'
  | 'paan'
  | 'sabzi'
  | 'repair'
  | 'mechanic'
  | 'petrol'
  | 'bank'
  | 'clothes';

export type ShopItemEffect =
  | { type: 'heal'; amount: number }
  | { type: 'shirt'; color: number; label: string }
  | { type: 'mobile'; message: string }
  | { type: 'repair' }
  | { type: 'refuel' }
  | { type: 'deposit'; amount: number }
  | { type: 'withdraw'; amount: number }
  | { type: 'flavor'; message: string };

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  description: string;
  effect: ShopItemEffect;
}

export interface ShopDef {
  id: string;
  name: string;
  hindiName: string;
  category: ShopCategory;
  zoneId: string;
  x: number;
  z: number;
  rotationY: number;
  awningColor: number;
  allowVehicle?: boolean;
  items: ShopItem[];
}

const CHAI_ITEMS: ShopItem[] = [
  { id: 'kulhad_chai', name: 'Kulhad Chai', price: 15, description: '+15 Health', effect: { type: 'heal', amount: 15 } },
  { id: 'bun_maska', name: 'Bun Maska', price: 30, description: '+25 Health', effect: { type: 'heal', amount: 25 } },
  { id: 'samosa', name: 'Garam Samosa (2 pcs)', price: 25, description: '+20 Health', effect: { type: 'heal', amount: 20 } },
];

const MITHAAS_ITEMS: ShopItem[] = [
  { id: 'jalebi', name: 'Desi Ghee Jalebi', price: 40, description: '+30 Health', effect: { type: 'heal', amount: 30 } },
  { id: 'pedha', name: 'Farrukhabadi Pedha', price: 60, description: '+40 Health', effect: { type: 'heal', amount: 40 } },
  { id: 'lassi', name: 'Malai Lassi', price: 45, description: '+35 Health', effect: { type: 'heal', amount: 35 } },
];

const DHABA_ITEMS: ShopItem[] = [
  { id: 'thali', name: 'Full Desi Thali', price: 90, description: '+65 Health', effect: { type: 'heal', amount: 65 } },
  { id: 'chole_bhature', name: 'Chole Bhature', price: 60, description: '+45 Health', effect: { type: 'heal', amount: 45 } },
  { id: 'jeera_soda', name: 'Thanda Jeera Soda', price: 25, description: '+20 Health', effect: { type: 'heal', amount: 20 } },
];

const KIRANA_ITEMS: ShopItem[] = [
  { id: 'biscuit', name: 'Glucose Biscuit', price: 15, description: '+12 Health', effect: { type: 'heal', amount: 12 } },
  { id: 'water', name: 'Thanda Pani Bottle', price: 20, description: '+18 Health', effect: { type: 'heal', amount: 18 } },
  { id: 'namkeen', name: 'Aloo Bhujia Pack', price: 30, description: '+22 Health', effect: { type: 'heal', amount: 22 } },
];

const MEDICAL_ITEMS: ShopItem[] = [
  { id: 'bandage', name: 'First-Aid Patti', price: 50, description: '+45 Health', effect: { type: 'heal', amount: 45 } },
  { id: 'tonic', name: 'Energy Tonic', price: 80, description: '+70 Health', effect: { type: 'heal', amount: 70 } },
  { id: 'medkit', name: 'Full Medical Kit', price: 120, description: '+100 Health', effect: { type: 'heal', amount: 100 } },
];

const KAPDA_ITEMS: ShopItem[] = [
  { id: 'kurta_saffron', name: 'Block-Print Bhagwa Kurta', price: 150, description: 'Change shirt', effect: { type: 'shirt', color: 0xd97706, label: 'Bhagwa Kurta' } },
  { id: 'kurta_indigo', name: 'Neel Block-Print Shirt', price: 150, description: 'Change shirt', effect: { type: 'shirt', color: 0x1d4ed8, label: 'Indigo Print' } },
  { id: 'kurta_emerald', name: 'Hara Cotton Kurta', price: 150, description: 'Change shirt', effect: { type: 'shirt', color: 0x047857, label: 'Emerald Kurta' } },
];

const CLOTHES_ITEMS: ShopItem[] = [
  { id: 'jacket_crimson', name: 'Laal Casual Jacket', price: 180, description: 'Change shirt', effect: { type: 'shirt', color: 0xb91c1c, label: 'Crimson Jacket' } },
  { id: 'tee_white', name: 'Safed Linen Shirt', price: 120, description: 'Change shirt', effect: { type: 'shirt', color: 0xe2e8f0, label: 'Linen White' } },
  { id: 'hoodie_charcoal', name: 'Kala Street Hoodie', price: 200, description: 'Change shirt', effect: { type: 'shirt', color: 0x334155, label: 'Charcoal Hoodie' } },
];

const MOBILE_ITEMS: ShopItem[] = [
  { id: 'keypad_phone', name: 'Desi 4G Keypad Phone', price: 250, description: 'Compact phone', effect: { type: 'mobile', message: 'Naya phone mil gaya!' } },
  { id: 'smart_phone', name: 'Farrukhabad Smart 5G', price: 450, description: 'Pro smartphone', effect: { type: 'mobile', message: 'Naya phone mil gaya!' } },
  { id: 'earbuds', name: 'Wireless Earbuds', price: 150, description: 'Audio gear', effect: { type: 'mobile', message: 'Naya phone mil gaya!' } },
];

const PAAN_ITEMS: ShopItem[] = [
  { id: 'meetha_paan', name: 'Meetha Gulab Paan', price: 20, description: '+15 Health', effect: { type: 'heal', amount: 15 } },
  { id: 'saunf', name: 'Meethi Saunf', price: 10, description: '+8 Health', effect: { type: 'heal', amount: 8 } },
  { id: 'supari', name: 'Elaichi Mix', price: 15, description: '+10 Health', effect: { type: 'heal', amount: 10 } },
];

const SABZI_ITEMS: ShopItem[] = [
  { id: 'kheera', name: 'Taaza Kheera', price: 20, description: '+15 Health', effect: { type: 'heal', amount: 15 } },
  { id: 'seb', name: 'Kashmiri Seb (2 pcs)', price: 45, description: '+30 Health', effect: { type: 'heal', amount: 30 } },
  { id: 'aalu_bag', name: 'Farrukhabad Aalu 2kg', price: 40, description: '+25 Health', effect: { type: 'heal', amount: 25 } },
];

const SALON_ITEMS: ShopItem[] = [
  { id: 'trim', name: 'Sharp Fade Cut', price: 60, description: 'Fresh look', effect: { type: 'flavor', message: 'Naya haircut mast lag raha hai!' } },
  { id: 'shave', name: 'Beard Trim & Groom', price: 40, description: 'Clean style', effect: { type: 'flavor', message: 'Beard set ho gayi!' } },
  { id: 'massage', name: 'Head Oil Champi', price: 50, description: '+25 Health', effect: { type: 'heal', amount: 25 } },
];

const REPAIR_ITEMS: ShopItem[] = [
  { id: 'puncture', name: 'Tyre Puncture Fix', price: 50, description: 'Quick check', effect: { type: 'repair' } },
  { id: 'chain_oil', name: 'Chain Lube & Tune', price: 90, description: 'Smooth ride', effect: { type: 'repair' } },
  { id: 'full_service', name: 'Bike Full Service', price: 150, description: 'Full tune-up', effect: { type: 'repair' } },
];

const MECHANIC_ITEMS: ShopItem[] = [
  { id: 'car_repair', name: 'Gaadi repair', price: 200, description: 'Full body & engine fix', effect: { type: 'repair' } },
  { id: 'dent_paint', name: 'Dent & Polish', price: 150, description: 'Fresh shine', effect: { type: 'repair' } },
  { id: 'engine_tune', name: 'Engine Tune-Up', price: 250, description: 'Peak condition', effect: { type: 'repair' } },
];

const PETROL_ITEMS: ShopItem[] = [
  { id: 'petrol_full', name: 'Petrol bharo', price: 300, description: 'Full tank (100%)', effect: { type: 'refuel' } },
  { id: 'petrol_topup', name: 'Quick Fuel Top-Up', price: 150, description: 'Full tank (100%)', effect: { type: 'refuel' } },
  { id: 'coolant', name: 'Engine Coolant', price: 80, description: 'Smooth cooling', effect: { type: 'flavor', message: 'Coolant check done!' } },
];

const BANK_ITEMS: ShopItem[] = [
  { id: 'deposit_100', name: 'Deposit ₹100', price: 0, description: 'Cash -> Bank', effect: { type: 'deposit', amount: 100 } },
  { id: 'withdraw_100', name: 'Withdraw ₹100', price: 0, description: 'Bank -> Cash', effect: { type: 'withdraw', amount: 100 } },
  { id: 'check_bal', name: 'Mini Statement', price: 0, description: 'Check balance', effect: { type: 'flavor', message: 'Account statement updated.' } },
];

export const CITY_SHOPS: ShopDef[] = [
  // Junction & Railway Road
  { id: 'shop_junc_chai', name: 'Junction Chai Point', hindiName: 'जंक्शन चाय पॉइंट', category: 'chai', zoneId: 'junction', x: -24, z: -12, rotationY: 0, awningColor: 0xd97706, items: CHAI_ITEMS },
  { id: 'shop_junc_paan', name: 'Raju Paan Bhandar', hindiName: 'राजू पान भंडार', category: 'paan', zoneId: 'junction', x: 24, z: -12, rotationY: 0, awningColor: 0x15803d, items: PAAN_ITEMS },
  { id: 'shop_rail_mobile', name: 'Ganga Mobile World', hindiName: 'गंगा मोबाइल वर्ल्ड', category: 'mobile', zoneId: 'railway_road', x: -26, z: 12, rotationY: Math.PI, awningColor: 0x0284c7, items: MOBILE_ITEMS },
  { id: 'shop_rail_medical', name: 'Janseva Medical', hindiName: 'जनसेवा मेडिकल', category: 'medical', zoneId: 'railway_road', x: -46, z: 12, rotationY: Math.PI, awningColor: 0xdc2626, items: MEDICAL_ITEMS },
  { id: 'shop_rail_kirana', name: 'Gupta Kirana Store', hindiName: 'गुप्ता किराना स्टोर', category: 'kirana', zoneId: 'railway_road', x: 26, z: 12, rotationY: Math.PI, awningColor: 0xca8a04, items: KIRANA_ITEMS },
  { id: 'shop_rail_petrol', name: 'Railway Road Petrol Pump', hindiName: 'पेट्रोल पंप', category: 'petrol', zoneId: 'railway_road', x: -54, z: -14, rotationY: 0, awningColor: 0xe11d48, allowVehicle: true, items: PETROL_ITEMS },

  // Sadar Bazar (dense market)
  { id: 'shop_sadar_mithaas', name: 'Brijwasi Mithaas', hindiName: 'बृजवासी मिठास', category: 'mithaas', zoneId: 'sadar_bazar', x: 82, z: 12, rotationY: Math.PI, awningColor: 0xf59e0b, items: MITHAAS_ITEMS },
  { id: 'shop_sadar_kapda', name: 'Kala Block-Print Kapda', hindiName: 'कला ब्लॉक-प्रिंट कपड़ा', category: 'kapda', zoneId: 'sadar_bazar', x: 96, z: 12, rotationY: Math.PI, awningColor: 0x7c3aed, items: KAPDA_ITEMS },
  { id: 'shop_sadar_clothes', name: 'Awadh Fashion House', hindiName: 'अवध फैशन हाउस', category: 'clothes', zoneId: 'sadar_bazar', x: 112, z: 12, rotationY: Math.PI, awningColor: 0xbe123c, items: CLOTHES_ITEMS },
  { id: 'shop_sadar_salon', name: 'Royal Hair Salon', hindiName: 'रॉयल हेयर सैलून', category: 'salon', zoneId: 'sadar_bazar', x: 126, z: 12, rotationY: Math.PI, awningColor: 0x2563eb, items: SALON_ITEMS },
  { id: 'shop_sadar_chai', name: 'Sadar Chai Corner', hindiName: 'सदर चाय कॉर्नर', category: 'chai', zoneId: 'sadar_bazar', x: 92, z: 32, rotationY: Math.PI / 2, awningColor: 0xd97706, items: CHAI_ITEMS },
  { id: 'shop_sadar_sabzi', name: 'Hari Sabzi Mandi', hindiName: 'हरी सब्ज़ी मंडी', category: 'sabzi', zoneId: 'sadar_bazar', x: 112, z: 46, rotationY: -Math.PI / 2, awningColor: 0x16a34a, items: SABZI_ITEMS },

  // Nehru Road Market
  { id: 'shop_nehru_bank', name: 'Farrukhabad Bank & ATM', hindiName: 'फर्रुखाबाद बैंक / एटीएम', category: 'bank', zoneId: 'nehru_road', x: 22, z: 52, rotationY: 0, awningColor: 0x1e40af, items: BANK_ITEMS },
  { id: 'shop_nehru_mobile', name: 'Nehru Telecom Hub', hindiName: 'नेहरू टेलीकॉम हब', category: 'mobile', zoneId: 'nehru_road', x: 42, z: 52, rotationY: 0, awningColor: 0x0ea5e9, items: MOBILE_ITEMS },
  { id: 'shop_nehru_mithaas', name: 'Kanhaiya Sweets', hindiName: 'कन्हैया स्वीट्स', category: 'mithaas', zoneId: 'nehru_road', x: -24, z: 78, rotationY: Math.PI, awningColor: 0xeab308, items: MITHAAS_ITEMS },
  { id: 'shop_nehru_clothes', name: 'Nehru Garments', hindiName: 'नेहरू गारमेंट्स', category: 'clothes', zoneId: 'nehru_road', x: -46, z: 78, rotationY: Math.PI, awningColor: 0x9333ea, items: CLOTHES_ITEMS },

  // Old City
  { id: 'shop_old_kapda', name: 'Shahi Chhapai Workshop', hindiName: 'शाही छपाई कारखाना', category: 'kapda', zoneId: 'old_city', x: 92, z: -26, rotationY: Math.PI / 2, awningColor: 0xb45309, items: KAPDA_ITEMS },
  { id: 'shop_old_paan', name: 'Chacha Paan Dukaan', hindiName: 'चाचा पान दुकान', category: 'paan', zoneId: 'old_city', x: 112, z: -48, rotationY: -Math.PI / 2, awningColor: 0x15803d, items: PAAN_ITEMS },
  { id: 'shop_old_repair', name: 'Ustad Bike Repair', hindiName: 'उस्ताद बाइक रिपेयर', category: 'repair', zoneId: 'old_city', x: 82, z: -62, rotationY: 0, awningColor: 0x475569, allowVehicle: true, items: REPAIR_ITEMS },

  // Civil Lines & Awas Vikas
  { id: 'shop_civil_salon', name: 'Civil Lines Studio', hindiName: 'सिविल लाइंस स्टूडियो', category: 'salon', zoneId: 'civil_lines', x: -124, z: -62, rotationY: 0, awningColor: 0x3b82f6, items: SALON_ITEMS },
  { id: 'shop_awas_kirana', name: 'Awas Vikas General Store', hindiName: 'आवास विकास किराना', category: 'kirana', zoneId: 'awas_vikas', x: -124, z: 52, rotationY: 0, awningColor: 0xd97706, items: KIRANA_ITEMS },
  { id: 'shop_awas_medical', name: 'Arogya Medical Hall', hindiName: 'आरोग्य मेडिकल हॉल', category: 'medical', zoneId: 'awas_vikas', x: -96, z: 78, rotationY: Math.PI, awningColor: 0xef4444, items: MEDICAL_ITEMS },

  // Bus Stand, Aalu Mandi, Hospital, College, Ghat
  { id: 'shop_bus_dhaba', name: 'Bus Stand Shere-UP Dhaba', hindiName: 'शेर-ए-यूपी ढाबा', category: 'dhaba', zoneId: 'bus_stand', x: 24, z: 128, rotationY: 0, awningColor: 0xc2410c, items: DHABA_ITEMS },
  { id: 'shop_bus_mechanic', name: 'Highway Mechanic Garage', hindiName: 'हाईवे मैकेनिक गैराज', category: 'mechanic', zoneId: 'bus_stand', x: -24, z: 128, rotationY: 0, awningColor: 0x334155, allowVehicle: true, items: MECHANIC_ITEMS },
  { id: 'shop_mandi_dhaba', name: 'Mandi Kisan Dhaba', hindiName: 'मंडी किसान ढाबा', category: 'dhaba', zoneId: 'aalu_mandi', x: -118, z: 128, rotationY: 0, awningColor: 0xb45309, items: DHABA_ITEMS },
  { id: 'shop_mandi_petrol', name: 'Mandi Diesel & Petrol', hindiName: 'मंडी पेट्रोल पंप', category: 'petrol', zoneId: 'aalu_mandi', x: -128, z: 152, rotationY: Math.PI / 2, awningColor: 0xdc2626, allowVehicle: true, items: PETROL_ITEMS },
  { id: 'shop_hosp_medical', name: 'District Hospital Pharmacy', hindiName: 'जिला अस्पताल मेडिकल', category: 'medical', zoneId: 'hospital', x: 154, z: -62, rotationY: 0, awningColor: 0xef4444, items: MEDICAL_ITEMS },
  { id: 'shop_ghat_chai', name: 'Panchal Ghat Chai & Prasad', hindiName: 'पांचाल घाट चाय', category: 'chai', zoneId: 'panchal_ghat', x: 182, z: -16, rotationY: 0, awningColor: 0xf59e0b, items: CHAI_ITEMS },
];

export const ALL_SHOPS: ShopDef[] = [...CITY_SHOPS, ...generateDistrictShops()];
