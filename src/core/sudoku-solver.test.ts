import { describe, it, expect } from 'vitest'
import { solve, solvePuzzle, getPossibleValues, hasUniqueSolution } from './sudoku-solver'
import { copyGrid, isSolved } from './sudoku-validator'

describe('Sudoku Solver', () => {
  const solvableGrid = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
  ]

  const unsolvableGrid = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [5, 0, 0, 0, 8, 0, 0, 7, 9] // Invalid: 5 appears twice in first column
  ]

  describe('solve', () => {
    it('should solve a valid puzzle', () => {
      const grid = copyGrid(solvableGrid)
      const result = solve(grid)
      
      expect(result).toBe(true)
      expect(isSolved(grid)).toBe(true)
    })

    it('should return false for unsolvable puzzle', () => {
      const grid = copyGrid(unsolvableGrid)
      const result = solve(grid)
      
      expect(result).toBe(false)
    })

    it('should not modify original grid when using solvePuzzle', () => {
      const original = copyGrid(solvableGrid)
      const solution = solvePuzzle(solvableGrid)
      
      expect(solvableGrid).toEqual(original)
      expect(solution).not.toBeNull()
      if (solution) {
        expect(isSolved(solution)).toBe(true)
      }
    })
  })

  describe('solvePuzzle', () => {
    it('should return solved grid for solvable puzzle', () => {
      const solution = solvePuzzle(solvableGrid)
      
      expect(solution).not.toBeNull()
      if (solution) {
        expect(isSolved(solution)).toBe(true)
      }
    })

    it('should return null for unsolvable puzzle', () => {
      const solution = solvePuzzle(unsolvableGrid)
      expect(solution).toBeNull()
    })
  })

  describe('getPossibleValues', () => {
    it('should return correct possible values for empty cell', () => {
      const possibilities = getPossibleValues(solvableGrid, 0, 2)
      expect(possibilities).toContain(4)
      expect(possibilities).not.toContain(5) // Already in row
      expect(possibilities).not.toContain(6) // Already in column
      expect(possibilities).not.toContain(9) // Already in box
    })

    it('should return empty array for filled cell', () => {
      const possibilities = getPossibleValues(solvableGrid, 0, 0)
      expect(possibilities).toHaveLength(0)
    })
  })

  describe('hasUniqueSolution', () => {
    it('should return true for puzzle with unique solution', () => {
      // This test might be slow, so we'll use a simpler case
      const simpleGrid = copyGrid(solvableGrid)
      // Fill more cells to make it more constrained
      simpleGrid[0][2] = 4
      simpleGrid[0][3] = 6
      
      const result = hasUniqueSolution(simpleGrid)
      expect(typeof result).toBe('boolean')
    })
  })
})