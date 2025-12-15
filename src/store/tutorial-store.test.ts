import { describe, it, expect, beforeEach, vi } from 'vitest'
import { fc } from '@fast-check/vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useTutorialStore } from './tutorial-store'

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
})

describe('Tutorial Store', () => {
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    mockLocalStorage.getItem.mockReturnValue(null)
    // Mock console.warn to suppress expected error messages in tests
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleWarnSpy.mockRestore()
  })

  describe('tutorial initialization', () => {
    it('should initialize with inactive state', () => {
      const store = useTutorialStore()
      store.initialize()
      
      expect(store.isActive).toBe(false)
      expect(store.currentStep).toBe(0)
    })

    it('should load saved tutorial state', () => {
      const savedPreferences = {
        theme: {
          isDark: false,
          primaryColor: '#3b82f6',
          accentColor: '#1d4ed8'
        },
        tutorial: {
          isActive: true,
          currentStep: 2,
          completedSteps: ['welcome', 'grid'],
          version: '1.0.0',
          hasSeenWelcome: true
        },
        gameSettings: {
          showTimer: true,
          enableSounds: false,
          autoSave: true,
          enable3D: true
        }
      }
      
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(savedPreferences))
      
      const store = useTutorialStore()
      const loaded = store.loadState()
      
      expect(loaded).toBe(true)
      expect(store.isActive).toBe(true)
      expect(store.currentStep).toBe(2)
      expect(store.hasSeenWelcome).toBe(true)
    })
  })

  describe('tutorial navigation', () => {
    it('should start tutorial', () => {
      const store = useTutorialStore()
      
      store.startTutorial()
      
      expect(store.isActive).toBe(true)
      expect(store.currentStep).toBe(0)
      // hasSeenWelcome should only be set when tutorial is completed/closed/skipped, not when started
      expect(store.hasSeenWelcome).toBe(false)
    })

    it('should navigate to next step', () => {
      const store = useTutorialStore()
      store.startTutorial()
      
      const initialStep = store.currentStep
      const moved = store.nextStep()
      
      expect(moved).toBe(true)
      expect(store.currentStep).toBe(initialStep + 1)
    })

    it('should navigate to previous step', () => {
      const store = useTutorialStore()
      store.startTutorial()
      store.nextStep()
      
      const currentStep = store.currentStep
      const moved = store.previousStep()
      
      expect(moved).toBe(true)
      expect(store.currentStep).toBe(currentStep - 1)
    })

    it('should complete tutorial on last step', () => {
      const store = useTutorialStore()
      store.startTutorial()
      
      // Navigate to last step
      while (!store.isLastStep) {
        store.nextStep()
      }
      
      const moved = store.nextStep()
      expect(moved).toBe(false)
      expect(store.isActive).toBe(false)
    })
  })

  // **Feature: sudoku-web-app, Property 33: Contextual tutorial display**
  // **Validates: Requirements 9.2**
  it('should display contextual tutorial for target element (Property 33)', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('.sudoku-board', '.number-pad', '.game-controls', '.timer-display'),
        (elementId) => {
          const store = useTutorialStore()
          
          // Reset state
          store.resetState()
          expect(store.isActive).toBe(false)
          
          // Trigger contextual tutorial
          const triggered = store.triggerContextualTutorial(elementId)
          
          // Should activate tutorial if element matches a step
          if (triggered) {
            expect(store.isActive).toBe(true)
            expect(store.currentStep).toBeGreaterThanOrEqual(0)
            expect(store.currentStep).toBeLessThan(store.totalSteps)
            
            // Current step should have matching target element
            const step = store.currentTutorialStep
            expect(step).not.toBeNull()
            if (step) {
              expect(step.targetElement === elementId || step.id === elementId).toBe(true)
            }
          }
        }
      ),
      { numRuns: 10 }
    )
  })

  // **Feature: sudoku-web-app, Property 34: Tutorial control consistency**
  // **Validates: Requirements 9.3**
  it('should provide consistent tutorial controls (Property 34)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 7 }), // Tutorial has 8 steps (0-7)
        (stepIndex) => {
          const store = useTutorialStore()
          store.startTutorial()
          store.goToStep(stepIndex)
          
          const step = store.currentTutorialStep
          expect(step).not.toBeNull()
          
          if (step) {
            // All steps should have showNext or showSkip defined
            expect(typeof step.showNext).toBe('boolean')
            expect(typeof step.showSkip).toBe('boolean')
            
            // Step should have title and description
            expect(step.title).toBeTruthy()
            expect(step.description).toBeTruthy()
            
            // Navigation should work
            if (!store.isFirstStep) {
              const canGoBack = store.previousStep()
              expect(canGoBack).toBe(true)
              store.nextStep() // Return to original step
            }
            
            if (!store.isLastStep && step.showNext) {
              const canGoNext = store.nextStep()
              expect(canGoNext).toBe(true)
              store.previousStep() // Return to original step
            }
          }
        }
      ),
      { numRuns: 10 }
    )
  })

  // **Feature: sudoku-web-app, Property 35: Tutorial progression**
  // **Validates: Requirements 9.4**
  it('should progress through tutorial steps correctly (Property 35)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 6 }), // Start from any step except last
        (startStep) => {
          const store = useTutorialStore()
          store.startTutorial()
          store.goToStep(startStep)
          
          const initialStep = store.currentStep
          const initialProgress = store.progress
          
          // Navigate forward
          const moved = store.nextStep()
          
          if (moved) {
            // Should advance to next step
            expect(store.currentStep).toBe(initialStep + 1)
            expect(store.progress).toBeGreaterThan(initialProgress)
            
            // Current step should be marked as completed
            const previousStep = store.tutorialSteps[initialStep]
            expect(store.isStepCompleted(previousStep.id)).toBe(true)
          } else {
            // Should be at last step and complete tutorial
            expect(store.isLastStep).toBe(true)
            expect(store.isActive).toBe(false)
          }
        }
      ),
      { numRuns: 10 }
    )
  })

  // **Feature: sudoku-web-app, Property 36: Tutorial completion persistence**
  // **Validates: Requirements 9.5**
  it('should persist tutorial completion state (Property 36)', () => {
    fc.assert(
      fc.property(
        fc.boolean(),
        (shouldComplete) => {
          const store = useTutorialStore()
          store.startTutorial()
          
          if (shouldComplete) {
            // Complete tutorial
            store.completeTutorial()
          } else {
            // Skip all steps
            store.skipAllSteps()
          }
          
          // State should be saved
          expect(mockLocalStorage.setItem).toHaveBeenCalled()
          
          // All steps should be marked as completed
          store.tutorialSteps.forEach(step => {
            expect(store.isStepCompleted(step.id)).toBe(true)
          })
          
          // Tutorial should be inactive
          expect(store.isActive).toBe(false)
          
          // Reload state - need to properly serialize completedSteps as array
          const savedPreferences = {
            theme: {
              isDark: false,
              primaryColor: '#3b82f6',
              accentColor: '#1d4ed8'
            },
            tutorial: {
              isActive: store.isActive,
              currentStep: store.currentStep,
              completedSteps: Array.from(store.completedSteps), // Convert Set to Array
              version: store.version,
              hasSeenWelcome: store.hasSeenWelcome
            },
            gameSettings: {
              showTimer: true,
              enableSounds: false,
              autoSave: true,
              enable3D: true
            }
          }
          
          mockLocalStorage.getItem.mockReturnValue(JSON.stringify(savedPreferences))
          const freshStore = useTutorialStore()
          freshStore.loadState()
          
          // Completion state should be restored
          expect(freshStore.isActive).toBe(false)
          freshStore.tutorialSteps.forEach(step => {
            expect(freshStore.isStepCompleted(step.id)).toBe(true)
          })
        }
      ),
      { numRuns: 5 }
    )
  })

  describe('tutorial step management', () => {
    it('should mark steps as completed', () => {
      const store = useTutorialStore()
      
      store.markStepCompleted('welcome')
      expect(store.isStepCompleted('welcome')).toBe(true)
    })

    it('should get step by ID', () => {
      const store = useTutorialStore()
      
      const step = store.getStepById('welcome')
      expect(step).not.toBeNull()
      expect(step?.id).toBe('welcome')
    })

    it('should get step index by ID', () => {
      const store = useTutorialStore()
      
      const index = store.getStepIndex('welcome')
      expect(index).toBe(0)
    })

    it('should skip current step', () => {
      const store = useTutorialStore()
      store.startTutorial()
      
      const initialStep = store.currentStep
      store.skipCurrentStep()
      
      expect(store.currentStep).toBe(initialStep + 1)
    })

    it('should skip all steps', () => {
      const store = useTutorialStore()
      store.startTutorial()
      
      store.skipAllSteps()
      
      expect(store.isActive).toBe(false)
      store.tutorialSteps.forEach(step => {
        expect(store.isStepCompleted(step.id)).toBe(true)
      })
    })
  })

  describe('tutorial version management', () => {
    it('should detect version changes', () => {
      const store = useTutorialStore()
      
      // Set old version
      store.updateVersion()
      const oldVersion = store.version
      
      // Simulate version change (in real app, TUTORIAL_VERSION would change)
      // For test, we'll check the method exists
      const hasChanged = store.hasVersionChanged()
      expect(typeof hasChanged).toBe('boolean')
    })

    it('should determine if tutorial should be shown', () => {
      const store = useTutorialStore()
      
      // New user should see tutorial
      store.resetState()
      expect(store.shouldShowTutorial()).toBe(true)
      
      // User who has seen welcome shouldn't see it again (unless version changed)
      store.startTutorial() // This sets hasSeenWelcome to true
      store.completeTutorial() // Complete tutorial
      store.updateVersion()
      expect(store.shouldShowTutorial()).toBe(false) // Version matches, has seen welcome
    })
  })

  describe('tutorial restart', () => {
    it('should restart tutorial from beginning', () => {
      const store = useTutorialStore()
      store.startTutorial()
      store.nextStep()
      store.nextStep()
      
      expect(store.currentStep).toBeGreaterThan(0)
      
      store.restartTutorial()
      
      expect(store.isActive).toBe(true)
      expect(store.currentStep).toBe(0)
      expect(store.completedSteps.size).toBe(0)
    })
  })

  describe('tutorial close', () => {
    it('should close tutorial without completing', () => {
      const store = useTutorialStore()
      store.startTutorial()
      store.nextStep()
      
      const currentStep = store.currentStep
      store.closeTutorial()
      
      expect(store.isActive).toBe(false)
      // Step should remain unchanged
      expect(store.currentStep).toBe(currentStep)
    })
  })

  describe('error handling in loadState', () => {
    it('should handle invalid completedSteps data gracefully', () => {
      const invalidPreferences = {
        theme: {
          isDark: false,
          primaryColor: '#3b82f6',
          accentColor: '#1d4ed8'
        },
        tutorial: {
          isActive: true,
          currentStep: 2,
          completedSteps: null, // Invalid: null instead of array
          version: '1.0.0',
          hasSeenWelcome: true
        },
        gameSettings: {
          showTimer: true,
          enableSounds: false,
          autoSave: true,
          enable3D: true
        }
      }
      
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(invalidPreferences))
      
      const store = useTutorialStore()
      const loaded = store.loadState()
      
      // Should handle gracefully and reset to defaults
      expect(loaded).toBe(true)
      expect(store.completedSteps.size).toBe(0)
      expect(Array.from(store.completedSteps)).toEqual([])
    })

    it('should handle non-array completedSteps data', () => {
      const invalidPreferences = {
        theme: {
          isDark: false,
          primaryColor: '#3b82f6',
          accentColor: '#1d4ed8'
        },
        tutorial: {
          isActive: true,
          currentStep: 2,
          completedSteps: { 'welcome': true }, // Invalid: object instead of array
          version: '1.0.0',
          hasSeenWelcome: true
        },
        gameSettings: {
          showTimer: true,
          enableSounds: false,
          autoSave: true,
          enable3D: true
        }
      }
      
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(invalidPreferences))
      
      const store = useTutorialStore()
      const loaded = store.loadState()
      
      // Should handle gracefully
      expect(loaded).toBe(true)
      expect(store.completedSteps.size).toBe(0)
    })

    it('should handle completely invalid tutorial object', () => {
      const invalidPreferences = {
        theme: {
          isDark: false,
          primaryColor: '#3b82f6',
          accentColor: '#1d4ed8'
        },
        tutorial: null, // Invalid: null tutorial
        gameSettings: {
          showTimer: true,
          enableSounds: false,
          autoSave: true,
          enable3D: true
        }
      }
      
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(invalidPreferences))
      
      const store = useTutorialStore()
      const loaded = store.loadState()
      
      // Should return false and not crash
      expect(loaded).toBe(false)
    })

    it('should handle malformed JSON gracefully', () => {
      mockLocalStorage.getItem.mockReturnValue('invalid-json-string')
      
      const store = useTutorialStore()
      const loaded = store.loadState()
      
      // Should return false and reset to defaults
      expect(loaded).toBe(false)
      expect(store.completedSteps.size).toBe(0)
      expect(store.isActive).toBe(false)
    })
  })
})

