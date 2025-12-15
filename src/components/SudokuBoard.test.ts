import { describe, it, expect } from 'vitest'
import { fc } from '@fast-check/vitest'
import { mount } from '@vue/test-utils'
import SudokuBoard from './SudokuBoard.vue'

describe('SudokuBoard', () => {
  it('renders 9x9 grid of cells', () => {
    const grid = Array(9).fill(null).map(() => Array(9).fill(0))
    const givensMask = Array(9).fill(null).map(() => Array(9).fill(false))
    const conflicts = new Set<string>()

    const wrapper = mount(SudokuBoard, {
      props: {
        grid,
        givensMask,
        activeCell: null,
        conflicts
      }
    })

    const cells = wrapper.findAllComponents({ name: 'SudokuCell' })
    expect(cells).toHaveLength(81)
  })

  // **Feature: sudoku-web-app, Property 11: Cell selection highlighting**
  // **Validates: Requirements 3.1**
  it('highlights active cell and related cells in row/column/box (Property 11)', () => {
    const baseGrid = Array(9).fill(null).map(() => Array(9).fill(0))
    const baseGivensMask = Array(9).fill(null).map(() => Array(9).fill(false))
    const conflicts = new Set<string>()

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 8 }),
        fc.integer({ min: 0, max: 8 }),
        (row, col) => {
          const wrapper = mount(SudokuBoard, {
            props: {
              grid: baseGrid,
              givensMask: baseGivensMask,
              activeCell: { row, col },
              conflicts
            }
          })

          const cells = wrapper.findAllComponents({ name: 'SudokuCell' })
          expect(cells).toHaveLength(81)

          const activeIndex = row * 9 + col
          const activeCell = cells[activeIndex]
          expect(activeCell.props('isActive')).toBe(true)
          expect(activeCell.props('isHighlighted')).toBe(true)

          const boxStartRow = Math.floor(row / 3) * 3
          const boxStartCol = Math.floor(col / 3) * 3

          for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
              const idx = r * 9 + c
              const cell = cells[idx]
              const sameRow = r === row
              const sameCol = c === col
              const inSameBox =
                r >= boxStartRow &&
                r < boxStartRow + 3 &&
                c >= boxStartCol &&
                c < boxStartCol + 3

              const shouldBeHighlighted = sameRow || sameCol || inSameBox

              if (shouldBeHighlighted) {
                expect(cell.props('isHighlighted')).toBe(true)
              }
            }
          }
        }
      ),
      { numRuns: 20 }
    )
  })
})
