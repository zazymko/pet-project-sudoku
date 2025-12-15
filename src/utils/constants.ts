import type { DifficultyConfig } from '@/core/types'

// Game constants
export const GRID_SIZE = 9
export const BOX_SIZE = 3
export const EMPTY_CELL = 0

// Difficulty settings
export const DIFFICULTY_SETTINGS: DifficultyConfig = {
  easy: { minGivens: 40, maxGivens: 45 },
  medium: { minGivens: 32, maxGivens: 36 },
  hard: { minGivens: 24, maxGivens: 28 }
}

// UI constants
export const CELL_STATES = {
  EMPTY: 'empty',
  GIVEN: 'given',
  USER: 'user',
  ACTIVE: 'active',
  HIGHLIGHTED: 'highlighted',
  CONFLICT: 'conflict'
} as const

// Timer constants
export const TIMER_INTERVAL = 1000 // 1 second in milliseconds

// Storage keys
export const STORAGE_KEYS = {
  GAME_STATE: 'sudoku_game_state',
  USER_PREFERENCES: 'sudoku_preferences',
  TUTORIAL_STATE: 'sudoku_tutorial_state'
} as const

// Tutorial constants
export const TUTORIAL_VERSION = '1.0.0'

// Theme constants
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
} as const

// Animation durations (in milliseconds)
export const ANIMATIONS = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500
} as const

// Keyboard codes
export const KEY_CODES = {
  NUMBERS: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
  DELETE: ['Backspace', 'Delete'],
  ARROWS: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
  ESCAPE: 'Escape',
  ENTER: 'Enter'
} as const