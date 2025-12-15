<template>
  <div :class="cellClasses" @click="handleClick" @keydown="handleKeydown" tabindex="0">
    <span v-if="displayValue" class="cell-value">
      {{ displayValue }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  value: number
  isGiven: boolean
  isActive: boolean
  isHighlighted: boolean
  hasConflict: boolean
  row: number
  col: number
}

interface Emits {
  (e: 'click', row: number, col: number): void
  (e: 'input', row: number, col: number, value: number): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const displayValue = computed(() => {
  return props.value === 0 ? '' : props.value.toString()
})

const cellClasses = computed(() => {
  const classes = ['sudoku-cell']

  if (props.isActive) classes.push('active')
  if (props.isHighlighted) classes.push('highlighted')
  if (props.hasConflict) classes.push('conflict')
  if (props.isGiven) classes.push('given')
  if (props.value === 0) classes.push('empty')

  // Add border classes for 3x3 box separation
  if (props.row % 3 === 0 && props.row !== 0) classes.push('border-t-2')
  if (props.col % 3 === 0 && props.col !== 0) classes.push('border-l-2')
  if (props.row === 8) classes.push('border-b-2')
  if (props.col === 8) classes.push('border-r-2')

  return classes
})

function handleClick() {
  emit('click', props.row, props.col)
}

function handleKeydown(event: KeyboardEvent) {
  // Handle number input
  if (event.key >= '1' && event.key <= '9') {
    const value = parseInt(event.key)
    emit('input', props.row, props.col, value)
    event.preventDefault()
  }

  // Handle clear
  if (event.key === 'Backspace' || event.key === 'Delete') {
    emit('input', props.row, props.col, 0)
    event.preventDefault()
  }

  // Handle navigation
  if (event.key.startsWith('Arrow')) {
    // Let parent handle navigation
    event.preventDefault()
  }
}
</script>

<style scoped>
.sudoku-cell {
  @apply relative w-12 h-12 border border-ui-border dark:border-ui-border-dark flex items-center justify-center text-lg font-semibold bg-ui-background-light dark:bg-ui-background-dark text-ui-text-light dark:text-ui-text-dark transition-all duration-200 cursor-pointer select-none hover:bg-brand/10 dark:hover:bg-brand-dark/20 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-opacity-50;
}

.sudoku-cell.active {
  @apply bg-brand/20 dark:bg-brand-dark/30 border-brand ring-2 ring-brand ring-opacity-50;
}

.sudoku-cell.highlighted {
  @apply bg-brand/5 dark:bg-brand-dark/10;
}

.sudoku-cell.conflict {
  @apply bg-danger/20 dark:bg-danger-dark/30 border-danger text-danger-dark dark:text-danger;
}

.sudoku-cell.given {
  @apply bg-ui-background dark:bg-ui-background-dark font-bold cursor-not-allowed;
}

.sudoku-cell.given:hover {
  @apply bg-ui-background dark:bg-ui-background-dark;
}

.sudoku-cell.empty .cell-value {
  @apply opacity-0;
}

.cell-value {
  @apply transition-opacity duration-150;
}

/* 3x3 box borders */
.sudoku-cell.border-t-2 {
  border-top-color: theme('colors.ui.text.light');
}

.dark .sudoku-cell.border-t-2 {
  border-top-color: theme('colors.ui.text.dark');
}

.sudoku-cell.border-l-2 {
  border-left-color: theme('colors.ui.text.light');
}

.dark .sudoku-cell.border-l-2 {
  border-left-color: theme('colors.ui.text.dark');
}

.sudoku-cell.border-b-2 {
  border-bottom-color: theme('colors.ui.text.light');
}

.dark .sudoku-cell.border-b-2 {
  border-bottom-color: theme('colors.ui.text.dark');
}

.sudoku-cell.border-r-2 {
  border-right-color: theme('colors.ui.text.light');
}

.dark .sudoku-cell.border-r-2 {
  border-right-color: theme('colors.ui.text.dark');
}
</style>
