export enum CarType {
  NORMAL = 'NORMAL',
  AMBULANCE = 'AMBULANCE',
  TANKER = 'TANKER',
  SPORTS = 'SPORTS'
}

export enum Direction {
  NORTH = 'NORTH',
  SOUTH = 'SOUTH',
  EAST = 'EAST',
  WEST = 'WEST'
}

export interface Car {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  direction: Direction;
  type: CarType;
  hp: number;
  color: string;
  markedForDeletion: boolean;
  flashFrame: number; // For visual feedback when hit
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

export interface GameState {
  isPlaying: boolean;
  isGameOver: boolean;
  score: number;
  highScore: number;
}
