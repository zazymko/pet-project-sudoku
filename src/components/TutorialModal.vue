<template>
  <Teleport to="body">
    <div v-if="tutorialStore.isActive" class="tutorial-overlay">
      <!-- Backdrop -->
      <div class="tutorial-backdrop" @click="handleBackdropClick" />
      
      <!-- Tutorial Modal -->
      <div 
        :class="modalClasses"
        :style="modalPosition"
      >
        <!-- Header -->
        <div class="tutorial-header">
          <div class="tutorial-progress">
            <span class="step-counter">
              {{ tutorialStore.currentStep + 1 }} / {{ tutorialStore.totalSteps }}
            </span>
            <div class="progress-bar">
              <div 
                class="progress-fill" 
                :style="{ width: `${tutorialStore.progress}%` }"
              />
            </div>
          </div>
          
          <button
            class="close-button"
            @click="closeTutorial"
            title="Close tutorial"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <!-- Content -->
        <div class="tutorial-content">
          <h3 class="tutorial-title">
            {{ currentStep?.title }}
          </h3>
          <p class="tutorial-description">
            {{ currentStep?.description }}
          </p>
        </div>
        
        <!-- Footer -->
        <div class="tutorial-footer">
          <div class="tutorial-actions">
            <!-- Skip button -->
            <button
              v-if="currentStep?.showSkip"
              class="skip-button"
              @click="skipTutorial"
            >
              Skip Tutorial
            </button>
            
            <!-- Navigation buttons -->
            <div class="nav-buttons">
              <button
                v-if="!tutorialStore.isFirstStep"
                class="nav-button prev-button"
                @click="previousStep"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                </svg>
                Previous
              </button>
              
              <button
                v-if="currentStep?.showNext"
                class="nav-button next-button"
                @click="nextStep"
              >
                {{ tutorialStore.isLastStep ? 'Finish' : 'Next' }}
                <svg v-if="!tutorialStore.isLastStep" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
              </button>
              
              <button
                v-if="!currentStep?.showNext"
                class="nav-button finish-button"
                @click="completeTutorial"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                Got it!
              </button>
            </div>
          </div>
        </div>
        
        <!-- Arrow pointer -->
        <div v-if="showArrow" :class="arrowClasses" />
      </div>
      
      <!-- Highlight overlay for target element -->
      <div v-if="targetElement" class="highlight-overlay">
        <div class="highlight-cutout" :style="highlightStyle" />
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useTutorialStore } from '@/store/tutorial-store'

const tutorialStore = useTutorialStore()

// Local state
const targetElement = ref<HTMLElement | null>(null)
const modalPosition = ref<Record<string, string>>({})

// Computed
const currentStep = computed(() => tutorialStore.currentTutorialStep)

const modalClasses = computed(() => [
  'tutorial-modal',
  `position-${currentStep.value?.position || 'bottom'}`,
  {
    'has-target': !!targetElement.value
  }
])

const arrowClasses = computed(() => [
  'tutorial-arrow',
  `arrow-${currentStep.value?.position || 'bottom'}`
])

const showArrow = computed(() => !!targetElement.value && !!currentStep.value?.position)

const highlightStyle = computed(() => {
  if (!targetElement.value) return {}
  
  const rect = targetElement.value.getBoundingClientRect()
  const padding = 8
  
  return {
    top: `${rect.top - padding}px`,
    left: `${rect.left - padding}px`,
    width: `${rect.width + padding * 2}px`,
    height: `${rect.height + padding * 2}px`
  }
})

// Methods
function updatePosition() {
  if (!currentStep.value?.targetElement) {
    // Center modal if no target
    modalPosition.value = {
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)'
    }
    targetElement.value = null
    return
  }
  
  // Find target element
  const element = document.querySelector(currentStep.value.targetElement) as HTMLElement
  if (!element) {
    modalPosition.value = {
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)'
    }
    targetElement.value = null
    return
  }
  
  targetElement.value = element
  const rect = element.getBoundingClientRect()
  const modalWidth = 320
  const modalHeight = 200
  const offset = 16
  
  let top = 0
  let left = 0
  let transform = ''
  
  switch (currentStep.value.position) {
    case 'top':
      top = rect.top - modalHeight - offset
      left = rect.left + rect.width / 2
      transform = 'translateX(-50%)'
      break
    case 'bottom':
      top = rect.bottom + offset
      left = rect.left + rect.width / 2
      transform = 'translateX(-50%)'
      break
    case 'left':
      top = rect.top + rect.height / 2
      left = rect.left - modalWidth - offset
      transform = 'translateY(-50%)'
      break
    case 'right':
      top = rect.top + rect.height / 2
      left = rect.right + offset
      transform = 'translateY(-50%)'
      break
    default:
      top = window.innerHeight / 2
      left = window.innerWidth / 2
      transform = 'translate(-50%, -50%)'
  }
  
  // Ensure modal stays within viewport
  const maxTop = window.innerHeight - modalHeight - 16
  const maxLeft = window.innerWidth - modalWidth - 16
  
  top = Math.max(16, Math.min(top, maxTop))
  left = Math.max(16, Math.min(left, maxLeft))
  
  modalPosition.value = {
    position: 'fixed',
    top: `${top}px`,
    left: `${left}px`,
    transform
  }
}

function nextStep() {
  tutorialStore.nextStep()
}

function previousStep() {
  tutorialStore.previousStep()
}

function skipTutorial() {
  tutorialStore.skipAllSteps()
}

function closeTutorial() {
  tutorialStore.closeTutorial()
}

function completeTutorial() {
  tutorialStore.completeTutorial()
}

function handleBackdropClick() {
  // Don't close on backdrop click to prevent accidental dismissal
}

// Watch for step changes and update position
watch(
  () => tutorialStore.currentStep,
  () => {
    setTimeout(updatePosition, 100) // Small delay to ensure DOM updates
  },
  { immediate: true }
)

// Handle window resize
function handleResize() {
  updatePosition()
}

onMounted(() => {
  updatePosition()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.tutorial-overlay {
  @apply fixed inset-0 z-50 pointer-events-none;
}

.tutorial-backdrop {
  @apply absolute inset-0 bg-black bg-opacity-30 pointer-events-auto;
}

.tutorial-modal {
  @apply bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700
         max-w-sm w-full pointer-events-auto z-10 relative;
}

.tutorial-header {
  @apply flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700;
}

.tutorial-progress {
  @apply flex-1 mr-4;
}

.step-counter {
  @apply text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 block;
}

.progress-bar {
  @apply w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden;
}

.progress-fill {
  @apply h-full bg-blue-500 transition-all duration-300 ease-out;
}

.close-button {
  @apply p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200
         transition-colors duration-200 rounded
         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50;
}

.tutorial-content {
  @apply p-4;
}

.tutorial-title {
  @apply text-lg font-semibold text-gray-800 dark:text-white mb-2;
}

.tutorial-description {
  @apply text-gray-600 dark:text-gray-300 leading-relaxed;
}

.tutorial-footer {
  @apply p-4 border-t border-gray-200 dark:border-gray-700;
}

.tutorial-actions {
  @apply flex items-center justify-between;
}

.skip-button {
  @apply text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200
         transition-colors duration-200 underline
         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 rounded;
}

.nav-buttons {
  @apply flex items-center gap-2;
}

.nav-button {
  @apply flex items-center gap-1 px-3 py-2 rounded-lg font-medium text-sm
         transition-all duration-200
         focus:outline-none focus:ring-2 focus:ring-opacity-50;
}

.prev-button {
  @apply bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300
         hover:bg-gray-200 dark:hover:bg-gray-600
         focus:ring-gray-500;
}

.next-button, .finish-button {
  @apply bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700
         focus:ring-blue-500;
}

/* Arrow styles */
.tutorial-arrow {
  @apply absolute w-0 h-0 pointer-events-none;
  border: 8px solid transparent;
}

.arrow-top {
  @apply -bottom-4 left-1/2 transform -translate-x-1/2;
  border-top-color: theme('colors.white');
}

.dark .arrow-top {
  border-top-color: theme('colors.gray.800');
}

.arrow-bottom {
  @apply -top-4 left-1/2 transform -translate-x-1/2;
  border-bottom-color: theme('colors.white');
}

.dark .arrow-bottom {
  border-bottom-color: theme('colors.gray.800');
}

.arrow-left {
  @apply -right-4 top-1/2 transform -translate-y-1/2;
  border-left-color: theme('colors.white');
}

.dark .arrow-left {
  border-left-color: theme('colors.gray.800');
}

.arrow-right {
  @apply -left-4 top-1/2 transform -translate-y-1/2;
  border-right-color: theme('colors.white');
}

.dark .arrow-right {
  border-right-color: theme('colors.gray.800');
}

/* Highlight overlay */
.highlight-overlay {
  @apply absolute inset-0 pointer-events-none;
  background: rgba(0, 0, 0, 0.4);
}

.highlight-cutout {
  @apply absolute bg-transparent border-2 border-blue-400 rounded-lg shadow-lg;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.4);
}

/* Animations */
.tutorial-modal {
  animation: tutorialFadeIn 0.3s ease-out;
}

@keyframes tutorialFadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* Mobile responsive */
@media (max-width: 640px) {
  .tutorial-modal {
    @apply max-w-xs mx-4;
  }
  
  .tutorial-header {
    @apply p-3;
  }
  
  .tutorial-content {
    @apply p-3;
  }
  
  .tutorial-footer {
    @apply p-3;
  }
  
  .tutorial-title {
    @apply text-base;
  }
  
  .tutorial-description {
    @apply text-sm;
  }
  
  .nav-button {
    @apply px-2 py-1.5 text-xs;
  }
}
</style>