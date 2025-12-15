import type { SudokuGrid } from './types'
import { isValidPlacement, copyGrid } from './sudoku-validator'

/**
 * Solves a Sudoku puzzle using backtracking algorithm
 * @param grid - The Sudoku grid to solve (will be modified)
 * @returns true if solution found, false if no solution exists
 */
export function solve(grid: SudokuGrid): boolean {
  // Find the next empty cell
  const emptyCell = findEmptyCell(grid)
  
  // If no empty cell found, puzzle is solved
  if (!emptyCell) {
    return true
  }
  
  const [row, col] = emptyCell
  
  // Try numbers 1-9
  for (let num = 1; num <= 9; num++) {
    if (isValidPlacement(grid, row, col, num)) {
      // Place the number
      grid[row][col] = num
      
      // Recursively solve the rest
      if (solve(grid)) {
        return true
      }
      
      // If no solution found, backtrack
      grid[row][col] = 0
    }
  }
  
  // No solution found
  return false
}

/**
 * Solves a Sudoku puzzle without modifying the original grid
 * @param grid - The Sudoku grid to solve
 * @returns A new solved grid, or null if no solution exists
 */
export function solvePuzzle(grid: SudokuGrid): SudokuGrid | null {
  const gridCopy = copyGrid(grid)
  
  if (solve(gridCopy)) {
    return gridCopy
  }
  
  return null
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
 * Finds the empty cell with the fewest possible values (MRV heuristic)
 * This can make the solver more efficient
 * @param grid - The Sudoku grid
 * @returns [row, col] of best empty cell, or null if no empty cell found
 */
function findBestEmptyCell(grid: SudokuGrid): [number, number] | null {
  let bestCell: [number, number] | null = null
  let minPossibilities = 10
  
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        const possibilities = countPossibilities(grid, row, col)
        if (possibilities < minPossibilities) {
          minPossibilities = possibilities
          bestCell = [row, col]
          
          // If only one possibility, this is the best we can get
          if (possibilities === 1) {
            return bestCell
          }
        }
      }
    }
  }
  
  return bestCell
}

/**
 * Counts how many valid numbers can be placed in a cell
 * @param grid - The Sudoku grid
 * @param row - Row index
 * @param col - Column index
 * @returns Number of valid possibilities
 */
function countPossibilities(grid: SudokuGrid, row: number, col: number): number {
  let count = 0
  
  for (let num = 1; num <= 9; num++) {
    if (isValidPlacement(grid, row, col, num)) {
      count++
    }
  }
  
  return count
}

/**
 * Gets all valid numbers that can be placed in a cell
 * @param grid - The Sudoku grid
 * @param row - Row index
 * @param col - Column index
 * @returns Array of valid numbers
 */
export function getPossibleValues(grid: SudokuGrid, row: number, col: number): number[] {
  // If cell is already filled, return empty array
  if (grid[row][col] !== 0) {
    return []
  }
  
  const possibilities: number[] = []
  
  for (let num = 1; num <= 9; num++) {
    if (isValidPlacement(grid, row, col, num)) {
      possibilities.push(num)
    }
  }
  
  return possibilities
}

/**
 * Checks if a puzzle has a unique solution
 * @param grid - The Sudoku grid to check
 * @returns true if puzzle has exactly one solution
 */
export function hasUniqueSolution(grid: SudokuGrid): boolean {
  const gridCopy = copyGrid(grid)
  const solutions: SudokuGrid[] = []
  
  // Find up to 2 solutions
  findAllSolutions(gridCopy, solutions, 2)
  
  return solutions.length === 1
}

/**
 * Finds all solutions to a Sudoku puzzle (up to a limit)
 * @param grid - The grid to solve (will be modified during search)
 * @param solutions - Array to store found solutions
 * @param limit - Maximum number of solutions to find
 */
function findAllSolutions(grid: SudokuGrid, solutions: SudokuGrid[], limit: number): void {
  if (solutions.length >= limit) return
  
  const emptyCell = findEmptyCell(grid)
  
  if (!emptyCell) {
    // Found a solution
    solutions.push(copyGrid(grid))
    return
  }
  
  const [row, col] = emptyCell
  
  for (let num = 1; num <= 9; num++) {
    if (isValidPlacement(grid, row, col, num)) {
      grid[row][col] = num
      findAllSolutions(grid, solutions, limit)
      grid[row][col] = 0
      
      if (solutions.length >= limit) return
    }
  }
}