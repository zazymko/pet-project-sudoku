import { describe, it, expect } from 'vitest'
import { 
  isValidPlacement, 
  findConflicts, 
  isValidGrid, 
  isSolved,
  createEmptyGrid,
  copyGrid
} from './sudoku-validator'

describe('Sudoku Validator', () => {
  const validGrid = [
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

  const solvedGrid = [
    [5, 3, 4, 6, 7, 8, 9, 1, 2],
    [6, 7, 2, 1, 9, 5, 3, 4, 8],
    [1, 9, 8, 3, 4, 2, 5, 6, 7],
    [8, 5, 9, 7, 6, 1, 4, 2, 3],
    [4, 2, 6, 8, 5, 3, 7, 9, 1],
    [7, 1, 3, 9, 2, 4, 8, 5, 6],
    [9, 6, 1, 5, 3, 7, 2, 8, 4],
    [2, 8, 7, 4, 1, 9, 6, 3, 5],
    [3, 4, 5, 2, 8, 6, 1, 7, 9]
  ]

  describe('isValidPlacement', () => {
    it('should return true for valid placements', () => {
      expect(isValidPlacement(validGrid, 0, 2, 4)).toBe(true)
      expect(isValidPlacement(validGrid, 1, 1, 7)).toBe(true)
    })

    it('should return false for invalid placements', () => {
      // Row conflict
      expect(isValidPlacement(validGrid, 0, 2, 5)).toBe(false)
      // Column conflict  
      expect(isValidPlacement(validGrid, 0, 2, 6)).toBe(false)
      // Box conflict
      expect(isValidPlacement(validGrid, 0, 2, 9)).toBe(false)
    })

    it('should return false for invalid inputs', () => {
      expect(isValidPlacement(validGrid, 0, 0, 0)).toBe(false)
      expect(isValidPlacement(validGrid, 0, 0, 10)).toBe(false)
      expect(isValidPlacement(validGrid, -1, 0, 5)).toBe(false)
      expect(isValidPlacement(validGrid, 0, 9, 5)).toBe(false)
    })
  })

  describe('findConflicts', () => {
    it('should return empty set for valid grid', () => {
      const conflicts = findConflicts(validGrid)
      expect(conflicts.size).toBe(0)
    })

    it('should find conflicts in invalid grid', () => {
      const invalidGrid = copyGrid(validGrid)
      invalidGrid[0][2] = 5 // Creates row conflict
      
      const conflicts = findConflicts(invalidGrid)
      expect(conflicts.size).toBeGreaterThan(0)
      expect(conflicts.has('0,2')).toBe(true)
    })
  })

  describe('isValidGrid', () => {
    it('should return true for valid grid', () => {
      expect(isValidGrid(validGrid)).toBe(true)
    })

    it('should return false for invalid grid', () => {
      const invalidGrid = copyGrid(validGrid)
      invalidGrid[0][2] = 5 // Creates conflict
      
      expect(isValidGrid(invalidGrid)).toBe(false)
    })
  })

  describe('isSolved', () => {
    it('should return true for solved grid', () => {
      expect(isSolved(solvedGrid)).toBe(true)
    })

    it('should return false for incomplete grid', () => {
      expect(isSolved(validGrid)).toBe(false)
    })
  })

  describe('createEmptyGrid', () => {
    it('should create 9x9 grid filled with zeros', () => {
      const grid = createEmptyGrid()
      expect(grid).toHaveLength(9)
      expect(grid[0]).toHaveLength(9)
      
      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          expect(grid[row][col]).toBe(0)
        }
      }
    })
  })

  describe('copyGrid', () => {
    it('should create deep copy of grid', () => {
      const copy = copyGrid(validGrid)
      
      // Should be equal but not same reference
      expect(copy).toEqual(validGrid)
      expect(copy).not.toBe(validGrid)
      expect(copy[0]).not.toBe(validGrid[0])
      
      // Modifying copy should not affect original
      copy[0][0] = 999
      expect(validGrid[0][0]).toBe(5)
    })
  })
})