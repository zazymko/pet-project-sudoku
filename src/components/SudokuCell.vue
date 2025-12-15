<template>
  <div
    :class="cellClasses"
    @click="handleClick"
    @keydown="handleKeydown"
    tabindex="0"
  >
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
  @apply relative w-12 h-12 border border-gray-300 dark:border-gray-600 
         flex items-center justify-center text-lg font-semibold
         bg-white dark:bg-gray-800 text-gray-800 dark:text-white
         transition-all duration-200 cursor-pointer select-none
         hover:bg-blue-50 dark:hover:bg-blue-900/20
         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50;
}

.sudoku-cell.active {
  @apply bg-blue-100 dark:bg-blue-900/40 border-blue-500 ring-2 ring-blue-500 ring-opacity-50;
}

.sudoku-cell.highlighted {
  @apply bg-blue-50 dark:bg-blue-900/20;
}

.sudoku-cell.conflict {
  @apply bg-red-100 dark:bg-red-900/40 border-red-500 text-red-700 dark:text-red-300;
}

.sudoku-cell.given {
  @apply bg-gray-100 dark:bg-gray-700 font-bold cursor-default;
}

.sudoku-cell.given:hover {
  @apply bg-gray-100 dark:bg-gray-700;
}

.sudoku-cell.empty .cell-value {
  @apply opacity-0;
}

.cell-value {
  @apply transition-opacity duration-150;
}

/* 3x3 box borders */
.sudoku-cell.border-t-2 {
  border-top-width: 2px;
  border-top-color: theme('colors.gray.800');
}

.dark .sudoku-cell.border-t-2 {
  border-top-color: theme('colors.gray.200');
}

.sudoku-cell.border-l-2 {
  border-left-width: 2px;
  border-left-color: theme('colors.gray.800');
}

.dark .sudoku-cell.border-l-2 {
  border-left-color: theme('colors.gray.200');
}

.sudoku-cell.border-b-2 {
  border-bottom-width: 2px;
  border-bottom-color: theme('colors.gray.800');
}

.dark .sudoku-cell.border-b-2 {
  border-bottom-color: theme('colors.gray.200');
}

.sudoku-cell.border-r-2 {
  border-right-width: 2px;
  border-right-color: theme('colors.gray.800');
}

.dark .sudoku-cell.border-r-2 {
  border-right-color: theme('colors.gray.200');
}
</style>