// LocalStorage auto-save and load system for Farrukhabad: Open World.

const SAVE_KEY = 'farrukhabad_open_world_save_v1';

export type QualityLevel = 'low' | 'medium' | 'high';

export interface SaveData {
  money: number;
  bankBalance: number;
  health: number;
  playerX: number;
  playerZ: number;
  currentZone: string;
  shirtColor: number;
  completedMissions: string[];
  collectedCoins: string[];
  fuel: number;
  timeOfDay?: number;
  muted?: boolean;
  volume?: number;
  quality?: QualityLevel;
  savedAt: number;
}

export class SaveGameSystem {
  public hasSave(): boolean {
    try {
      return localStorage.getItem(SAVE_KEY) !== null;
    } catch {
      return false;
    }
  }

  public load(): SaveData | null {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as SaveData;
    } catch {
      return null;
    }
  }

  public save(data: SaveData): void {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  public clear(): void {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // Ignore
    }
  }
}
