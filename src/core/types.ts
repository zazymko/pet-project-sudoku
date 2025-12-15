// Core Sudoku types
export type SudokuGrid = number[][]; // 9x9 array, 0 = empty, 1-9 = filled
export type GivensMask = boolean[][]; // 9x9 array, true = given/immutable cell

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface DifficultyConfig {
  easy: { minGivens: 40; maxGivens: 45 };
  medium: { minGivens: 32; maxGivens: 36 };
  hard: { minGivens: 24; maxGivens: 28 };
}

export interface CellChange {
  row: number;
  col: number;
  oldValue: number;
  newValue: number;
  timestamp: number;
}

export type SudokuNotes = Set<number>[][]; // 9x9 array of Sets for pencil marks

export interface GameState {
  grid: SudokuGrid;
  givensMask: GivensMask;
  solution: SudokuGrid;
  difficulty: Difficulty;
  startTime: number;
  elapsedTime: number;
  isComplete: boolean;
  activeCell: { row: number; col: number } | null;
  history: CellChange[];
  notes: SudokuNotes;
}

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  targetElement?: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  showNext: boolean;
  showSkip: boolean;
}

export interface TutorialState {
  isActive: boolean;
  currentStep: number;
  completedSteps: Set<string>;
  version: string;
  hasSeenWelcome: boolean;
}

export interface ThemeState {
  isDark: boolean;
  primaryColor: string;
  accentColor: string;
}

export interface UserPreferences {
  theme: ThemeState;
  tutorial: TutorialState;
  gameSettings: {
    showTimer: boolean;
    enableSounds: boolean;
    autoSave: boolean;
    enable3D: boolean;
  };
}

export interface TutorialConfig {
  version: string;
  steps: TutorialStep[];
  triggers: {
    onFirstVisit: boolean;
    onScroll: string[];
    onInteraction: string[];
  };
}

export interface ThreeConfig {
  scene: {
    background: string;
    fog: { color: string; near: number; far: number };
  };
  camera: {
    fov: number;
    position: { x: number; y: number; z: number };
  };
  objects: {
    cubes: { count: number; size: number; opacity: number };
    spheres: { count: number; radius: number; opacity: number };
  };
  animation: {
    rotationSpeed: number;
    parallaxSensitivity: number;
  };
}