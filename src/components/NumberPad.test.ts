import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import NumberPad from './NumberPad.vue'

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
    
    expect(button5.classes()).toContain('bg-blue-500')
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
})