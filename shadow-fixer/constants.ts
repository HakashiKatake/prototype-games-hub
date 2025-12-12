import { LevelData } from './types';

// Simple 10x10 grids representing shapes
const HEART_GRID = [
  [0,0,0,0,0,0,0,0,0,0],
  [0,0,1,1,0,0,1,1,0,0],
  [0,1,1,1,1,1,1,1,1,0],
  [0,1,1,1,1,1,1,1,1,0],
  [0,1,1,1,1,1,1,1,1,0],
  [0,0,1,1,1,1,1,1,0,0],
  [0,0,0,1,1,1,1,0,0,0],
  [0,0,0,0,1,1,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0],
];

const SMILEY_GRID = [
  [0,0,1,1,1,1,1,1,0,0],
  [0,1,1,1,1,1,1,1,1,0],
  [1,1,0,1,1,1,1,0,1,1],
  [1,1,0,1,1,1,1,0,1,1],
  [1,1,1,1,1,1,1,1,1,1],
  [1,1,0,1,1,1,1,0,1,1],
  [1,1,1,0,0,0,0,1,1,1],
  [0,1,1,1,1,1,1,1,1,0],
  [0,0,1,1,1,1,1,1,0,0],
  [0,0,0,0,0,0,0,0,0,0],
];

const CUP_GRID = [
  [0,0,0,0,0,0,0,0,0,0],
  [0,0,1,1,1,1,1,0,0,0],
  [0,0,1,1,1,1,1,1,1,0],
  [0,0,1,1,1,1,1,0,1,0],
  [0,0,1,1,1,1,1,1,1,0],
  [0,0,0,1,1,1,1,1,0,0],
  [0,0,0,1,1,1,1,0,0,0],
  [0,0,0,0,1,1,0,0,0,0],
  [0,0,0,1,1,1,1,0,0,0],
  [0,0,0,1,1,1,1,0,0,0],
];

export const INITIAL_LEVELS: LevelData[] = [
  { id: '1', name: 'Love', grid: HEART_GRID, difficulty: 'easy' },
  { id: '2', name: 'Smile', grid: SMILEY_GRID, difficulty: 'medium' },
  { id: '3', name: 'Coffee', grid: CUP_GRID, difficulty: 'easy' },
];

export const ROTATION_THRESHOLD = 0.25; // Radians tolerance for win
export const SNAP_SPEED = 0.1; // Speed of snapping to win position
