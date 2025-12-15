import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SudokuCell from './SudokuCell.vue'

describe('SudokuCell', () => {
  const defaultProps = {
    value: 0,
    isGiven: false,
    isActive: false,
    isHighlighted: false,
    hasConflict: false,
    row: 0,
    col: 0
  }

  it('renders empty cell correctly', () => {
    const wrapper = mount(SudokuCell, {
      props: defaultProps
    })
    
    expect(wrapper.find('.cell-value').exists()).toBe(false)
    expect(wrapper.classes()).toContain('sudoku-cell')
    expect(wrapper.classes()).toContain('empty')
  })

  it('renders cell with value', () => {
    const wrapper = mount(SudokuCell, {
      props: {
        ...defaultProps,
        value: 5
      }
    })
    
    expect(wrapper.find('.cell-value').text()).toBe('5')
    expect(wrapper.classes()).not.toContain('empty')
  })

  it('applies correct classes for different states', () => {
    const wrapper = mount(SudokuCell, {
      props: {
        ...defaultProps,
        isActive: true,
        isHighlighted: true,
        hasConflict: true,
        isGiven: true
      }
    })
    
    expect(wrapper.classes()).toContain('active')
    expect(wrapper.classes()).toContain('highlighted')
    expect(wrapper.classes()).toContain('conflict')
    expect(wrapper.classes()).toContain('given')
  })

  it('emits click event when clicked', async () => {
    const wrapper = mount(SudokuCell, {
      props: defaultProps
    })
    
    await wrapper.trigger('click')
    
    expect(wrapper.emitted('click')).toBeTruthy()
    expect(wrapper.emitted('click')?.[0]).toEqual([0, 0])
  })

  it('emits input event on number key press', async () => {
    const wrapper = mount(SudokuCell, {
      props: defaultProps
    })
    
    await wrapper.trigger('keydown', { key: '5' })
    
    expect(wrapper.emitted('input')).toBeTruthy()
    expect(wrapper.emitted('input')?.[0]).toEqual([0, 0, 5])
  })

  it('emits input event on backspace', async () => {
    const wrapper = mount(SudokuCell, {
      props: {
        ...defaultProps,
        value: 5
      }
    })
    
    await wrapper.trigger('keydown', { key: 'Backspace' })
    
    expect(wrapper.emitted('input')).toBeTruthy()
    expect(wrapper.emitted('input')?.[0]).toEqual([0, 0, 0])
  })

  it('applies border classes for 3x3 separation', () => {
    // Test top border for row 3
    const wrapper1 = mount(SudokuCell, {
      props: {
        ...defaultProps,
        row: 3,
        col: 0
      }
    })
    expect(wrapper1.classes()).toContain('border-t-2')

    // Test left border for col 3
    const wrapper2 = mount(SudokuCell, {
      props: {
        ...defaultProps,
        row: 0,
        col: 3
      }
    })
    expect(wrapper2.classes()).toContain('border-l-2')
  })
})