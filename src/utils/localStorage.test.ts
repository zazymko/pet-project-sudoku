import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { 
  getStorageItem, 
  setStorageItem, 
  removeStorageItem, 
  clearStorage,
  isStorageAvailable,
  getStorageSize
} from './localStorage'

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  hasOwnProperty: vi.fn()
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
})

describe('localStorage utilities', () => {
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.clearAllMocks()
    // Mock console.warn to suppress expected error messages in tests
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleWarnSpy.mockRestore()
  })

  describe('getStorageItem', () => {
    it('should return parsed item when valid JSON', () => {
      const testData = { name: 'test', value: 123 }
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(testData))
      
      const result = getStorageItem('test-key')
      expect(result).toEqual(testData)
    })

    it('should return null when item not found', () => {
      mockLocalStorage.getItem.mockReturnValue(null)
      
      const result = getStorageItem('non-existent')
      expect(result).toBeNull()
    })

    it('should return null when JSON parsing fails', () => {
      mockLocalStorage.getItem.mockReturnValue('invalid-json')
      
      const result = getStorageItem('invalid-key')
      expect(result).toBeNull()
    })
  })

  describe('setStorageItem', () => {
    it('should stringify and store item', () => {
      const testData = { name: 'test', value: 123 }
      
      const result = setStorageItem('test-key', testData)
      
      expect(result).toBe(true)
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'test-key', 
        JSON.stringify(testData)
      )
    })

    it('should return false when storage fails', () => {
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('Storage full')
      })
      
      const result = setStorageItem('test-key', { data: 'test' })
      expect(result).toBe(false)
    })
  })

  describe('removeStorageItem', () => {
    it('should remove item from storage', () => {
      const result = removeStorageItem('test-key')
      
      expect(result).toBe(true)
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('test-key')
    })

    it('should return false when removal fails', () => {
      mockLocalStorage.removeItem.mockImplementation(() => {
        throw new Error('Removal failed')
      })
      
      const result = removeStorageItem('test-key')
      expect(result).toBe(false)
    })
  })

  describe('clearStorage', () => {
    it('should clear all storage', () => {
      const result = clearStorage()
      
      expect(result).toBe(true)
      expect(mockLocalStorage.clear).toHaveBeenCalled()
    })

    it('should return false when clearing fails', () => {
      mockLocalStorage.clear.mockImplementation(() => {
        throw new Error('Clear failed')
      })
      
      const result = clearStorage()
      expect(result).toBe(false)
    })
  })

  describe('isStorageAvailable', () => {
    it('should return true when localStorage works', () => {
      // Reset mocks to allow normal operation
      mockLocalStorage.setItem.mockImplementation(() => {})
      mockLocalStorage.removeItem.mockImplementation(() => {})
      
      const result = isStorageAvailable()
      expect(result).toBe(true)
    })

    it('should return false when localStorage throws', () => {
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('Not available')
      })
      
      const result = isStorageAvailable()
      expect(result).toBe(false)
    })
  })

  describe('getStorageSize', () => {
    it('should calculate storage size', () => {
      // Mock localStorage with some data
      mockLocalStorage.hasOwnProperty.mockReturnValue(true)
      mockLocalStorage.getItem.mockReturnValue('test-value')
      
      // Mock the for...in loop behavior
      Object.defineProperty(mockLocalStorage, 'test-key', {
        value: 'test-value',
        enumerable: true
      })
      
      const size = getStorageSize()
      expect(typeof size).toBe('number')
      expect(size).toBeGreaterThanOrEqual(0)
    })
  })
})