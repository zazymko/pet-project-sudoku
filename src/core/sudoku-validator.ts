import type { SudokuGrid } from './types'

/**
 * Validates if a number can be placed at a specific position in the Sudoku grid
 * @param grid - The current Sudoku grid
 * @param row - Row index (0-8)
 * @param col - Column index (0-8)
 * @param value - Value to place (1-9)
 * @returns true if placement is valid, false otherwise
 */
export function isValidPlacement(
  grid: SudokuGrid,
  row: number,
  col: number,
  value: number
): boolean {
  // Check if value is in valid range
  if (value < 1 || value > 9) return false
  
  // Check if position is in valid range
  if (row < 0 || row > 8 || col < 0 || col > 8) return false
  
  // Check row constraint
  for (let c = 0; c < 9; c++) {
    if (c !== col && grid[row][c] === value) {
      return false
    }
  }
  
  // Check column constraint
  for (let r = 0; r < 9; r++) {
    if (r !== row && grid[r][col] === value) {
      return false
    }
  }
  
  // Check 3x3 box constraint
  const boxStartRow = Math.floor(row / 3) * 3
  const boxStartCol = Math.floor(col / 3) * 3
  
  for (let r = boxStartRow; r < boxStartRow + 3; r++) {
    for (let c = boxStartCol; c < boxStartCol + 3; c++) {
      if ((r !== row || c !== col) && grid[r][c] === value) {
        return false
      }
    }
  }
  
  return true
}

/**
 * Finds all cells that have conflicts in the current grid
 * @param grid - The current Sudoku grid
 * @returns Set of cell coordinates as strings "row,col"
 */
export function findConflicts(grid: SudokuGrid): Set<string> {
  const conflicts = new Set<string>()
  
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const value = grid[row][col]
      if (value === 0) continue // Skip empty cells
      
      // Temporarily remove the value to check if it would be valid
      grid[row][col] = 0
      const isValid = isValidPlacement(grid, row, col, value)
      grid[row][col] = value // Restore the value
      
      if (!isValid) {
        conflicts.add(`${row},${col}`)
      }
    }
  }
  
  return conflicts
}

/**
 * Checks if the entire grid is valid (no conflicts)
 * @param grid - The Sudoku grid to validate
 * @returns true if grid is valid, false otherwise
 */
export function isValidGrid(grid: SudokuGrid): boolean {
  return findConflicts(grid).size === 0
}

/**
 * Checks if the grid is completely filled and valid (solved)
 * @param grid - The Sudoku grid to check
 * @returns true if grid is solved, false otherwise
 */
export function isSolved(grid: SudokuGrid): boolean {
  // Check if all cells are filled
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        return false
      }
    }
  }
  
  // Check if grid is valid
  return isValidGrid(grid)
}

/**
 * Creates a deep copy of a Sudoku grid
 * @param grid - The grid to copy
 * @returns A new grid with the same values
 */
export function copyGrid(grid: SudokuGrid): SudokuGrid {
  return grid.map(row => [...row])
}

/**
 * Creates an empty 9x9 Sudoku grid
 * @returns A new empty grid filled with zeros
 */
export function createEmptyGrid(): SudokuGrid {
  return Array(9).fill(null).map(() => Array(9).fill(0))
}