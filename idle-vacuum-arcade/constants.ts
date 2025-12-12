import { ItemType, UpgradeStats } from './types';

// World
export const WORLD_WIDTH = 2000;
export const WORLD_HEIGHT = 2000;
export const TILE_SIZE = 100;

// Player Defaults
export const PLAYER_RADIUS = 25;
export const BASE_SPEED = 6;
export const BASE_RANGE = 120;
export const BASE_POWER = 0.5; // Lerp factor
export const BASE_CAPACITY = 20;

// Zone
export const SELL_ZONE_RECT = { x: 50, y: 50, w: 250, h: 250 };

// Items
export const ITEM_TYPES_CONFIG = {
  [ItemType.LEAF]: { color: '#4ade80', value: 1, size: 8, weight: 1.0 }, // Light green
  [ItemType.DUST]: { color: '#94a3b8', value: 2, size: 6, weight: 0.8 }, // Slate
  [ItemType.COIN]: { color: '#facc15', value: 5, size: 10, weight: 0.5 }, // Yellow
  [ItemType.GEM]: { color: '#a855f7', value: 15, size: 12, weight: 0.1 }, // Purple
};

// Costs
export const UPGRADE_COST_BASE = {
  power: 50,
  range: 50,
  capacity: 75,
  speed: 100,
};

export const UPGRADE_MULTIPLIER = 1.8;

export const getUpgradeCost = (level: number, base: number) => {
  return Math.floor(base * Math.pow(UPGRADE_MULTIPLIER, level - 1));
};

export const getPlayerStats = (upgrades: UpgradeStats) => {
  return {
    maxLoad: BASE_CAPACITY + (upgrades.capacityLevel - 1) * 15,
    range: BASE_RANGE + (upgrades.rangeLevel - 1) * 30,
    power: Math.min(0.2 + (upgrades.powerLevel - 1) * 0.05, 0.8), // Cap at 0.8 lerp
    moveSpeed: BASE_SPEED + (upgrades.speedLevel - 1) * 1,
  };
};