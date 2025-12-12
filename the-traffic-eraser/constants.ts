import { CarType } from "./types";

export const LANE_WIDTH = 60;
export const CAR_WIDTH = 40;
export const CAR_LENGTH = 70;
export const SPAWN_MARGIN = 100;

export const CAR_CONFIG = {
  [CarType.NORMAL]: { speed: 3, hp: 1, color: '#3b82f6', score: 10 }, // Blue
  [CarType.SPORTS]: { speed: 6, hp: 1, color: '#ef4444', score: 20 }, // Red
  [CarType.TANKER]: { speed: 1.5, hp: 2, color: '#f59e0b', score: 30 }, // Orange
  [CarType.AMBULANCE]: { speed: 4, hp: 999, color: '#ffffff', score: 0 }, // White
};

export const INTERSECTION_SIZE = 200; // The central danger zone
