export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export enum ObstacleType {
  LOW_GAP = 'LOW_GAP',     // Requires Squish (Short & Wide)
  NARROW_PIPE = 'NARROW_PIPE', // Requires Stretch (Tall & Thin)
}

export interface ObstacleEntity {
  id: number;
  x: number;
  type: ObstacleType;
  passed: boolean;
  width: number;
  gapHeight?: number; // For Low Gap
  gapWidth?: number;  // For Narrow Pipe
}

export interface PlayerState {
  currentWidth: number;
  currentHeight: number;
  targetWidth: number;
  targetHeight: number;
  velocityW: number; // For spring physics
  velocityH: number;
}
