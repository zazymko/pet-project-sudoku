<template>
  <div class="number-pad">
    <h3 class="number-pad-title">Numbers</h3>
    
    <div class="number-grid">
      <button
        v-for="number in numbers"
        :key="number"
        :class="numberButtonClasses(number)"
        :disabled="disabled"
        @click="selectNumber(number)"
      >
        {{ number }}
      </button>
    </div>
    
    <div class="action-buttons">
      <button
        :class="eraseButtonClasses"
        :disabled="disabled"
        @click="eraseCell"
        title="Clear selected cell (Backspace/Delete)"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" />
        </svg>
        Erase
      </button>
    </div>
    
    <div v-if="showHints" class="hints">
      <p class="hint-text">
        Click a number or use keyboard (1-9)
      </p>
      <p class="hint-text">
        Press Backspace/Delete to clear
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  disabled?: boolean
  activeNumber?: number | null
  showHints?: boolean
}

interface Emits {
  (e: 'number-select', value: number): void
  (e: 'erase-click'): void
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  activeNumber: null,
  showHints: true
})

const emit = defineEmits<Emits>()

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9]

const baseButtonClasses = computed(() => [
  'w-12 h-12 rounded-lg font-semibold text-lg',
  'transition-all duration-200',
  'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50',
  'disabled:opacity-50 disabled:cursor-not-allowed'
])

function numberButtonClasses(number: number) {
  const classes = [...baseButtonClasses.value]
  
  if (props.disabled) {
    classes.push('bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500')
  } else if (props.activeNumber === number) {
    classes.push(
      'bg-blue-500 text-white shadow-lg',
      'hover:bg-blue-600 active:bg-blue-700'
    )
  } else {
    classes.push(
      'bg-white dark:bg-gray-800 text-gray-800 dark:text-white',
      'border border-gray-300 dark:border-gray-600',
      'hover:bg-blue-50 dark:hover:bg-blue-900/20',
      'active:bg-blue-100 dark:active:bg-blue-900/40'
    )
  }
  
  return classes
}

const eraseButtonClasses = computed(() => {
  const classes = [
    'flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium',
    'transition-all duration-200',
    'focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50',
    'disabled:opacity-50 disabled:cursor-not-allowed'
  ]
  
  if (props.disabled) {
    classes.push('bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500')
  } else {
    classes.push(
      'bg-red-500 text-white shadow-lg',
      'hover:bg-red-600 active:bg-red-700'
    )
  }
  
  return classes
})

function selectNumber(number: number) {
  if (!props.disabled) {
    emit('number-select', number)
  }
}

function eraseCell() {
  if (!props.disabled) {
    emit('erase-click')
  }
}
</script>

<style scoped>
.number-pad {
  @apply bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 space-y-4;
}

.number-pad-title {
  @apply text-lg font-semibold text-gray-800 dark:text-white text-center;
}

.number-grid {
  @apply grid grid-cols-3 gap-2;
}

.action-buttons {
  @apply flex justify-center;
}

.hints {
  @apply space-y-1 text-center;
}

.hint-text {
  @apply text-sm text-gray-600 dark:text-gray-400;
}

/* Mobile responsive */
@media (max-width: 640px) {
  .number-pad {
    @apply p-3 space-y-3;
  }
  
  .number-grid {
    @apply gap-1;
  }
  
  .number-grid button {
    @apply w-10 h-10 text-base;
  }
  
  .action-buttons button {
    @apply px-3 py-1.5 text-sm;
  }
}
</style>