import { describe, it, expect } from 'vitest'
import { 
  generateSolution, 
  generatePuzzle, 
  makePuzzle, 
  countGivens,
  getDifficultyConfig,
  estimateDifficulty
} from './sudoku-generator'
import { isSolved, isValidGrid } from './sudoku-validator'
import { solvePuzzle } from './sudoku-solver'

describe('Sudoku Generator', () => {
  describe('generateSolution', () => {
    it('should generate a valid complete solution', () => {
      const solution = generateSolution()
      
      expect(solution).toHaveLength(9)
      expect(solution[0]).toHaveLength(9)
      expect(isSolved(solution)).toBe(true)
      expect(isValidGrid(solution)).toBe(true)
    })

    it('should generate different solutions on multiple calls', () => {
      const solution1 = generateSolution()
      const solution2 = generateSolution()
      
      // Very unlikely to be identical (but theoretically possible)
      expect(solution1).not.toEqual(solution2)
    })
  })

  describe('countGivens', () => {
    it('should count non-zero cells correctly', () => {
      const grid = [
        [1, 2, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 3]
      ]
      
      expect(countGivens(grid)).toBe(3)
    })
  })

  describe('makePuzzle', () => {
    it('should create puzzle with appropriate number of givens', () => {
      const solution = generateSolution()
      const { puzzle, givensMask } = makePuzzle(solution, 'easy')
      
      const givensCount = countGivens(puzzle)
      const config = getDifficultyConfig()
      
      expect(givensCount).toBeGreaterThanOrEqual(config.easy.minGivens)
      expect(givensCount).toBeLessThanOrEqual(config.easy.maxGivens)
      
      // Check that givensMask matches puzzle
      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          if (puzzle[row][col] !== 0) {
            expect(givensMask[row][col]).toBe(true)
          } else {
            expect(givensMask[row][col]).toBe(false)
          }
        }
      }
    })

    it('should create solvable puzzle', () => {
      const solution = generateSolution()
      const { puzzle } = makePuzzle(solution, 'medium')
      
      const solvedPuzzle = solvePuzzle(puzzle)
      expect(solvedPuzzle).not.toBeNull()
      
      if (solvedPuzzle) {
        expect(isSolved(solvedPuzzle)).toBe(true)
      }
    })
  })

  describe('generatePuzzle', () => {
    it('should generate complete puzzle with all components', () => {
      const { puzzle, solution, givensMask } = generatePuzzle('hard')
      
      expect(puzzle).toHaveLength(9)
      expect(solution).toHaveLength(9)
      expect(givensMask).toHaveLength(9)
      
      expect(isSolved(solution)).toBe(true)
      expect(isValidGrid(puzzle)).toBe(true)
      
      const givensCount = countGivens(puzzle)
      const config = getDifficultyConfig()
      
      expect(givensCount).toBeGreaterThanOrEqual(config.hard.minGivens)
      expect(givensCount).toBeLessThanOrEqual(config.hard.maxGivens)
    })
  })

  describe('estimateDifficulty', () => {
    it('should correctly estimate difficulty based on givens count', () => {
      expect(estimateDifficulty(45)).toBe('easy')
      expect(estimateDifficulty(35)).toBe('medium')
      expect(estimateDifficulty(25)).toBe('hard')
    })
  })

  describe('getDifficultyConfig', () => {
    it('should return valid difficulty configuration', () => {
      const config = getDifficultyConfig()
      
      expect(config.easy.minGivens).toBeLessThanOrEqual(config.easy.maxGivens)
      expect(config.medium.minGivens).toBeLessThanOrEqual(config.medium.maxGivens)
      expect(config.hard.minGivens).toBeLessThanOrEqual(config.hard.maxGivens)
      
      expect(config.easy.minGivens).toBeGreaterThan(config.medium.maxGivens)
      expect(config.medium.minGivens).toBeGreaterThan(config.hard.maxGivens)
    })
  })
})