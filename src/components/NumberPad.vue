<template>
  <div class="number-pad">
    <h3 class="number-pad-title">Numbers</h3>

    <div class="number-grid">
      <button v-for="number in numbers" :key="number" :class="numberButtonClasses(number)" :disabled="disabled"
        @click="selectNumber(number)">
        {{ number }}
      </button>
    </div>

    <div class="action-buttons">
      <button :class="eraseButtonClasses" :disabled="disabled" @click="eraseCell"
        title="Clear selected cell (Backspace/Delete)">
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
  'focus:outline-none focus:ring-2 focus:ring-brand focus:ring-opacity-50',
  'disabled:opacity-50 disabled:cursor-not-allowed'
])

function numberButtonClasses(number: number) {
  const classes = [...baseButtonClasses.value]

  if (props.disabled) {
    classes.push('bg-ui-background-light dark:bg-ui-background-dark text-ui-text dark:text-ui-text-dark')
  } else if (props.activeNumber === number) {
    classes.push(
      'bg-brand text-white shadow-lg',
      'hover:bg-brand-light active:bg-brand-dark'
    )
  } else {
    classes.push(
      'bg-ui-background-light dark:bg-ui-background-dark text-ui-text-light dark:text-ui-text-dark',
      'border border-ui-border dark:border-ui-border-dark',
      'hover:bg-brand/10 dark:hover:bg-brand-dark/20',
      'active:bg-brand/20 dark:active:bg-brand-dark/30'
    )
  }

  return classes
}

const eraseButtonClasses = computed(() => {
  const classes = [
    'flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium',
    'transition-all duration-200',
    'focus:outline-none focus:ring-2 focus:ring-danger focus:ring-opacity-50',
    'disabled:opacity-50 disabled:cursor-not-allowed'
  ]

  if (props.disabled) {
    classes.push('bg-ui-background-light dark:bg-ui-background-dark text-ui-text dark:text-ui-text-dark')
  } else {
    classes.push(
      'bg-danger text-white shadow-lg',
      'hover:bg-danger-dark active:bg-danger-dark'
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
  @apply bg-ui-background dark:bg-ui-background-dark rounded-xl shadow-lg p-4 space-y-4;
}

.number-pad-title {
  @apply text-lg font-semibold text-ui-text-light dark:text-ui-text-dark text-center;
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
  @apply text-sm text-ui-text dark:text-ui-text-dark;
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
