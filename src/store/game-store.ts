import { defineStore } from 'pinia'
import { ref, computed, readonly } from 'vue'
import { generatePuzzle } from '@/core/sudoku-generator'
import { solvePuzzle } from '@/core/sudoku-solver'
import { findConflicts, copyGrid, isValidGrid, isSolved } from '@/core/sudoku-validator'
import type { SudokuGrid, GivensMask, Difficulty, GameState, CellChange, SudokuNotes } from '@/core/types'
import { getStorageItem, setStorageItem, removeStorageItem } from '@/utils/localStorage'
import { STORAGE_KEYS, TIMER_INTERVAL } from '@/utils/constants'

export const useGameStore = defineStore('game', () => {
  // State - Initialize with empty 9x9 grids
  const grid = ref<SudokuGrid>(Array(9).fill(null).map(() => Array(9).fill(0)))
  const givensMask = ref<GivensMask>(Array(9).fill(null).map(() => Array(9).fill(false)))
  const solution = ref<SudokuGrid>(Array(9).fill(null).map(() => Array(9).fill(0)))
  const difficulty = ref<Difficulty>('easy')
  const startTime = ref<number>(0)
  const elapsedTime = ref<number>(0)
  const isComplete = ref<boolean>(false)
  const activeCell = ref<{ row: number; col: number } | null>(null)
  const isTimerRunning = ref<boolean>(false)
  const conflicts = ref<Set<string>>(new Set())
  const history = ref<CellChange[]>([]) // New: History of cell changes
  const notes = ref<SudokuNotes>(Array(9).fill(null).map(() => Array(9).fill(null).map(() => new Set()))) // New: Pencil marks

  // Timer interval reference
  let timerInterval: ReturnType<typeof setInterval> | null = null

  // Computed
  const formattedTime = computed(() => {
    const totalSeconds = elapsedTime.value
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  })

  const hasConflicts = computed(() => conflicts.value.size > 0)

  const gameState = computed<GameState>(() => ({
    grid: grid.value,
    givensMask: givensMask.value,
    solution: solution.value,
    difficulty: difficulty.value,
    startTime: startTime.value,
    elapsedTime: elapsedTime.value,
    isComplete: isComplete.value,
    activeCell: activeCell.value,
    history: history.value,
    notes: notes.value.map(row => row.map(set => Array.from(set))), // Convert Set to Array for storage
  }))

  // Actions
  function newGame(selectedDifficulty: Difficulty = 'easy') {
    // Stop current timer completely
    stopTimer()
    
    // Generate new puzzle
    const puzzle = generatePuzzle(selectedDifficulty)
    
    // Set state
    grid.value = copyGrid(puzzle.puzzle)
    givensMask.value = puzzle.givensMask.map(row => [...row])
    solution.value = copyGrid(puzzle.solution)
    difficulty.value = selectedDifficulty
    elapsedTime.value = 0 // Reset timer to 0
    startTime.value = Date.now() // Reset start time
    isComplete.value = false
    activeCell.value = null
    conflicts.value = new Set()
    history.value = [] // Reset history
    notes.value = Array(9).fill(null).map(() => Array(9).fill(null).map(() => new Set())) // Reset notes
    
    // Start timer only if tab is visible
    if (!document.hidden) {
      startTimer()
    }
    
    // Auto-save initial state
    saveGame()
  }

  function resetGame() {
    if (grid.value.length === 0) return
    
    // Reset grid to initial state (only givens)
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (!givensMask.value[row][col]) {
          grid.value[row][col] = 0
        }
      }
    }
    
    // Reset game state
    elapsedTime.value = 0
    startTime.value = Date.now()
    isComplete.value = false
    activeCell.value = null
    conflicts.value = new Set()
    history.value = [] // Clear history on reset
    notes.value = Array(9).fill(null).map(() => Array(9).fill(null).map(() => new Set())) // Clear notes on reset
    
    // Restart timer if it was running
    if (isTimerRunning.value) {
      stopTimer()
      startTimer()
    }
    
    // Auto-save
    saveGame()
  }

  function setActiveCell(row: number, col: number) {
    if (row >= 0 && row < 9 && col >= 0 && col < 9) {
      activeCell.value = { row, col }
    } else {
      activeCell.value = null
    }
  }

  function setCellValue(row: number, col: number, value: number) {
    // Check if cell is modifiable
    if (givensMask.value[row][col]) return false
    
    // Check bounds
    if (row < 0 || row >= 9 || col < 0 || col >= 9) return false
    if (value < 0 || value > 9) return false

    const oldValue = grid.value[row][col]
    if (oldValue === value) return true // No change
    
    // Add to history if value changes
    history.value.push({
      row,
      col,
      oldValue,
      newValue: value,
      timestamp: Date.now(),
    })

    // Clear notes for this cell when a number is placed
    notes.value[row][col].clear()
    
    // Set value
    grid.value[row][col] = value
    
    // Update conflicts
    updateConflicts()
    
    // Check if game is complete
    checkCompletion()
    
    // Auto-save
    saveGame()
    
    return true
  }

  function clearCell(row: number, col: number) {
    return setCellValue(row, col, 0)
  }

  function toggleNote(row: number, col: number, value: number) {
    // Can only toggle notes on non-given, empty cells
    if (givensMask.value[row][col] || grid.value[row][col] !== 0) return
    
    const cellNotes = notes.value[row][col]
    if (cellNotes.has(value)) {
      cellNotes.delete(value)
    } else {
      cellNotes.add(value)
    }
    saveGame()
  }

  function updateConflicts() {
    conflicts.value = findConflicts(grid.value)
  }

  function checkCompletion() {
    if (isSolved(grid.value)) {
      isComplete.value = true
      stopTimer()
      
      // Clear any remaining conflicts
      conflicts.value = new Set()
      
      // Save completion
      saveGame()
    }
  }

  function solveGame() {
    if (solution.value.length === 0) return false
    
    // Copy solution to grid
    grid.value = copyGrid(solution.value)
    
    // Mark as complete
    isComplete.value = true
    stopTimer()
    conflicts.value = new Set()
    history.value = [] // Clear history when solved
    notes.value = Array(9).fill(null).map(() => Array(9).fill(null).map(() => new Set())) // Clear notes when solved
    
    // Auto-save
    saveGame()
    
    return true
  }

  function validateGrid() {
    updateConflicts()
    return conflicts.value.size === 0
  }

  function startTimer() {
    if (isTimerRunning.value || isComplete.value) return
    
    // Don't start timer if tab is hidden
    if (document.hidden) {
      return
    }
    
    isTimerRunning.value = true
    startTime.value = Date.now() - (elapsedTime.value * 1000)
    
    timerInterval = setInterval(() => {
      // Don't update timer when tab is not visible
      if (document.hidden) {
        return
      }
      
      if (!isComplete.value) {
        elapsedTime.value = Math.floor((Date.now() - startTime.value) / 1000)
        
        // Auto-save every 30 seconds
        if (elapsedTime.value % 30 === 0 && elapsedTime.value > 0) {
          saveGame()
        }
      }
    }, 1000)
    
    // Handle page visibility changes
    document.addEventListener('visibilitychange', handleVisibilityChange)
  }
  
  function handleVisibilityChange() {
    if (document.hidden) {
      // Tab is hidden - pause timer by saving current elapsed time and stopping interval
      if (isTimerRunning.value && !isComplete.value) {
        // Save current elapsed time before pausing
        elapsedTime.value = Math.floor((Date.now() - startTime.value) / 1000)
        
        // Stop the interval
        if (timerInterval) {
          clearInterval(timerInterval)
          timerInterval = null
        }
        
        // Mark as not running (paused)
        isTimerRunning.value = false
        
        saveGame()
      }
    } else {
      // Tab is visible again - resume timer if game is not complete
      if (!isComplete.value && !isTimerRunning.value) {
        // Restart timer with current elapsed time
        startTime.value = Date.now() - (elapsedTime.value * 1000)
        isTimerRunning.value = true
        
        timerInterval = setInterval(() => {
          if (document.hidden) {
            return
          }
          
          if (!isComplete.value) {
            elapsedTime.value = Math.floor((Date.now() - startTime.value) / 1000)
            
            // Auto-save every 30 seconds
            if (elapsedTime.value % 30 === 0 && elapsedTime.value > 0) {
              saveGame()
            }
          }
        }, 1000)
      }
    }
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval)
      timerInterval = null
    }
    isTimerRunning.value = false
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }

  function pauseTimer() {
    stopTimer()
  }

  function resumeTimer() {
    if (!isComplete.value) {
      startTimer()
    }
  }

  function saveGame() {
    const state = gameState.value
    // Ensure notes (Set<number>[][]) are converted to Array<number>[][] for storage
    const serializableState = {
      ...state,
      notes: state.notes.map(row => row.map(notesSet => Array.from(notesSet))), 
    }
    setStorageItem(STORAGE_KEYS.GAME_STATE, serializableState)
  }

  function loadGame(): boolean {
    const savedState = getStorageItem<GameState>(STORAGE_KEYS.GAME_STATE)
    
    if (!savedState) return false
    
    try {
      // Validate saved state structure
      if (!savedState.grid || !savedState.givensMask || !savedState.solution) {
        return false
      }
      
      // Restore state
      grid.value = copyGrid(savedState.grid)
      givensMask.value = savedState.givensMask.map(row => [...row])
      solution.value = copyGrid(savedState.solution)
      difficulty.value = savedState.difficulty
      startTime.value = savedState.startTime
      elapsedTime.value = savedState.elapsedTime
      isComplete.value = savedState.isComplete
      activeCell.value = savedState.activeCell
      history.value = savedState.history || [] // Restore history
      notes.value = savedState.notes
        ? savedState.notes.map(row => row.map(notesArray => Array.isArray(notesArray) ? new Set(notesArray) : new Set()))
        : Array(9).fill(null).map(() => Array(9).fill(null).map(() => new Set()))
      
      // Update conflicts
      updateConflicts()
      
      // Resume timer if game is not complete
      if (!isComplete.value) {
        startTimer()
      }
      
      return true
    } catch (error) {
      console.warn('Failed to load game state:', error)
      return false
    }
  }

  function clearSavedGame() {
    removeStorageItem(STORAGE_KEYS.GAME_STATE)
  }

  function hasSavedGame(): boolean {
    const savedState = getStorageItem<GameState>(STORAGE_KEYS.GAME_STATE)
    return savedState !== null && savedState.grid && savedState.grid.length > 0
  }

  function getCellState(row: number, col: number) {
    if (row < 0 || row >= 9 || col < 0 || col >= 9) return null
    
    const isGiven = givensMask.value[row][col]
    const isActive = activeCell.value?.row === row && activeCell.value?.col === col
    const hasConflict = conflicts.value.has(`${row},${col}`)
    const isEmpty = grid.value[row][col] === 0
    
    return {
      value: grid.value[row][col],
      isGiven,
      isActive,
      hasConflict,
      isEmpty,
      isHighlighted: isActive || (activeCell.value && (
        activeCell.value.row === row || 
        activeCell.value.col === col ||
        (Math.floor(activeCell.value.row / 3) === Math.floor(row / 3) && 
         Math.floor(activeCell.value.col / 3) === Math.floor(col / 3))
      )),
      notes: Array.from(notes.value[row][col]) // Return notes as array
    }
  }

  function getRelatedCells(row: number, col: number): Set<string> {
    const related = new Set<string>()
    
    // Same row
    for (let c = 0; c < 9; c++) {
      related.add(`${row},${c}`)
    }
    
    // Same column
    for (let r = 0; r < 9; r++) {
      related.add(`${r},${col}`)
    }
    
    // Same 3x3 box
    const boxStartRow = Math.floor(row / 3) * 3
    const boxStartCol = Math.floor(col / 3) * 3
    
    for (let r = boxStartRow; r < boxStartRow + 3; r++) {
      for (let c = boxStartCol; c < boxStartCol + 3; c++) {
        related.add(`${r},${c}`)
      }
    }
    
    return related
  }

  // Initialize store
  function initialize() {
    // Try to load saved game on initialization
    if (!loadGame()) {
      // No saved game, start with empty state and reset history/notes
      grid.value = Array(9).fill(null).map(() => Array(9).fill(0))
      givensMask.value = Array(9).fill(null).map(() => Array(9).fill(false))
      solution.value = Array(9).fill(null).map(() => Array(9).fill(0))
      history.value = []
      notes.value = Array(9).fill(null).map(() => Array(9).fill(null).map(() => new Set()))
    }
  }

  // Cleanup on store destruction
  function cleanup() {
    stopTimer()
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }

  return {
    // State
    grid: readonly(grid),
    givensMask: readonly(givensMask),
    solution: readonly(solution),
    difficulty: readonly(difficulty),
    startTime: readonly(startTime),
    elapsedTime: readonly(elapsedTime),
    isComplete: readonly(isComplete),
    activeCell: readonly(activeCell),
    isTimerRunning: readonly(isTimerRunning),
    conflicts: readonly(conflicts),
    history: readonly(history),
    notes: readonly(notes),
    
    // Computed
    formattedTime,
    hasConflicts,
    gameState,
    
    // Actions
    newGame,
    resetGame,
    setActiveCell,
    setCellValue,
    clearCell,
    toggleNote, // New action for notes
    updateConflicts,
    checkCompletion,
    solveGame,
    validateGrid,
    startTimer,
    stopTimer,
    pauseTimer,
    resumeTimer,
    saveGame,
    loadGame,
    clearSavedGame,
    hasSavedGame,
    getCellState,
    getRelatedCells,
    initialize,
    cleanup
  }
})