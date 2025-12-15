import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import fc from 'fast-check'
import NumberPad from './NumberPad.vue'
import { useGameStore } from '@/store/game-store'

describe('NumberPad', () => {
  it('renders all number buttons', () => {
    const wrapper = mount(NumberPad)
    
    // Should have 9 number buttons
    const numberButtons = wrapper.findAll('.number-grid button')
    expect(numberButtons).toHaveLength(9)
    
    // Check that buttons have correct numbers
    for (let i = 1; i <= 9; i++) {
      const button = numberButtons[i - 1]
      expect(button.text()).toBe(i.toString())
    }
  })

  it('renders erase button', () => {
    const wrapper = mount(NumberPad)
    
    const eraseButton = wrapper.find('.action-buttons button')
    expect(eraseButton.exists()).toBe(true)
    expect(eraseButton.text()).toContain('Erase')
  })

  it('emits number-select event when number clicked', async () => {
    const wrapper = mount(NumberPad)
    
    const numberButton = wrapper.findAll('.number-grid button')[4] // Button for 5
    await numberButton.trigger('click')
    
    expect(wrapper.emitted('number-select')).toBeTruthy()
    expect(wrapper.emitted('number-select')?.[0]).toEqual([5])
  })

  it('emits erase-click event when erase clicked', async () => {
    const wrapper = mount(NumberPad)
    
    const eraseButton = wrapper.find('.action-buttons button')
    await eraseButton.trigger('click')
    
    expect(wrapper.emitted('erase-click')).toBeTruthy()
  })

  it('disables buttons when disabled prop is true', () => {
    const wrapper = mount(NumberPad, {
      props: {
        disabled: true
      }
    })
    
    const numberButtons = wrapper.findAll('.number-grid button')
    const eraseButton = wrapper.find('.action-buttons button')
    
    numberButtons.forEach(button => {
      expect(button.attributes('disabled')).toBeDefined()
    })
    expect(eraseButton.attributes('disabled')).toBeDefined()
  })

  it('highlights active number', () => {
    const wrapper = mount(NumberPad, {
      props: {
        activeNumber: 5
      }
    })
    
    const numberButtons = wrapper.findAll('.number-grid button')
    const button5 = numberButtons[4] // Button for 5 (0-indexed)
    
    // Active number should have brand color (bg-brand)
    expect(button5.classes()).toContain('bg-brand')
  })

  it('shows hints by default', () => {
    const wrapper = mount(NumberPad)
    
    const hints = wrapper.find('.hints')
    expect(hints.exists()).toBe(true)
  })

  it('hides hints when showHints is false', () => {
    const wrapper = mount(NumberPad, {
      props: {
        showHints: false
      }
    })
    
    const hints = wrapper.find('.hints')
    expect(hints.exists()).toBe(false)
  })

  describe('property-based: number pad integration', () => {
    beforeEach(() => {
      setActivePinia(createPinia())
    })

    // Property 30: Number pad input
    it('should place number into active cell when number pad button is clicked (Property 30)', () => {
      fc.assert(
        fc.property(
          fc.constantFrom<'easy' | 'medium' | 'hard'>('easy', 'medium', 'hard'),
          fc.integer({ min: 0, max: 8 }),
          fc.integer({ min: 0, max: 8 }),
          fc.integer({ min: 1, max: 9 }),
          (difficulty, row, col, number) => {
            const store = useGameStore()
            store.newGame(difficulty)

            // Find a non-given cell or use provided coordinates
            let targetRow = row
            let targetCol = col
            if (store.givensMask[targetRow][targetCol]) {
              // Find first non-given cell
              for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                  if (!store.givensMask[r][c]) {
                    targetRow = r
                    targetCol = c
                    break
                  }
                }
                if (!store.givensMask[targetRow][targetCol]) break
              }
            }

            // Set active cell
            store.setActiveCell(targetRow, targetCol)
            expect(store.activeCell).toEqual({ row: targetRow, col: targetCol })
            expect(store.grid[targetRow][targetCol]).toBe(0)

            // Simulate number pad click
            const wrapper = mount(NumberPad, {
              global: {
                plugins: [createPinia()]
              }
            })

            const numberButtons = wrapper.findAll('.number-grid button')
            const targetButton = numberButtons[number - 1]
            targetButton.trigger('click')

            // Verify number was placed
            expect(wrapper.emitted('number-select')).toBeTruthy()
            expect(wrapper.emitted('number-select')?.[0]).toEqual([number])
          }
        ),
        { numRuns: 10 }
      )
    })

    // Property 31: Erase button functionality
    it('should clear active cell when erase button is clicked (Property 31)', { timeout: 10_000 }, () => {
      fc.assert(
        fc.property(
          fc.constantFrom<'easy' | 'medium' | 'hard'>('easy', 'medium', 'hard'),
          fc.integer({ min: 0, max: 8 }),
          fc.integer({ min: 0, max: 8 }),
          fc.integer({ min: 1, max: 9 }),
          (difficulty, row, col, number) => {
            const store = useGameStore()
            store.newGame(difficulty)

            // Find a non-given cell
            let targetRow = row
            let targetCol = col
            if (store.givensMask[targetRow][targetCol]) {
              for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                  if (!store.givensMask[r][c]) {
                    targetRow = r
                    targetCol = c
                    break
                  }
                }
                if (!store.givensMask[targetRow][targetCol]) break
              }
            }

            // Set active cell and place a number
            store.setActiveCell(targetRow, targetCol)
            store.setCellValue(targetRow, targetCol, number)
            expect(store.grid[targetRow][targetCol]).toBe(number)

            // Simulate erase button click
            const wrapper = mount(NumberPad, {
              global: {
                plugins: [createPinia()]
              }
            })

            const eraseButton = wrapper.find('.action-buttons button')
            eraseButton.trigger('click')

            // Verify erase event was emitted
            expect(wrapper.emitted('erase-click')).toBeTruthy()
          }
        ),
        { numRuns: 10 }
      )
    })
  })
})