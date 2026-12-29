// Central runtime game state shared across systems and UI.

export type GamePhase = 'start' | 'playing' | 'paused' | 'shop' | 'map' | 'dialogue' | 'result';

export interface GameState {
  phase: GamePhase;
  money: number;
  bankBalance: number;
  health: number;
  maxHealth: number;
  wantedStars: number;
  currentZone: string;
  shirtColor: number;
  inVehicle: boolean;
  activeVehicleId: string | null;
  activeVehicleName: string | null;
  speedKmh: number;
  fuel: number;
  nearVehicleId: string | null;
  nearShopId: string | null;
  nearMissionGiverId: string | null;
  nearMissionBoard: boolean;
  completedMissions: string[];
  collectedCoins: string[];
  boundaryToastTimer: number;
}

export function createInitialGameState(): GameState {
  return {
    phase: 'start',
    money: 500,
    bankBalance: 0,
    health: 100,
    maxHealth: 100,
    wantedStars: 0,
    currentZone: 'Farrukhabad Junction',
    shirtColor: 0x2b6cb0,
    inVehicle: false,
    activeVehicleId: null,
    activeVehicleName: null,
    speedKmh: 0,
    fuel: 100,
    nearVehicleId: null,
    nearShopId: null,
    nearMissionGiverId: null,
    nearMissionBoard: false,
    completedMissions: [],
    collectedCoins: [],
    boundaryToastTimer: 0,
  };
}
