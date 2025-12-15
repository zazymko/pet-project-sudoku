import type { SudokuGrid, GivensMask, Difficulty, DifficultyConfig } from './types'
import { createEmptyGrid, copyGrid, isValidPlacement } from './sudoku-validator'
import { solvePuzzle, hasUniqueSolution } from './sudoku-solver'

// Difficulty configuration
const DIFFICULTY_CONFIG: DifficultyConfig = {
  easy: { minGivens: 40, maxGivens: 45 },
  medium: { minGivens: 32, maxGivens: 36 },
  hard: { minGivens: 24, maxGivens: 28 }
}

/**
 * Generates a complete, valid Sudoku solution
 * @returns A filled 9x9 Sudoku grid
 */
export function generateSolution(): SudokuGrid {
  const grid = createEmptyGrid()
  
  // Fill the grid using backtracking with randomization
  fillGridRandomly(grid)
  
  return grid
}

/**
 * Fills a grid randomly using backtracking
 * @param grid - The grid to fill (will be modified)
 * @returns true if successfully filled
 */
function fillGridRandomly(grid: SudokuGrid): boolean {
  // Find empty cell
  const emptyCell = findEmptyCell(grid)
  if (!emptyCell) return true // Grid is complete
  
  const [row, col] = emptyCell
  
  // Create randomized list of numbers 1-9
  const numbers = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9])
  
  for (const num of numbers) {
    if (isValidPlacement(grid, row, col, num)) {
      grid[row][col] = num
      
      if (fillGridRandomly(grid)) {
        return true
      }
      
      grid[row][col] = 0
    }
  }
  
  return false
}

/**
 * Finds the first empty cell in the grid
 * @param grid - The Sudoku grid
 * @returns [row, col] of empty cell, or null if no empty cell found
 */
function findEmptyCell(grid: SudokuGrid): [number, number] | null {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        return [row, col]
      }
    }
  }
  return null
}

/**
 * Shuffles an array using Fisher-Yates algorithm
 * @param array - Array to shuffle
 * @returns New shuffled array
 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

/**
 * Creates a puzzle by removing numbers from a complete solution
 * @param solution - Complete Sudoku solution
 * @param difficulty - Difficulty level
 * @returns Object with puzzle grid and givens mask
 */
export function makePuzzle(
  solution: SudokuGrid,
  difficulty: Difficulty
): { puzzle: SudokuGrid; givensMask: GivensMask } {
  const config = DIFFICULTY_CONFIG[difficulty]
  const targetGivens = Math.floor(
    Math.random() * (config.maxGivens - config.minGivens + 1)
  ) + config.minGivens
  
  const puzzle = copyGrid(solution)
  const givensMask: GivensMask = Array(9).fill(null).map(() => Array(9).fill(true))
  
  // Create list of all cell positions
  const positions: [number, number][] = []
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      positions.push([row, col])
    }
  }
  
  // Shuffle positions for random removal
  const shuffledPositions = shuffleArray(positions)
  
  // Remove numbers until we reach target, preserving unique solution
  // This directly enforces:
  // - Property 6/7/8: givens count within configured range
  // - Property 9: exactly one valid solution
  let currentGivens = 81

  for (const [row, col] of shuffledPositions) {
    if (currentGivens <= targetGivens) break

    const originalValue = puzzle[row][col]
    puzzle[row][col] = 0
    givensMask[row][col] = false

    // Require puzzle to stay solvable AND with unique solution
    if (solvePuzzle(puzzle) && hasUniqueSolution(puzzle)) {
      currentGivens--
    } else {
      // Revert removal if it breaks solvability or uniqueness
      puzzle[row][col] = originalValue
      givensMask[row][col] = true
    }
  }
  
  return { puzzle, givensMask }
}

/**
 * Generates a complete Sudoku puzzle with given difficulty
 * @param difficulty - The difficulty level
 * @returns Object with puzzle, solution, and givens mask
 */
export function generatePuzzle(difficulty: Difficulty): {
  puzzle: SudokuGrid
  solution: SudokuGrid
  givensMask: GivensMask
} {
  const solution = generateSolution()
  const { puzzle, givensMask } = makePuzzle(solution, difficulty)
  
  return {
    puzzle,
    solution,
    givensMask
  }
}

/**
 * Counts the number of given (filled) cells in a grid
 * @param grid - The Sudoku grid
 * @returns Number of non-zero cells
 */
export function countGivens(grid: SudokuGrid): number {
  let count = 0
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] !== 0) {
        count++
      }
    }
  }
  return count
}

/**
 * Gets the difficulty configuration
 * @returns The difficulty configuration object
 */
export function getDifficultyConfig(): DifficultyConfig {
  return DIFFICULTY_CONFIG
}

/**
 * Determines the difficulty of a puzzle based on number of givens
 * @param givensCount - Number of given cells
 * @returns The estimated difficulty level
 */
export function estimateDifficulty(givensCount: number): Difficulty {
  if (givensCount >= DIFFICULTY_CONFIG.easy.minGivens) {
    return 'easy'
  } else if (givensCount >= DIFFICULTY_CONFIG.medium.minGivens) {
    return 'medium'
  } else {
    return 'hard'
  }
}