export interface VoxelGrid {
  grid: number[][]; // 1 for block, 0 for empty
  name: string;
}

export interface GameState {
  currentLevelIndex: number;
  isWon: boolean;
  score: number;
  mode: 'campaign' | 'creative';
}

export interface LevelData {
  id: string;
  name: string;
  grid: number[][];
  difficulty: 'easy' | 'medium' | 'hard';
}
