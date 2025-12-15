<template>
  <div id="app"
    class="min-h-screen bg-ui-background-light dark:bg-ui-background-dark transition-colors duration-300 relative"
    @keydown="handleGlobalKeydown" tabindex="0">
    <div class="container mx-auto px-4 py-4 max-w-7xl relative z-10">
      <!-- Top Bar -->
      <TopBar :difficulty="gameStore.difficulty" :elapsed-time="gameStore.elapsedTime"
        :is-complete="gameStore.isComplete" :is-timer-running="gameStore.isTimerRunning" :has-progress="hasGameProgress"
        :is-dark="themeStore.isDark" @new-game="handleNewGame" @reset-game="handleResetGame"
        @check-solution="handleCheckSolution" @solve-game="handleSolveGame" @toggle-timer="handleToggleTimer"
        @toggle-theme="themeStore.toggleTheme" @show-help="handleShowHelp" />

      <!-- Main Game Area -->
      <main class="game-layout">
        <!-- Game Board -->
        <div class="board-section">
          <SudokuBoard :grid="gameStore.grid" :givens-mask="gameStore.givensMask" :active-cell="gameStore.activeCell"
            :conflicts="gameStore.conflicts" @cell-click="handleCellClick" @cell-input="handleCellInput" />

          <!-- Game Status -->
          <div v-if="gameStore.isComplete" class="victory-message">
            <div class="victory-content">
              <svg class="victory-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 class="victory-title">Congratulations!</h2>
              <p class="victory-text">
                You solved the puzzle in {{ gameStore.formattedTime }}
              </p>
              <button class="victory-button" @click="handleNewGame(gameStore.difficulty)">
                Play Again
              </button>
            </div>
          </div>
        </div>

        <!-- Control Panel -->
        <div class="control-panel">
          <NumberPad :disabled="gameStore.isComplete" @number-select="handleNumberSelect"
            @erase-click="handleEraseClick" />

          <!-- Game Info -->
          <div class="game-info">
            <div class="info-item">
              <span class="info-label">Difficulty:</span>
              <span class="info-value">{{ capitalizedDifficulty }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Conflicts:</span>
              <span class="info-value" :class="{ 'text-red-500': gameStore.hasConflicts }">
                {{ gameStore.conflicts.size }}
              </span>
            </div>
            <div class="info-item">
              <span class="info-label">Progress:</span>
              <span class="info-value">{{ progressPercentage }}%</span>
            </div>
          </div>

          <!-- Continue Game Option -->
          <div v-if="showContinueOption" class="continue-game">
            <p class="continue-text">You have a saved game</p>
            <div class="continue-buttons">
              <button class="continue-button" @click="handleContinueGame">
                Continue
              </button>
              <button class="new-game-button" @click="handleNewGame(gameStore.difficulty)">
                New Game
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- Three.js Background -->
    <ThreeBackground :is-enabled="true" :is-dark="themeStore.isDark" />

    <!-- Tutorial Modal -->
    <TutorialModal />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useGameStore, useThemeStore, useTutorialStore } from './store'
import SudokuBoard from './components/SudokuBoard.vue'
import NumberPad from './components/NumberPad.vue'
import TopBar from './components/TopBar.vue'
import TutorialModal from './components/TutorialModal.vue'
import ThreeBackground from './components/ThreeBackground.vue'
import type { Difficulty } from './core/types'

// Stores
const gameStore = useGameStore()
const themeStore = useThemeStore()
const tutorialStore = useTutorialStore()

// Local state
const showContinueOption = ref(false)

// Computed properties
const capitalizedDifficulty = computed(() => {
  return gameStore.difficulty.charAt(0).toUpperCase() + gameStore.difficulty.slice(1)
})

const hasGameProgress = computed(() => {
  // Check if grids are initialized and there are any user-filled cells
  if (!gameStore.grid || !gameStore.givensMask || gameStore.grid.length === 0) {
    return false
  }

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (!gameStore.givensMask[row][col] && gameStore.grid[row][col] !== 0) {
        return true
      }
    }
  }
  return false
})

const progressPercentage = computed(() => {
  // Check if grid is initialized
  if (!gameStore.grid || gameStore.grid.length === 0 || !gameStore.givensMask || gameStore.givensMask.length === 0) {
    return 0
  }

  // Count only user-filled cells (excluding givens)
  let userFilledCells = 0
  let totalEmptyCells = 0

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      // Count empty cells (non-givens that need to be filled)
      if (!gameStore.givensMask[row][col]) {
        totalEmptyCells++
        // If cell is filled by user, count it
        if (gameStore.grid[row][col] !== 0) {
          userFilledCells++
        }
      }
    }
  }

  // Calculate percentage based on user-filled cells vs total empty cells
  if (totalEmptyCells === 0) return 100
  return Math.round((userFilledCells / totalEmptyCells) * 100)
})

// Event handlers
function handleNewGame(difficulty: Difficulty) {
  showContinueOption.value = false
  gameStore.newGame(difficulty)
}

function handleResetGame() {
  gameStore.resetGame()
}

function handleCheckSolution() {
  gameStore.validateGrid()
  // Could show a toast notification here
}

function handleSolveGame() {
  gameStore.solveGame()
}

function handleToggleTimer() {
  if (gameStore.isTimerRunning) {
    gameStore.pauseTimer()
  } else {
    gameStore.resumeTimer()
  }
}

function handleCellClick(row: number, col: number) {
  gameStore.setActiveCell(row, col)
}

function handleCellInput(row: number, col: number, value: number) {
  gameStore.setCellValue(row, col, value)
}

function handleNumberSelect(value: number) {
  if (gameStore.activeCell) {
    const { row, col } = gameStore.activeCell
    gameStore.setCellValue(row, col, value)
  }
}

function handleEraseClick() {
  if (gameStore.activeCell) {
    const { row, col } = gameStore.activeCell
    gameStore.clearCell(row, col)
  }
}

function handleContinueGame() {
  showContinueOption.value = false
  // Game should already be loaded from initialize, but ensure it's loaded
  if (gameStore.hasSavedGame()) {
    gameStore.loadGame()
  }
  // Resume timer if needed
  if (!gameStore.isComplete && !gameStore.isTimerRunning) {
    gameStore.resumeTimer()
  }
}

function handleShowHelp() {
  tutorialStore.startTutorial()
}

function handleGlobalKeydown(event: KeyboardEvent) {
  // Handle global keyboard shortcuts
  if (event.ctrlKey || event.metaKey) {
    switch (event.key) {
      case 'n':
        event.preventDefault()
        handleNewGame(gameStore.difficulty)
        break
      case 'r':
        event.preventDefault()
        handleResetGame()
        break
      case 's':
        event.preventDefault()
        handleSolveGame()
        break
    }
    return
  }

  // Handle number input when a cell is active
  if (gameStore.activeCell && !gameStore.isComplete) {
    if (event.key >= '1' && event.key <= '9') {
      const value = parseInt(event.key)
      const { row, col } = gameStore.activeCell
      gameStore.setCellValue(row, col, value)
      event.preventDefault()
    } else if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
      const { row, col } = gameStore.activeCell
      gameStore.clearCell(row, col)
      event.preventDefault()
    } else if (event.key.startsWith('Arrow')) {
      handleArrowNavigation(event.key)
      event.preventDefault()
    }
  }

  // Handle initial cell selection when no cell is active
  if (!gameStore.activeCell && (event.key >= '1' && event.key <= '9')) {
    // Find first empty cell and select it
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (!gameStore.givensMask[row][col] && gameStore.grid[row][col] === 0) {
          gameStore.setActiveCell(row, col)
          const value = parseInt(event.key)
          gameStore.setCellValue(row, col, value)
          event.preventDefault()
          return
        }
      }
    }
  }
}

function handleArrowNavigation(key: string) {
  if (!gameStore.activeCell) return

  const { row, col } = gameStore.activeCell
  let newRow = row
  let newCol = col

  switch (key) {
    case 'ArrowUp':
      newRow = Math.max(0, row - 1)
      break
    case 'ArrowDown':
      newRow = Math.min(8, row + 1)
      break
    case 'ArrowLeft':
      newCol = Math.max(0, col - 1)
      break
    case 'ArrowRight':
      newCol = Math.min(8, col + 1)
      break
  }

  if (newRow !== row || newCol !== col) {
    gameStore.setActiveCell(newRow, newCol)
  }
}

// Lifecycle
onMounted(() => {
  // Initialize stores
  gameStore.initialize()
  tutorialStore.initialize()

  // Try to load saved game first
  if (gameStore.hasSavedGame()) {
    const loaded = gameStore.loadGame()
    if (loaded) {
      // Game loaded successfully
      if (hasGameProgress.value) {
        // Game has progress, show continue option
        showContinueOption.value = true
      }
    } else {
      // Failed to load saved game, start new one
      if (!hasGameProgress.value) {
        gameStore.newGame('easy')
      }
    }
  } else if (!hasGameProgress.value) {
    // No saved game and no progress, start a new game
    gameStore.newGame('easy')
  }

  // Show tutorial for new users
  if (tutorialStore.shouldShowTutorial()) {
    setTimeout(() => {
      tutorialStore.startTutorial()
    }, 1000) // Small delay to let the UI settle
  }

  // Focus the app for keyboard navigation
  const appElement = document.getElementById('app')
  if (appElement) {
    appElement.focus()
  }
})
</script>

<style scoped>
.game-layout {
  @apply flex flex-col lg:flex-row gap-6 items-start justify-center;
}

.board-section {
  @apply flex flex-col items-center gap-4;
}

.control-panel {
  @apply flex flex-col gap-4 w-full lg:w-auto;
}

.victory-message {
  @apply fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50;
}

.victory-content {
  @apply bg-ui-background-light dark:bg-ui-background-dark rounded-lg p-8 text-center shadow-2xl max-w-md mx-4 animate-fade-in;
}

.victory-icon {
  @apply w-16 h-16 mx-auto mb-4 text-success;
}

.victory-title {
  @apply text-2xl font-bold text-ui-text-light dark:text-ui-text-dark mb-2;
}

.victory-text {
  @apply text-ui-text dark:text-ui-text-dark leading-relaxed mb-6;
}

.victory-button {
  @apply px-6 py-3 bg-success text-white rounded-lg font-medium hover:bg-success-dark transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-success focus:ring-opacity-50;
}

.game-info {
  @apply bg-ui-background dark:bg-ui-background-dark rounded-lg p-4 space-y-2 shadow-sm;
}

.info-item {
  @apply flex justify-between items-center;
}

.info-label {
  @apply text-sm font-medium text-ui-text dark:text-ui-text-dark;
}

.info-value {
  @apply text-sm font-semibold text-ui-text-light dark:text-ui-text-dark;
}

.continue-game {
  @apply bg-brand-light/10 dark:bg-brand-dark/20 rounded-lg p-4 text-center shadow-sm;
}

.continue-text {
  @apply text-sm text-brand-dark dark:text-brand-light mb-3;
}

.continue-buttons {
  @apply flex gap-2 justify-center;
}

.continue-button {
  @apply px-4 py-2 bg-brand text-white rounded-lg text-sm font-medium hover:bg-brand-light transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-opacity-50;
}

.new-game-button {
  @apply px-4 py-2 bg-ui-background-light text-ui-text-light rounded-lg text-sm font-medium border border-ui-border dark:border-ui-border-dark hover:bg-ui-background dark:hover:bg-ui-background-dark transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-opacity-50;
}

/* Animations */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: scale(0.9);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

.animate-fade-in {
  animation: fade-in 0.3s ease-out;
}

/* App focus styles */
#app:focus {
  outline: none;
}

/* Mobile responsive */
@media (max-width: 1024px) {
  .game-layout {
    @apply flex-col;
  }

  .control-panel {
    @apply w-full max-w-md mx-auto;
  }
}
</style>