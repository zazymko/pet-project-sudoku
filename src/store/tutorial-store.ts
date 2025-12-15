import { defineStore } from 'pinia'
import { ref, computed, readonly } from 'vue'
import type { TutorialState, TutorialStep, UserPreferences } from '@/core/types'
import { getStorageItem, setStorageItem } from '@/utils/localStorage'
import { STORAGE_KEYS, TUTORIAL_VERSION } from '@/utils/constants'

// Tutorial steps configuration
const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Sudoku!',
    description: 'This is a modern Sudoku game with helpful features. Let\'s take a quick tour!',
    position: 'bottom',
    showNext: true,
    showSkip: true
  },
  {
    id: 'grid',
    title: 'The Game Grid',
    description: 'This is the 9×9 Sudoku grid. Click on any empty cell to select it.',
    targetElement: '.sudoku-board',
    position: 'right',
    showNext: true,
    showSkip: true
  },
  {
    id: 'number-pad',
    title: 'Number Input',
    description: 'Use these buttons to enter numbers, or use your keyboard (1-9). Click Erase to clear a cell.',
    targetElement: '.number-pad',
    position: 'top',
    showNext: true,
    showSkip: true
  },
  {
    id: 'controls',
    title: 'Game Controls',
    description: 'Use these buttons to start a new game, reset, check your solution, or get help.',
    targetElement: '.game-controls',
    position: 'bottom',
    showNext: true,
    showSkip: true
  },
  {
    id: 'timer',
    title: 'Timer & Progress',
    description: 'Track your solving time and see your progress. The timer starts automatically when you begin.',
    targetElement: '.timer-display',
    position: 'left',
    showNext: true,
    showSkip: true
  },
  {
    id: 'highlighting',
    title: 'Smart Highlighting',
    description: 'When you select a cell, related cells (same row, column, and 3×3 box) are highlighted to help you.',
    targetElement: '.sudoku-cell.active',
    position: 'top',
    showNext: true,
    showSkip: true
  },
  {
    id: 'conflicts',
    title: 'Conflict Detection',
    description: 'Invalid moves are highlighted in red. The game helps you spot mistakes in real-time.',
    position: 'bottom',
    showNext: true,
    showSkip: true
  },
  {
    id: 'complete',
    title: 'You\'re Ready!',
    description: 'That\'s all! You can restart this tutorial anytime from the help menu. Good luck solving!',
    position: 'bottom',
    showNext: false,
    showSkip: false
  }
]

export const useTutorialStore = defineStore('tutorial', () => {
  // State
  const isActive = ref<boolean>(false)
  const currentStep = ref<number>(0)
  const completedSteps = ref<Set<string>>(new Set())
  const version = ref<string>(TUTORIAL_VERSION)
  const hasSeenWelcome = ref<boolean>(false)

  // Computed
  const currentTutorialStep = computed<TutorialStep | null>(() => {
    if (currentStep.value >= 0 && currentStep.value < TUTORIAL_STEPS.length) {
      return TUTORIAL_STEPS[currentStep.value]
    }
    return null
  })

  const totalSteps = computed(() => TUTORIAL_STEPS.length)

  const isFirstStep = computed(() => currentStep.value === 0)

  const isLastStep = computed(() => currentStep.value === TUTORIAL_STEPS.length - 1)

  const progress = computed(() => {
    if (totalSteps.value === 0) return 0
    return Math.round((currentStep.value / totalSteps.value) * 100)
  })

  const tutorialState = computed<TutorialState>(() => ({
    isActive: isActive.value,
    currentStep: currentStep.value,
    completedSteps: completedSteps.value,
    version: version.value,
    hasSeenWelcome: hasSeenWelcome.value
  }))

  // Actions
  function startTutorial() {
    isActive.value = true
    currentStep.value = 0
    // Don't set hasSeenWelcome here - it should only be set when tutorial is completed/closed/skipped
    saveState()
  }

  function nextStep() {
    if (currentStep.value < TUTORIAL_STEPS.length - 1) {
      // Mark current step as completed
      const current = TUTORIAL_STEPS[currentStep.value]
      completedSteps.value.add(current.id)
      
      // Move to next step
      currentStep.value++
      saveState()
      
      return true
    } else {
      // Tutorial complete
      completeTutorial()
      return false
    }
  }

  function previousStep() {
    if (currentStep.value > 0) {
      currentStep.value--
      saveState()
      return true
    }
    return false
  }

  function goToStep(stepIndex: number) {
    if (stepIndex >= 0 && stepIndex < TUTORIAL_STEPS.length) {
      currentStep.value = stepIndex
      saveState()
      return true
    }
    return false
  }

  function skipCurrentStep() {
    return nextStep()
  }

  function skipAllSteps() {
    // Mark all steps as completed
    TUTORIAL_STEPS.forEach(step => {
      completedSteps.value.add(step.id)
    })
    
    completeTutorial()
  }

  function completeTutorial() {
    isActive.value = false
    
    // Mark all steps as completed
    TUTORIAL_STEPS.forEach(step => {
      completedSteps.value.add(step.id)
    })
    
    // Mark welcome as seen so tutorial doesn't show again after reload
    hasSeenWelcome.value = true
    
    saveState()
  }

  function restartTutorial() {
    isActive.value = true
    currentStep.value = 0
    completedSteps.value.clear()
    saveState()
  }

  function closeTutorial() {
    isActive.value = false
    // Mark welcome as seen when user closes tutorial
    hasSeenWelcome.value = true
    saveState()
  }

  function shouldShowTutorial(): boolean {
    // Show tutorial if:
    // 1. User hasn't seen welcome yet
    // 2. Version has changed and there are new features
    return !hasSeenWelcome.value || hasVersionChanged()
  }

  function hasVersionChanged(): boolean {
    return version.value !== TUTORIAL_VERSION
  }

  function updateVersion() {
    version.value = TUTORIAL_VERSION
    saveState()
  }

  function markStepCompleted(stepId: string) {
    completedSteps.value.add(stepId)
    saveState()
  }

  function isStepCompleted(stepId: string): boolean {
    return completedSteps.value.has(stepId)
  }

  function getStepById(stepId: string): TutorialStep | null {
    return TUTORIAL_STEPS.find(step => step.id === stepId) || null
  }

  function getStepIndex(stepId: string): number {
    return TUTORIAL_STEPS.findIndex(step => step.id === stepId)
  }

  function saveState() {
    const preferences = getStorageItem<UserPreferences>(STORAGE_KEYS.USER_PREFERENCES) || {
      theme: {
        isDark: true,
        primaryColor: '#3b82f6',
        accentColor: '#1d4ed8'
      },
      tutorial: tutorialState.value,
      gameSettings: {
        showTimer: true,
        enableSounds: false,
        autoSave: true,
        enable3D: true
      }
    }
    
    preferences.tutorial = {
      ...tutorialState.value,
      completedSteps: Array.from(completedSteps.value) // Convert Set to Array for storage
    } as any
    
    setStorageItem(STORAGE_KEYS.USER_PREFERENCES, preferences)
  }

  function loadState(): boolean {
    try {
      const preferences = getStorageItem<UserPreferences>(STORAGE_KEYS.USER_PREFERENCES)
      
      if (preferences?.tutorial) {
        const tutorial = preferences.tutorial
        
        // Validate tutorial object structure
        if (typeof tutorial !== 'object' || tutorial === null) {
          console.warn('Invalid tutorial state structure')
          return false
        }
        
        isActive.value = Boolean(tutorial.isActive ?? false)
        currentStep.value = Number(tutorial.currentStep ?? 0)
        
        // Ensure completedSteps is an array before creating Set
        let stepsArray: string[] = []
        if (tutorial.completedSteps) {
          if (Array.isArray(tutorial.completedSteps)) {
            // Filter out any non-string values
            stepsArray = tutorial.completedSteps.filter((step: unknown): step is string => 
              typeof step === 'string'
            )
          } else if (typeof tutorial.completedSteps === 'object' && tutorial.completedSteps !== null) {
            // Try to convert object/Set-like structure to array
            try {
              stepsArray = Array.from(tutorial.completedSteps as Iterable<string>)
            } catch {
              // If conversion fails, use empty array
              stepsArray = []
            }
          }
        }
        
        completedSteps.value = new Set(stepsArray)
        version.value = String(tutorial.version ?? TUTORIAL_VERSION)
        hasSeenWelcome.value = Boolean(tutorial.hasSeenWelcome ?? false)
        
        return true
      }
      
      return false
    } catch (error) {
      console.warn('Failed to load tutorial state:', error)
      // Reset to default state on error
      completedSteps.value = new Set()
      isActive.value = false
      currentStep.value = 0
      hasSeenWelcome.value = false
      version.value = TUTORIAL_VERSION
      return false
    }
  }

  function resetState() {
    isActive.value = false
    currentStep.value = 0
    completedSteps.value.clear()
    version.value = TUTORIAL_VERSION
    hasSeenWelcome.value = false
    saveState()
  }

  // Trigger tutorial based on user interaction
  function triggerContextualTutorial(elementId: string) {
    if (isActive.value) return false
    
    const step = TUTORIAL_STEPS.find(step => 
      step.targetElement === elementId || step.id === elementId
    )
    
    if (step && !isStepCompleted(step.id)) {
      const stepIndex = getStepIndex(step.id)
      if (stepIndex >= 0) {
        isActive.value = true
        currentStep.value = stepIndex
        saveState()
        return true
      }
    }
    
    return false
  }

  // Initialize tutorial
  function initialize() {
    loadState()
    
    // Check if we should show tutorial for new users or version updates
    if (shouldShowTutorial()) {
      // Don't auto-start, just mark as available
      updateVersion()
    }
  }

  return {
    // State
    isActive: readonly(isActive),
    currentStep: readonly(currentStep),
    completedSteps: readonly(completedSteps),
    version: readonly(version),
    hasSeenWelcome: readonly(hasSeenWelcome),
    
    // Computed
    currentTutorialStep,
    totalSteps,
    isFirstStep,
    isLastStep,
    progress,
    tutorialState,
    
    // Actions
    startTutorial,
    nextStep,
    previousStep,
    goToStep,
    skipCurrentStep,
    skipAllSteps,
    completeTutorial,
    restartTutorial,
    closeTutorial,
    shouldShowTutorial,
    hasVersionChanged,
    updateVersion,
    markStepCompleted,
    isStepCompleted,
    getStepById,
    getStepIndex,
    saveState,
    loadState,
    resetState,
    triggerContextualTutorial,
    initialize,
    
    // Constants
    tutorialSteps: readonly(TUTORIAL_STEPS)
  }
})