<template>
  <div class="top-bar">
    <!-- Left section: Title and difficulty -->
    <div class="left-section">
      <h1 class="game-title">Sudoku</h1>
      <div class="difficulty-badge">
        <span class="difficulty-label">{{ capitalizedDifficulty }}</span>
      </div>
    </div>
    
    <!-- Center section: Timer -->
    <div class="center-section">
      <div class="timer-display" :class="{ 'timer-complete': isComplete }">
        <svg class="timer-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="timer-text">{{ formattedTime }}</span>
        <button
          v-if="!isComplete"
          :class="pauseButtonClasses"
          @click="toggleTimer"
          :title="isTimerRunning ? 'Pause timer' : 'Resume timer'"
        >
          <svg v-if="isTimerRunning" class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
          </svg>
          <svg v-else class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z"/>
          </svg>
        </button>
      </div>
    </div>
    
    <!-- Right section: Game controls -->
    <div class="right-section">
      <div class="game-controls">
        <!-- Difficulty selector -->
        <div class="difficulty-selector">
          <label for="difficulty" class="sr-only">Difficulty</label>
          <select
            id="difficulty"
            :value="difficulty"
            @change="handleDifficultyChange"
            class="difficulty-select"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
        
        <!-- Action buttons -->
        <button
          :class="actionButtonClasses('new')"
          @click="newGame"
          title="Start a new game"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M12 4v16m8-8H4" />
          </svg>
          New
        </button>
        
        <button
          :class="actionButtonClasses('reset')"
          @click="resetGame"
          :disabled="!hasProgress"
          title="Reset to initial state"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0V9a8 8 0 1115.356 2M15 15v5h5" />
          </svg>
          Reset
        </button>
        
        <button
          :class="actionButtonClasses('check')"
          @click="checkSolution"
          :disabled="!hasProgress || isComplete"
          title="Check current solution"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Check
        </button>
        
        <button
          :class="actionButtonClasses('solve')"
          @click="solveGame"
          :disabled="isComplete"
          title="Show solution"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Solve
        </button>
        
        <button
          :class="actionButtonClasses('help')"
          @click="showHelp"
          title="Show tutorial"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Help
        </button>
      </div>
    </div>
    
    <!-- Theme toggle -->
    <div class="theme-section">
      <button
        :class="themeButtonClasses"
        @click="toggleTheme"
        title="Toggle dark/light theme"
      >
        <svg v-if="isDark" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
        <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Difficulty } from '@/core/types'

interface Props {
  difficulty: Difficulty
  elapsedTime: number
  isComplete: boolean
  isTimerRunning: boolean
  hasProgress: boolean
  isDark: boolean
}

interface Emits {
  (e: 'new-game', difficulty: Difficulty): void
  (e: 'reset-game'): void
  (e: 'check-solution'): void
  (e: 'solve-game'): void
  (e: 'toggle-timer'): void
  (e: 'toggle-theme'): void
  (e: 'show-help'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const formattedTime = computed(() => {
  const totalSeconds = props.elapsedTime
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
})

const capitalizedDifficulty = computed(() => {
  return props.difficulty.charAt(0).toUpperCase() + props.difficulty.slice(1)
})

const pauseButtonClasses = computed(() => [
  'ml-2 p-1 rounded text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200',
  'transition-colors duration-200',
  'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50'
])

const themeButtonClasses = computed(() => [
  'p-2 rounded-lg transition-colors duration-200',
  'text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200',
  'hover:bg-gray-100 dark:hover:bg-gray-700',
  'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50'
])

function actionButtonClasses(type: string) {
  const baseClasses = [
    'flex items-center gap-1 px-3 py-2 rounded-lg font-medium text-sm',
    'transition-all duration-200',
    'focus:outline-none focus:ring-2 focus:ring-opacity-50',
    'disabled:opacity-50 disabled:cursor-not-allowed'
  ]
  
  switch (type) {
    case 'new':
      return [
        ...baseClasses,
        'bg-green-500 text-white hover:bg-green-600 active:bg-green-700',
        'focus:ring-green-500'
      ]
    case 'reset':
      return [
        ...baseClasses,
        'bg-yellow-500 text-white hover:bg-yellow-600 active:bg-yellow-700',
        'focus:ring-yellow-500'
      ]
    case 'check':
      return [
        ...baseClasses,
        'bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700',
        'focus:ring-blue-500'
      ]
    case 'solve':
      return [
        ...baseClasses,
        'bg-purple-500 text-white hover:bg-purple-600 active:bg-purple-700',
        'focus:ring-purple-500'
      ]
    case 'help':
      return [
        ...baseClasses,
        'bg-gray-500 text-white hover:bg-gray-600 active:bg-gray-700',
        'focus:ring-gray-500'
      ]
    default:
      return baseClasses
  }
}

function handleDifficultyChange(event: Event) {
  const target = event.target as HTMLSelectElement
  const difficulty = target.value as Difficulty
  emit('new-game', difficulty)
}

function newGame() {
  emit('new-game', props.difficulty)
}

function resetGame() {
  emit('reset-game')
}

function checkSolution() {
  emit('check-solution')
}

function solveGame() {
  emit('solve-game')
}

function toggleTimer() {
  emit('toggle-timer')
}

function toggleTheme() {
  emit('toggle-theme')
}

function showHelp() {
  emit('show-help')
}
</script>

<style scoped>
.top-bar {
  @apply flex items-center justify-between gap-4 p-4 
         bg-white dark:bg-gray-800 shadow-lg rounded-lg mb-6;
}

.left-section {
  @apply flex items-center gap-3;
}

.game-title {
  @apply text-2xl font-bold text-gray-800 dark:text-white;
}

.difficulty-badge {
  @apply px-3 py-1 rounded-full text-sm font-medium;
  @apply bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200;
}

.center-section {
  @apply flex-1 flex justify-center;
}

.timer-display {
  @apply flex items-center gap-2 px-4 py-2 rounded-lg
         bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white;
}

.timer-display.timer-complete {
  @apply bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200;
}

.timer-icon {
  @apply w-5 h-5;
}

.timer-text {
  @apply font-mono text-lg font-semibold;
}

.right-section {
  @apply flex items-center gap-3;
}

.game-controls {
  @apply flex items-center gap-2;
}

.difficulty-selector {
  @apply mr-2;
}

.difficulty-select {
  @apply px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600
         bg-white dark:bg-gray-700 text-gray-800 dark:text-white
         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50;
}

.theme-section {
  @apply ml-2;
}

/* Mobile responsive */
@media (max-width: 1024px) {
  .top-bar {
    @apply flex-wrap gap-3 p-3;
  }
  
  .left-section {
    @apply order-1 flex-shrink-0;
  }
  
  .theme-section {
    @apply order-2 ml-auto;
  }
  
  .center-section {
    @apply order-3 w-full justify-center;
  }
  
  .right-section {
    @apply order-4 w-full justify-center;
  }
  
  .game-controls {
    @apply flex-wrap justify-center gap-1;
  }
  
  .game-controls button {
    @apply px-2 py-1.5 text-xs;
  }
}

@media (max-width: 640px) {
  .game-title {
    @apply text-xl;
  }
  
  .timer-text {
    @apply text-base;
  }
  
  .difficulty-select {
    @apply px-2 py-1 text-sm;
  }
}
</style>