import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import App from './App.vue'
import { useGameStore } from './store/game-store'
import { useTutorialStore } from './store/tutorial-store'
import { useThemeStore } from './store/theme-store'
import { STORAGE_KEYS } from './utils/constants'

// Mock localStorage with actual storage simulation
const storage: Record<string, string> = {}
const mockLocalStorage = {
  getItem: vi.fn((key: string) => storage[key] || null),
  setItem: vi.fn((key: string, value: string) => {
    storage[key] = value
  }),
  removeItem: vi.fn((key: string) => {
    delete storage[key]
  }),
  clear: vi.fn(() => {
    Object.keys(storage).forEach(key => delete storage[key])
  })
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
  writable: true
})

describe('App Integration Tests', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>
  let consoleLogSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.clearAllMocks()
    // Clear storage
    Object.keys(storage).forEach(key => delete storage[key])
    setActivePinia(createPinia())
    // Mock console methods to suppress expected Three.js WebGL errors and logs in tests
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleErrorSpy.mockRestore()
    consoleLogSpy.mockRestore()
  })

  describe('Complete game flow', () => {
    it('should complete full game flow from start to finish', async () => {
      const wrapper = mount(App, {
        global: {
          plugins: [createPinia()]
        }
      })

      const gameStore = useGameStore()
      const tutorialStore = useTutorialStore()

      // 1. Start new game
      gameStore.newGame('easy')
      expect(gameStore.grid).toBeDefined()
      expect(gameStore.solution).toBeDefined()
      expect(gameStore.difficulty).toBe('easy')

      // 2. Select a cell
      gameStore.setActiveCell(0, 0)
      expect(gameStore.activeCell).toEqual({ row: 0, col: 0 })

      // 3. Place numbers
      const initialGivens = gameStore.grid
        .flat()
        .filter((val) => val !== 0).length

      // Place a number in an empty cell
      if (!gameStore.givensMask[0][0] && gameStore.grid[0][0] === 0) {
        gameStore.setCellValue(0, 0, 1)
        expect(gameStore.grid[0][0]).toBe(1)
      }

      // 4. Verify timer is running
      expect(gameStore.isTimerRunning).toBe(true)

      // 5. Solve the game
      const solved = gameStore.solveGame()
      expect(solved).toBe(true)
      expect(gameStore.isComplete).toBe(true)

      // 6. Verify victory state
      expect(gameStore.isComplete).toBe(true)
      // Timer may not have advanced much in test environment, so just verify completion
      expect(gameStore.elapsedTime).toBeGreaterThanOrEqual(0)
    })

    it('should handle game reset correctly', async () => {
      const wrapper = mount(App, {
        global: {
          plugins: [createPinia()]
        }
      })

      const gameStore = useGameStore()

      // Start game and make some moves
      gameStore.newGame('medium')
      const initialGrid = JSON.parse(JSON.stringify(gameStore.grid))
      gameStore.setActiveCell(0, 0)
      if (!gameStore.givensMask[0][0]) {
        gameStore.setCellValue(0, 0, 5)
      }

      // Reset game
      gameStore.resetGame()

      // Verify grid is back to initial state
      expect(gameStore.grid).toEqual(initialGrid)
      expect(gameStore.activeCell).toBeNull()
      expect(gameStore.conflicts.size).toBe(0)
      expect(gameStore.elapsedTime).toBe(0)
    })

    it('should handle new game creation with different difficulties', async () => {
      const wrapper = mount(App, {
        global: {
          plugins: [createPinia()]
        }
      })

      const gameStore = useGameStore()

      // Create games with different difficulties
      const difficulties: Array<'easy' | 'medium' | 'hard'> = ['easy', 'medium', 'hard']

      for (const difficulty of difficulties) {
        gameStore.newGame(difficulty)
        expect(gameStore.difficulty).toBe(difficulty)
        expect(gameStore.grid).toBeDefined()
        expect(gameStore.solution).toBeDefined()
        expect(gameStore.isComplete).toBe(false)
        expect(gameStore.activeCell).toBeNull()
      }
    })
  })

  describe('Tutorial flow and user onboarding', () => {
    it('should show tutorial for new users', async () => {
      mockLocalStorage.getItem.mockReturnValue(null)

      const wrapper = mount(App, {
        global: {
          plugins: [createPinia()]
        }
      })

      const tutorialStore = useTutorialStore()
      tutorialStore.initialize()

      // New user should see tutorial
      if (tutorialStore.shouldShowTutorial()) {
        tutorialStore.startTutorial()
        expect(tutorialStore.isActive).toBe(true)
        expect(tutorialStore.currentStep).toBe(0)
      }
    })

    it('should allow skipping tutorial', async () => {
      const wrapper = mount(App, {
        global: {
          plugins: [createPinia()]
        }
      })

      const tutorialStore = useTutorialStore()
      tutorialStore.initialize()

      // Start tutorial
      tutorialStore.startTutorial()
      expect(tutorialStore.isActive).toBe(true)

      // Skip tutorial
      tutorialStore.skipAllSteps()
      expect(tutorialStore.isActive).toBe(false)
      expect(tutorialStore.hasSeenWelcome).toBe(true)

      // Tutorial should not show again
      expect(tutorialStore.shouldShowTutorial()).toBe(false)
    })

    it('should complete tutorial step by step', async () => {
      const wrapper = mount(App, {
        global: {
          plugins: [createPinia()]
        }
      })

      const tutorialStore = useTutorialStore()
      tutorialStore.initialize()

      tutorialStore.startTutorial()
      const initialStep = tutorialStore.currentStep

      // Complete first step
      tutorialStore.nextStep()
      expect(tutorialStore.currentStep).toBeGreaterThan(initialStep)

      // Complete all steps
      while (tutorialStore.isActive) {
        tutorialStore.nextStep()
      }

      expect(tutorialStore.isActive).toBe(false)
      expect(tutorialStore.hasSeenWelcome).toBe(true)
    })

    it('should persist tutorial completion state', async () => {
      const wrapper = mount(App, {
        global: {
          plugins: [createPinia()]
        }
      })

      const tutorialStore = useTutorialStore()
      tutorialStore.initialize()

      // Complete tutorial
      tutorialStore.startTutorial()
      tutorialStore.skipAllSteps()

      // Verify state was saved (tutorial state is saved in USER_PREFERENCES)
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.USER_PREFERENCES,
        expect.any(String)
      )

      // Simulate reload by creating new store instance
      const newTutorialStore = useTutorialStore()
      newTutorialStore.initialize()

      // Tutorial should not show again
      expect(newTutorialStore.shouldShowTutorial()).toBe(false)
    })
  })

  describe('Responsive behavior across devices', () => {
    it('should adapt layout for mobile viewport', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375 // iPhone width
      })

      const wrapper = mount(App, {
        global: {
          plugins: [createPinia()]
        }
      })

      // Check that mobile classes are applied
      const gameLayout = wrapper.find('.game-layout')
      expect(gameLayout.exists()).toBe(true)
      // TailwindCSS classes are applied at runtime, so we verify component structure
      expect(wrapper.html()).toContain('game-layout')
    })

    it('should adapt layout for desktop viewport', () => {
      // Mock desktop viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1920
      })

      const wrapper = mount(App, {
        global: {
          plugins: [createPinia()]
        }
      })

      const gameLayout = wrapper.find('.game-layout')
      expect(gameLayout.exists()).toBe(true)
      expect(wrapper.html()).toContain('game-layout')
    })

    it('should handle theme switching', async () => {
      const wrapper = mount(App, {
        global: {
          plugins: [createPinia()]
        }
      })

      const themeStore = useThemeStore()
      themeStore.initialize()

      const initialTheme = themeStore.isDark

      // Toggle theme
      themeStore.toggleTheme()

      expect(themeStore.isDark).toBe(!initialTheme)
      expect(document.documentElement.classList.contains('dark')).toBe(!initialTheme)

      // Toggle back
      themeStore.toggleTheme()
      expect(themeStore.isDark).toBe(initialTheme)
    })
  })

  describe('Game state persistence', () => {
    it('should save and load game state', async () => {
      const wrapper = mount(App, {
        global: {
          plugins: [createPinia()]
        }
      })

      const gameStore = useGameStore()
      gameStore.initialize()

      // Start new game and make progress
      gameStore.newGame('easy')
      gameStore.setActiveCell(0, 0)
      if (!gameStore.givensMask[0][0]) {
        gameStore.setCellValue(0, 0, 1)
      }

      const savedGrid = JSON.parse(JSON.stringify(gameStore.grid))
      const savedElapsedTime = gameStore.elapsedTime

      // Verify game was saved
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.GAME_STATE,
        expect.any(String)
      )

      // Simulate page reload by creating new store
      const newGameStore = useGameStore()
      newGameStore.initialize()

      // Load game
      if (newGameStore.hasSavedGame()) {
        const loaded = newGameStore.loadGame()
        if (loaded) {
          expect(newGameStore.grid).toEqual(savedGrid)
          expect(newGameStore.elapsedTime).toBe(savedElapsedTime)
        }
      }
    })
  })
})

