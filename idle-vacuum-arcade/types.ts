export interface Vector2 {
  x: number;
  y: number;
}

export enum ItemType {
  LEAF = 'LEAF',
  DUST = 'DUST',
  COIN = 'COIN',
  GEM = 'GEM'
}

export interface Item {
  id: number;
  x: number;
  y: number;
  type: ItemType;
  value: number;
  color: string;
  size: number;
  isBeingSucked: boolean;
  velocity: Vector2;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface PlayerState {
  x: number;
  y: number;
  angle: number;
  currentLoad: number;
  cash: number;
}

export interface UpgradeStats {
  powerLevel: number; // Suck speed
  rangeLevel: number; // Suck radius
  capacityLevel: number; // Max bag size
  speedLevel: number; // Movement speed
}

export interface GameConfig {
  maxItems: number;
  spawnRate: number;
}