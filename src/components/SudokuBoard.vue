<template>
  <div class="sudoku-board" @keydown="handleKeydown">
    <div v-for="(row, rowIndex) in 9" :key="`row-${rowIndex}`" class="sudoku-row">
      <SudokuCell v-for="(col, colIndex) in 9" :key="`cell-${rowIndex}-${colIndex}`" :value="grid[rowIndex][colIndex]"
        :is-given="givensMask[rowIndex][colIndex]" :is-active="isActiveCell(rowIndex, colIndex)"
        :is-highlighted="isHighlightedCell(rowIndex, colIndex)" :has-conflict="hasConflict(rowIndex, colIndex)"
        :row="rowIndex" :col="colIndex" @click="handleCellClick" @input="handleCellInput" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import SudokuCell from './SudokuCell.vue'
import type { SudokuGrid, GivensMask } from '@/core/types'

interface Props {
  grid: ReadonlyArray<ReadonlyArray<number>>
  givensMask: ReadonlyArray<ReadonlyArray<boolean>>
  activeCell: { row: number; col: number } | null
  conflicts: ReadonlySet<string>
}

interface Emits {
  (e: 'cell-click', row: number, col: number): void
  (e: 'cell-input', row: number, col: number, value: number): void
  (e: 'navigation', direction: 'up' | 'down' | 'left' | 'right'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const relatedCells = computed(() => {
  if (!props.activeCell) return new Set<string>()

  const related = new Set<string>()
  const { row, col } = props.activeCell

  // Same row
  for (let c = 0; c < 9; c++) {
    related.add(`${row},${c}`)
  }

  // Same column
  for (let r = 0; r < 9; r++) {
    related.add(`${r},${col}`)
  }

  // Same 3x3 box
  const boxStartRow = Math.floor(row / 3) * 3
  const boxStartCol = Math.floor(col / 3) * 3

  for (let r = boxStartRow; r < boxStartRow + 3; r++) {
    for (let c = boxStartCol; c < boxStartCol + 3; c++) {
      related.add(`${r},${c}`)
    }
  }

  return related
})

function isActiveCell(row: number, col: number): boolean {
  return props.activeCell?.row === row && props.activeCell?.col === col
}

function isHighlightedCell(row: number, col: number): boolean {
  if (!props.activeCell) return false

  // Active cell is always highlighted
  if (isActiveCell(row, col)) return true

  // Related cells are highlighted
  return relatedCells.value.has(`${row},${col}`)
}

function hasConflict(row: number, col: number): boolean {
  return props.conflicts.has(`${row},${col}`)
}

function handleCellClick(row: number, col: number) {
  emit('cell-click', row, col)
}

function handleCellInput(row: number, col: number, value: number) {
  emit('cell-input', row, col, value)
}

function handleKeydown(event: KeyboardEvent) {
  if (!props.activeCell) return

  const { row, col } = props.activeCell
  let newRow = row
  let newCol = col

  switch (event.key) {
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
    default:
      return // Don't prevent default for other keys
  }

  if (newRow !== row || newCol !== col) {
    emit('cell-click', newRow, newCol)
    event.preventDefault()
  }
}
</script>

<style scoped>
.sudoku-board {
  @apply inline-block bg-ui-background-light dark:bg-ui-background-dark border border-ui-border dark:border-ui-border-dark p-2 rounded-lg shadow-lg focus:outline-none;
}

.sudoku-row {
  @apply flex;
}

.sudoku-row:not(:last-child) .sudoku-cell {
  @apply border-b-0;
}

.sudoku-cell:not(:last-child) {
  @apply border-r-0;
}

/* Ensure proper 3x3 box separation */
.sudoku-row:nth-child(3n) .sudoku-cell {
  @apply border-b-2 border-ui-text-light dark:border-ui-text-dark;
}

.sudoku-row:last-child .sudoku-cell {
  @apply border-b border-ui-border dark:border-ui-border-dark;
}

.sudoku-cell:nth-child(3n) {
  @apply border-r-2 border-ui-text-light dark:border-ui-text-dark;
}

.sudoku-cell:last-child {
  @apply border-r border-ui-border dark:border-ui-border-dark;
}
</style>
