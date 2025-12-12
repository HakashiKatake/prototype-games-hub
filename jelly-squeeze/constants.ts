export const GAME_SPEED_START = 8;
export const GAME_SPEED_MAX = 15;
export const OBSTACLE_INTERVAL_MIN = 600; // px distance between
export const OBSTACLE_INTERVAL_MAX = 1000;

export const GROUND_HEIGHT = 100;

// Player Sizes
export const PLAYER_BASE_SIZE = 80; // The 'area' roughly keeps constant
// Squish: Wide and Short
export const PLAYER_SQUISH_WIDTH = 120;
export const PLAYER_SQUISH_HEIGHT = 40;
// Stretch: Thin and Tall
export const PLAYER_STRETCH_WIDTH = 45;
export const PLAYER_STRETCH_HEIGHT = 140;

// Physics
export const SPRING_TENSION = 0.2; // Strength of returning to target
export const SPRING_FRICTION = 0.85; // Damping

// Obstacle Dimensions
export const OBSTACLE_WIDTH = 120; // Thickness of the wall
export const GAP_HEIGHT_CLEARANCE = 55; // Height of the gap for "Low Gap" (needs to be slightly larger than squish height)
export const GAP_WIDTH_CLEARANCE = 60; // Width of the gap for "Narrow Pipe" (needs to be slightly larger than stretch width)

// Colors
export const JELLY_COLOR_BASE = '#ec4899'; // Pink-500
export const JELLY_COLOR_HIGHLIGHT = '#fbcfe8'; // Pink-200
