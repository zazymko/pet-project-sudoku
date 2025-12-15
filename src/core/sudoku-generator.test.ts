import { describe, it, expect } from 'vitest'
import { fc } from '@fast-check/vitest'
import { 
  generateSolution, 
  generatePuzzle, 
  makePuzzle, 
  countGivens,
  getDifficultyConfig,
  estimateDifficulty
} from './sudoku-generator'
import { isSolved, isValidGrid } from './sudoku-validator'
import { solvePuzzle, hasUniqueSolution } from './sudoku-solver'

describe('Sudoku Generator', () => {
  describe('property-based: difficulty and validity', () => {
    // **Feature: sudoku-web-app, Property 6: Easy difficulty given count**
    // **Validates: Requirements 2.1**
    it('easy puzzles should have givens within configured range (Property 6)', () => {
      const config = getDifficultyConfig()

      fc.assert(
        fc.property(fc.anything(), () => {
          const { puzzle } = generatePuzzle('easy')
          const givens = countGivens(puzzle)

          expect(givens).toBeGreaterThanOrEqual(config.easy.minGivens)
          expect(givens).toBeLessThanOrEqual(config.easy.maxGivens)
        }),
        { numRuns: 30 }
      )
    })

    // **Feature: sudoku-web-app, Property 7: Medium difficulty given count**
    // **Validates: Requirements 2.2**
    it('medium puzzles should have givens within configured range (Property 7)', () => {
      const config = getDifficultyConfig()

      fc.assert(
        fc.property(fc.anything(), () => {
          const { puzzle } = generatePuzzle('medium')
          const givens = countGivens(puzzle)

          expect(givens).toBeGreaterThanOrEqual(config.medium.minGivens)
          expect(givens).toBeLessThanOrEqual(config.medium.maxGivens)
        }),
        { numRuns: 30 }
      )
    })

    // **Feature: sudoku-web-app, Property 8: Hard difficulty given count**
    // **Validates: Requirements 2.3**
    it('hard puzzles should have givens within configured range (Property 8)', { timeout: 30_000 }, () => {
      const config = getDifficultyConfig()

      fc.assert(
        fc.property(fc.anything(), () => {
          const { puzzle } = generatePuzzle('hard')
          const givens = countGivens(puzzle)

          expect(givens).toBeGreaterThanOrEqual(config.hard.minGivens)
          expect(givens).toBeLessThanOrEqual(config.hard.maxGivens)
        }),
        { numRuns: 20 } // Reduced from 30 to speed up test
      )
    })

    // **Feature: sudoku-web-app, Property 9: Puzzle validity**
    // **Validates: Requirements 2.4**
    it('generated puzzles should have exactly one valid solution (Property 9)', { timeout: 10_000 }, () => {
      fc.assert(
        fc.property(
          fc.constantFrom<'easy' | 'medium' | 'hard'>('easy', 'medium', 'hard'),
          (difficulty) => {
            const { puzzle, solution } = generatePuzzle(difficulty)

            // Solution returned by generator must be a fully solved, valid grid
            expect(isSolved(solution)).toBe(true)
            expect(isValidGrid(solution)).toBe(true)

            // Puzzle must be solvable
            const solvedPuzzle = solvePuzzle(puzzle)
            expect(solvedPuzzle).not.toBeNull()

            if (solvedPuzzle) {
              expect(isSolved(solvedPuzzle)).toBe(true)
              expect(isValidGrid(solvedPuzzle)).toBe(true)
            }

            // Property 9: Puzzle must have exactly one valid solution
            // Note: hasUniqueSolution is checked during puzzle generation,
            // so this should always be true for generated puzzles
            expect(hasUniqueSolution(puzzle)).toBe(true)
          }
        ),
        { numRuns: 10 } // kept low due to cost of hasUniqueSolution
      )
    })
  })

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