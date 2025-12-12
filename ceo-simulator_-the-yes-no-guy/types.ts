export interface MeterChanges {
  money: number;
  happiness: number;
  reputation: number;
}

export interface Scenario {
  id: string;
  characterName: string;
  characterRole: string; // e.g., "Employee", "Investor", "Alien", "Cat"
  visualDescription: string; // For generating a placeholder image seed
  requestText: string;
  yesEffect: MeterChanges;
  noEffect: MeterChanges;
}

export interface GameState {
  money: number;
  happiness: number;
  reputation: number;
  daysSurvived: number;
  status: 'MENU' | 'PLAYING' | 'GAMEOVER' | 'LOADING';
  gameOverReason?: string;
}

export const INITIAL_STATE: GameState = {
  money: 50,
  happiness: 50,
  reputation: 50,
  daysSurvived: 0,
  status: 'MENU',
};
